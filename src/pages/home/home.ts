// components/home.component.ts
import { CommonModule, NgFor, NgIf } from '@angular/common';
import { Component, OnDestroy, OnInit, ChangeDetectorRef, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../service/user.service';
import { CommentService, UserComment } from '../../service/comment.service';
import { AuthService } from '../../service/auth.service';
import { NglService } from '../../service/ngl.service';

interface Item {
  gambar: string;
  deskripsi: string;
  liked?: boolean;
  likes?: number;
  showNgl?: boolean;
  showKomentar?: boolean;
  whatsappActive?: boolean;
  showWhatsapp?: boolean;
  whatsappClicked?: boolean;
  comments?: UserComment[];
  newComments?: string;
  userId: string;
}

interface User {
  id: string;
  likedBy: string[]   // daftar userId yang sudah nge-like
  likes?: number,
  nama_user: string;
  fakultas: string;
  items: Item[];
}

@Component({
  selector: 'app-home',
  imports: [CommonModule, NgIf, NgFor, FormsModule],
  standalone: true,
  templateUrl: './home.html',
  styleUrls: ['./home.css']
})
export class Home implements OnInit, OnDestroy {
  totalLikes = 0;
  targetUserId = '';
  targetUserPost: Item | null = null;
  nglSubscription: any;
  text = '';
  showModal = false;
  isMenuOpen = false;
  users: User[] = [];
  searchQuery = '';
  subscriptions: (() => void)[] = [];
  pollInterval: any;
  @Input() post: any;
  user: any;
  nglText = '';

  constructor(
    private userService: UserService,
    private commentService: CommentService,
    private authService: AuthService,
    private nglService: NglService,
    private cd: ChangeDetectorRef
  ) { }

  async ngOnInit() {
    await this.loadUsersAndItems();

    // polling items setiap 5 detik agar update otomatis
    this.pollInterval = setInterval(() => {
      this.loadUsersAndItems();
    }, 180000);
  }

  private async loadUsersAndItems() {
    const currentUserId = this.authService.getUserId();
    const usersData = await this.userService.getAllUserWithItems();

    for (const user of usersData) {

      if (user.likedBy?.includes(currentUserId)) {
        user.items.forEach((post: Item) => {
          post.liked = true; // tandai semua item user ini sudah liked
        });
      }

      for (const post of user.items) {
        // listen komentar realtime
        const unsub = this.commentService.listenComments(user.id, (comments) => {
          post.comments = [...comments].sort(
            (a, b) => b.createAt.getTime() - a.createAt.getTime()
          );
          this.cd.detectChanges();
        });

        this.subscriptions.push(unsub);
        post.newComments = '';
      }
    }

    this.users = usersData;
    this.cd.detectChanges();
  }



  ngOnDestroy() {
    // Stop semua listener komentar
    this.subscriptions.forEach(unsub => unsub());

    // Stop polling
    if (this.pollInterval) clearInterval(this.pollInterval);

    // Stop NGL subscription
    if (this.nglSubscription) this.nglSubscription.unsubscribe();
  }

  // ------------------- NGL -------------------
  currentPost: any = null;

  toggleNgl(post: any) {
    post.showNgl = true;
    this.currentPost = post;
  }

  sendNgl() {
    console.log("Mengirim pesan ke:", this.currentPost.userId, "isi:", this.currentPost.nglText);
    this.nglService.sendMessage(this.currentPost.userId, this.currentPost.nglText).subscribe({
      next: (res) => {
        console.log("Respon backend:", res);
        alert('Pesan terkirim!');
        this.closeModal();
      },
      error: (err) => {
        console.error("Error kirim pesan:", err);
        alert('Gagal kirim pesan');
      }
    });
  }

  closeModal() {
    if (this.currentPost) {
      this.currentPost.showNgl = false;
      this.currentPost.nglText = '';
      this.currentPost = null;
    }
  }

  // ------------------- KOMENTAR -------------------
  async addComment(post: Item) {
    if (!post.newComments?.trim()) return;

    const senderID = this.authService.getUserId();
    const currentUser = this.authService.getCurrentUser();
    if (!senderID || !currentUser) {
      console.error("User belum login");
      return;
    }

    await this.commentService.addComment(
      post.userId,
      senderID,
      currentUser.nama_user,
      post.newComments
    );

    post.newComments = '';
    this.cd.detectChanges();
  }

  filteredUsers() {
    if (!this.searchQuery) return this.users;
    return this.users.filter(u =>
      u.nama_user.toLowerCase().includes(this.searchQuery.toLowerCase())
    );
  }

  // ------------------- UI INTERACTION -------------------
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }

  toggleModal() {
    this.showModal = !this.showModal;
  }

  toggleLike(item: Item, user: User) {
  const currentUserId = this.authService.getUserId();
  if (!currentUserId) return;

  // jika sudah like → lakukan unlike
  if (user.likedBy?.includes(currentUserId)) {
    item.liked = false;
    user.likes = (user.likes || 0) - 1;
    user.likedBy = user.likedBy.filter(id => id !== currentUserId);

    this.userService.removeUserLikes(user.id, currentUserId)
      .then(() => console.log("Unlike berhasil, sisa likes:", user.likes))
      .catch(err => console.error("Gagal unlike:", err));
  } else {
    // jika belum like → lakukan like
    item.liked = true;
    user.likes = (user.likes || 0) + 1;
    user.likedBy = [...(user.likedBy || []), currentUserId];

    this.userService.updateUserLikes(user.id, currentUserId)
      .then(() => console.log("Like berhasil, total likes:", user.likes))
      .catch(err => console.error("Gagal like:", err));
  }

  this.cd.detectChanges();
}



  toggleKomentar(item: Item) {
    item.showKomentar = !item.showKomentar;
  }

  toggleWhatsapp(item: Item) {
    item.whatsappActive = !item.whatsappActive;
    item.whatsappClicked = true;
    item.showWhatsapp = true;

    setTimeout(() => {
      item.showWhatsapp = false;
    }, 5000);
  }

  closeWhatsappRequest(item: Item) {
    item.showWhatsapp = false;
  }
}
