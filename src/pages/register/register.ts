import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { UserService } from '../../service/user.service';

@Component({
  selector: 'app-register',
  imports: [CommonModule, FormsModule, FormsModule, RouterLink],
  standalone: true,
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class Register {



  nama_user = '';
  fakultas = '';
  semester = '';
  instagram_id = '';
  likes = 0;
  password = '';
  id_user = '';
  errorMessage = ''; // buat pesan error

  constructor(
    private userService: UserService,
    private router: Router
  ) { }

  async tambahDataUser() {
    if (
      !this.nama_user.trim() ||
      !this.fakultas.trim() ||
      !this.semester.trim() ||
      !this.instagram_id.trim() ||
      !this.password.trim()
    ) {
      this.errorMessage = '⚠️ Harap isi semua data sebelum mendaftar.';
      return;
    }

    this.errorMessage = '';

    this.id_user = await this.userService.addUser(
      this.nama_user,
      this.fakultas,
      this.semester,
      this.password,
      this.instagram_id,
      Number(this.likes) || 0
    );


    localStorage.setItem(
      'user',
      JSON.stringify({
        id: this.id_user,
        nama_user: this.nama_user,
        fakultas: this.fakultas,
        semester: this.semester,
        instagram_id: this.instagram_id,
        likes: this.likes || 0,
      })
    );

    this.router.navigate(['/home']);
  }
}
