import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../service/user.service';
import { AuthService } from '../../service/auth.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-edit-profile',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './edit-profile.html',
  styleUrls: ['./edit-profile.css']
})
export class EditProfile {

  showPassword = false

  userId: string = '';
  nama_user: string = '';
  fakultas: string = '';
  semester: string = '';
  instagram_id: string = '';

  currentPassword: string = '';
  newPassword: string = '';
  maskedPassword: string = '';


  constructor(
    private userService: UserService,
    private authService: AuthService
  ) { }

  ngOnInit() {
    this.userId = this.authService.getUserId() ?? '';

    const user = this.authService.getCurrentUser();
    if (user) {
      this.nama_user = user.nama_user;
      this.fakultas = user.fakultas;
      this.semester = user.semester;
      this.instagram_id = user.instagram_id;

      this.currentPassword = user.password;
      this.maskedPassword = '•'.repeat(this.currentPassword.length);
    }
  }

  async saveProfile() {
    try {
      await this.userService.updateUser(this.userId, {
        nama_user: this.nama_user.trim(),
        fakultas: this.fakultas.trim(),
        semester: this.semester.trim(),
        instagram_id: this.instagram_id.trim(),
      });

      alert('Profil berhasil diperbarui!');

      const oldUser = this.authService.getCurrentUser();
      localStorage.setItem('user', JSON.stringify({
        ...oldUser,
        id: this.userId,
        nama_user: this.nama_user,
        fakultas: this.fakultas,
        semester: this.semester,
        instagram_id: this.instagram_id,
      }));

    } catch (err) {
      console.error(err);
      alert('Gagal memperbarui profil!');
    }
  }

  async changePassword() {
    if (!this.newPassword) {
      alert('Masukkan password baru!');
      return;
    }
    try {
      await this.userService.updateUser(this.userId, {
        password: this.newPassword.trim()
      });
      alert('Password telah dirubah!');
      // Reset field password
      this.currentPassword = '•••••••';
      this.newPassword = '';
    } catch (err) {
      console.error(err);
      alert('Gagal mengubah password!');
    }
  }
}
