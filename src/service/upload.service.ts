import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';

export interface UploadResponse {
  id: number;
  title: string;
  image_url: string;
  user_id: string;
}

@Injectable({
  providedIn: 'root'
})
export class UploadService {
  private apiUrl = 'http://127.0.0.1:3000';

  constructor(private http: HttpClient) {}

  // Ambil item berdasarkan userId
  getItemsByUser(userId: string): Observable<UploadResponse[]> {
    return this.http.get<UploadResponse[]>(`${this.apiUrl}/items/${userId}`)
      .pipe(catchError(this.handleError));
  }

  // Upload item baru
  uploadItem(title: string, image: File, userId: string): Observable<UploadResponse> {
    const formData = new FormData();
    formData.append('title', title);
    formData.append('image', image);
    formData.append('user_id', userId);

    return this.http.post<UploadResponse>(`${this.apiUrl}/upload`, formData)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: HttpErrorResponse) {
    let errorMessage = 'Terjadi kesalahan';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Error: ${error.error.message}`;
    } else {
      errorMessage = `Error Code: ${error.status}\nMessage: ${error.message}`;
    }
    return throwError(() => new Error(errorMessage));
  }
}
