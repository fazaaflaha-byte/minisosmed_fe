import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, Subject, of, tap } from 'rxjs';
import { AuthService } from './auth.service';
import { map } from 'rxjs/operators'; 

export interface NGLMessage {
  id: number;
  user_id: string;
  sender_id: string;
  sender_name: string;
  content: string;
}

@Injectable({
  providedIn: 'root'
})
export class NglService {
  private ws!: WebSocket;
  private isWebSocketInit = false;
  private messagesSubject = new Subject<NGLMessage>();
  private messagesCache = new Map<string, NGLMessage[]>(); // cache per user

  constructor(private http: HttpClient, private authService: AuthService) { }

  // Kirim pesan NGL ke backend
  sendMessage(userId: string, content: string): Observable<NGLMessage> {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) throw new Error('User not logged in');

    const form = new FormData();
    form.append('user_id', userId);                       // penerima
    form.append('sender_id', currentUser.id);            // sender ID dari login
    form.append('sender_name', currentUser.nama_user);   // sender name dari login
    form.append('content', content);                     // isi pesan

    return this.http.post<NGLMessage>('http://127.0.0.1:3000/messages', form).pipe(
      tap(msg => {
        // update cache setelah kirim pesan
        const userMsgs = this.messagesCache.get(userId) || [];
        userMsgs.push(msg);
        this.messagesCache.set(userId, userMsgs);
      })
    );
  }

  // Ambil pesan awal, pakai cache jika ada
  getMessages(userId: string): Observable<NGLMessage[]> {
    if (this.messagesCache.has(userId)) {
      return of(this.messagesCache.get(userId)!);
    } else {
      return this.http.get<NGLMessage[]>(`http://127.0.0.1:3000/messages/${userId}`).pipe(
        tap(messages => this.messagesCache.set(userId, messages))
      );
    }
  }

  // Hitung jumlah pesan untuk user tertentu
  getMessageCount(userId: string): Observable<number> {
    return this.getMessages(userId).pipe(
      // hasil dari getMessages berupa array NGLMessage[]
      // ubah ke jumlahnya saja
      tap(messages => console.log('Messages for', userId, messages)),
      map(messages => messages.length)
    );
  }


  // Init WebSocket sekali saja
  initWebSocket() {
    if (this.isWebSocketInit) return; // prevent multiple init
    this.isWebSocketInit = true;

    this.ws = new WebSocket('ws://128.199.241.19:3000/ws');

    this.ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'new_message') {
        const newMsg: NGLMessage = msg.data;

        // update cache
        const userMsgs = this.messagesCache.get(newMsg.user_id) || [];
        if (!userMsgs.some(m => m.id === newMsg.id)) {
          userMsgs.push(newMsg);
          this.messagesCache.set(newMsg.user_id, userMsgs);
        }

        // broadcast ke komponen
        this.messagesSubject.next(newMsg);
      }
    };

    this.ws.onclose = (event) => {
      console.log('WebSocket closed:', event.reason);
      this.isWebSocketInit = false; // biar bisa reconnect jika perlu
    };
  }

  // Observable untuk subscribe pesan realtime
  onNewMessage(): Observable<NGLMessage> {
    return this.messagesSubject.asObservable();
  }
}
