import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../service/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ FormsModule, NgIf],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class Login {
  nama_user: string = '';
  password: string = '';
  message: string = '';

  constructor(private router: Router, private authService: AuthService) {}

  async onLogin() {
    if (!this.nama_user || !this.password) {
      this.message = "Nama dan Password harus diisi";
      return;
    }

    const result = await this.authService.login(this.nama_user, this.password);

    if (result.success) {
      this.message = result.message; // Login Berhasil
      localStorage.setItem('user', JSON.stringify(result.data));
      // Contoh redirect ke dashboard
      this.authService.isLoggedIn();
      this.authService['router'].navigate(['/home'])
    } else {
      this.message = result.message;
    }
  }

  logOut() {
    localStorage.removeItem('user');
    this.router.navigate(['/login'])
  }
}
