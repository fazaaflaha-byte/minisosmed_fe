// src/app/service/ws.service.ts
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class WsService {
  private ws!: WebSocket;
  public messages = new Subject<any>();

  connect() {
    this.ws = new WebSocket('ws://128.199.241.19:3000/ws');
    this.ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.messages.next(data);
    };
  }
}
