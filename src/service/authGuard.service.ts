import { inject } from "@angular/core";
import { CanActivateFn, Router } from "@angular/router";

export const authGuard: CanActivateFn = (route, state) => {
  const router = inject(Router);

  // cek apakah user ada di localStorage
  const user = localStorage.getItem('user');

  if(user) {
    return true;
  } else {
    router.navigate(['/login']);
    return false
  }
}