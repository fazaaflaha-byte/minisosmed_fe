import { ChangeDetectorRef, Component, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { UploadService } from '../../service/upload.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Subscription } from 'rxjs';
import { HttpClient, HttpClientModule } from '@angular/common/http';
import { AuthService } from '../../service/auth.service';
import { WsService } from '../../service/ws.service';

@Component({
  selector: 'app-join-stars',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule, HttpClientModule],
  templateUrl: './join-stars.html',
  styleUrls: ['./join-stars.css']
})
export class JoinStars implements OnDestroy {
  title = '';
  selectedFile: File | null = null;
  
  previewUrl: string | ArrayBuffer | null = null;
  uploading = false;
  private uploadSub?: Subscription;

  constructor(private cd: ChangeDetectorRef, private uploadService: UploadService, private router: Router, private authservice: AuthService, private ws: WsService) { }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];

    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.previewUrl = reader.result;
        this.cd.detectChanges(); // paksa UI update
      };
      reader.readAsDataURL(file);
    }
  }

  onSubmit() {
    if (!this.title || !this.selectedFile) {
      alert('Judul dan gambar harus diisi!');
      return;
    }

    const userId = this.authservice.getUserId();
    if (!userId) {
      alert("Kamu Harus Login Dulu!");
      return
    }

    this.uploading = true;
    this.uploadSub = this.uploadService.uploadItem(this.title, this.selectedFile, userId)
      .subscribe({
        next: (res) => {
          console.log('Upload sukses:', res);
          alert('Upload berhasil!');
          this.resetForm();
          this.router.navigate(['/profile']);
        },
        error: (err) => {
          console.error('Upload gagal:', err);
          alert(`Upload gagal: ${err.message || 'Silakan coba lagi'}`);
          this.uploading = false;
        }
      });
  }

  private resetForm() {
    this.title = '';
    this.selectedFile = null;
    this.previewUrl = null;
    this.uploading = false;
  }

  ngOnDestroy() {
    this.uploadSub?.unsubscribe();
  }
}