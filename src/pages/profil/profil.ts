import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../service/auth.service';
import { UserService } from '../../service/user.service';
import { UploadService, UploadResponse } from '../../service/upload.service';
import { Subscription } from 'rxjs';
import { NglService } from '../../service/ngl.service';
import { CommentService, UserComment } from '../../service/comment.service';

interface ContactRequest {
  id: number;
  name: string;
  initial: string;
  isAccepted: boolean;
}

@Component({
  selector: 'app-profil',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './profil.html',
  styleUrls: ['./profil.css']
})
export class Profil implements OnInit, OnDestroy {
  nama_user = '';
  fakultas = '';
  likers: any[] = [];
  profileImageUrl: string | null = null;
  users: any[] = [];

  // Data items dari API
  items: UploadResponse[] = [];
  private itemsSubscription: Subscription | null = null;

  // Likes
  likes: number = 0;
  private userUnsubscribe: any;
  private usersUnsubscribe: any;

  // ngl
  nglCount: number = 0;
  private nglSubscription: Subscription | null = null;

  // comment
  commentCount: number = 0;
  private commentUnsubscribe: any;

  // Track loading state
  isLoading = true;
  hasError = false;

  constructor(
    private snackBar: MatSnackBar,
    private authService: AuthService,
    private userService: UserService,
    private uploadService: UploadService,
    private nglService: NglService,
    private commentService: CommentService
  ) {}

  async ngOnInit(): Promise<void> {
    this.loadUserFromLocal();
    this.loadUserItems();

    const userId =
      this.authService.getUserId() ||
      JSON.parse(localStorage.getItem('user') || '{}').id;

    if (userId) {
      // 🔥 Realtime listener untuk user profile sendiri
      this.userUnsubscribe = this.userService.listenUserProfile(
        userId,
        async (profile) => {
          console.log('Realtime user profile:', profile);
          this.likes = profile.likes || 0;
          this.nama_user = profile.nama_user;
          this.fakultas = profile.fakultas;

          // 👉 Ambil daftar user yang like (dari likedBy array)
          if (profile.likedBy && Array.isArray(profile.likedBy)) {
            this.likers = await Promise.all(
              profile.likedBy.map(async (likerId: string) => {
                const liker = await this.userService.getUserProfile(likerId);
                return liker
                  ? {
                      id: liker.id,
                      nama_user: liker.nama_user,
                      initial: liker.nama_user
                        ? liker.nama_user.charAt(0).toUpperCase()
                        : '?'
                    }
                  : { id: likerId, nama_user: 'Unknown', initial: '?' };
              })
            );
          } else {
            this.likers = [];
          }
        }
      );

      // 🔥 Realtime comments
      this.commentUnsubscribe = this.commentService.listenComments(
        userId,
        (comments: UserComment[]) => {
          console.log('Realtime comments:', comments);
          this.commentCount = comments.length; // langsung hitung jumlah komentar
        }
      );

      // 🔥 Realtime NGL count
      this.nglService.getMessageCount(userId).subscribe((count) => {
        this.nglCount = count;
      });
    }

    // 🔥 Realtime listener untuk semua user + items
    this.usersUnsubscribe = this.userService.listenAllUserWithItems((users) => {
      console.log('Realtime all users:', users);
      this.users = users;
    });
  }

  ngOnDestroy(): void {
    if (this.itemsSubscription) this.itemsSubscription.unsubscribe();
    if (this.userUnsubscribe) this.userUnsubscribe();
    if (this.usersUnsubscribe) this.usersUnsubscribe();
    if (this.commentUnsubscribe) this.commentUnsubscribe();
  }

  trackByRequestId(index: number, request: ContactRequest): number {
    return request.id;
  }

  private loadUserFromLocal() {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      this.nama_user = user.nama_user;
      this.fakultas = user.fakultas;
    }

    const cachedItems = localStorage.getItem('items');
    if (cachedItems) {
      this.items = JSON.parse(cachedItems);
    }
  }

  private loadUserItems(): void {
    const userId =
      this.authService.getUserId() ||
      JSON.parse(localStorage.getItem('user') || '{}').id;

    if (userId) {
      this.isLoading = true;
      this.hasError = false;

      if (this.itemsSubscription) {
        this.itemsSubscription.unsubscribe();
      }

      this.itemsSubscription = this.uploadService
        .getItemsByUser(userId)
        .subscribe({
          next: (items) => {
            console.log('Items berhasil:', items);
            this.items = this.removeDuplicates(items, 'id');
            localStorage.setItem('items', JSON.stringify(this.items));
            this.isLoading = false;
          },
          error: (err) => {
            console.error('Gagal ambil items:', err);
            this.isLoading = false;
            this.hasError = true;
          }
        });
    }
  }

  private removeDuplicates(array: any[], key: string): any[] {
    return array.filter(
      (item, index, self) => index === self.findIndex((t) => t[key] === item[key])
    );
  }

  refreshData(): void {
    this.loadUserItems();
  }

  onLogOut() {
    this.authService.logOut();
  }

  joinTalent() {
    this.snackBar.open('Profil anda telah diunggah di halaman home', 'Tutup', {
      duration: 3000,
      panelClass: ['bg-indigo-600', 'text-white']
    });
  }

  thanksSnack() {
    this.snackBar.open('Terima kasih sudah mengikuti rules kami!', 'Tutup', {
      duration: 3000,
      panelClass: ['bg-indigo-600', 'text-white']
    });
  }

  toggleAcceptWa(request: ContactRequest) {
    if (!request.isAccepted) {
      request.isAccepted = true;
    }
  }
}
