import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class LoadingService {
  private _loading = new BehaviorSubject<boolean>(false);
  loading$ = this._loading.asObservable();

  private requestCount = 0;

  show(): void {
    this.requestCount++;
    if (this.requestCount === 1) {
      this._loading.next(true);
    }
    // Debug opsional:
    // console.log('[Loading] show ->', this.requestCount);
  }

  hide(): void {
    this.requestCount--;
    if (this.requestCount <= 0) {
      this._loading.next(false);
      this.requestCount = 0; // reset aman
    }
    // Debug opsional:
    // console.log('[Loading] hide ->', this.requestCount);
  }

  /** Pakai kalau mau force close saat route change atau error fatal */
  reset(): void {
    this.requestCount = 0;
    this._loading.next(false);
  }
}
