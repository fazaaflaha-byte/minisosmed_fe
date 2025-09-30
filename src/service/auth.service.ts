import { Injectable } from "@angular/core";
import { Router } from "@angular/router";
import { Firestore, collection, getDocs, query, where } from "@angular/fire/firestore";

@Injectable({ providedIn: 'root' })
export class AuthService {
  constructor(private firestore: Firestore, private router: Router) { }

  // Login user
  async login(nama_user: string, password: string) {
    const UserRef = collection(this.firestore, "users");
    const q = query(
      UserRef,
      where("nama_user", "==", nama_user),
      where("password", "==", password)
    );
    const querySnapshot = await getDocs(q);

    if (!querySnapshot.empty) {
      const userId = querySnapshot.docs[0].id;
      const userData = { id: userId, ...querySnapshot.docs[0].data() };

      // Simpan langsung semua data
      localStorage.setItem('user', JSON.stringify(userData));

      return {
        success: true,
        message: "Login Berhasil",
        data: userData
      };
    } else {
      return {
        success: false,
        message: "Username dan Password salah"
      };
    }
  }


  // Logout
  logOut() {
    localStorage.removeItem('user');
    this.router.navigate(['/login']);
  }

  // Cek login
  isLoggedIn(): boolean {
    return !!localStorage.getItem('user');
  }

  // Ambil data user dari localStorage
  getCurrentUser() {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  }

  // auth.service.ts
  getUserId(): string | null {
    const user = this.getCurrentUser();
    const userId = user ? user.id : null;
    console.log('Hasil dari getUserId():', userId); // Tambahkan baris ini
    return userId;
  }
}
