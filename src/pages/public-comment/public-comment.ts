import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { Subscription } from 'rxjs';
import { NGLMessage, NglService } from '../../service/ngl.service';
import { AuthService } from '../../service/auth.service';
import { FormsModule } from '@angular/forms';

interface Comment {
  id: number;
  name: string;
  comment: string;
}

@Component({
  selector: 'app-public-comment',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './public-comment.html',
  styleUrls: ['./public-comment.css']
})
export class PublicComment implements OnInit, OnDestroy {
  commentList: Comment[] = [];
  private subscription!: Subscription;
  newMessage = '';
  userId: string | null = null;

  constructor(
    private nglService: NglService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.userId = this.authService.getUserId();
    if (!this.userId) return;

    // Ambil pesan awal
    this.nglService.getMessages(this.userId).subscribe((messages: NGLMessage[]) => {
      this.commentList = messages.map(msg => ({
        id: msg.id,
        name: msg.sender_name,
        comment: msg.content
      }));
      this.scrollToBottom();
    });

    // Init WebSocket
    this.nglService.initWebSocket();

    // Subscribe pesan realtime
    this.subscription = this.nglService.onNewMessage().subscribe((msg: NGLMessage) => {
      if (msg.user_id === this.userId) {
        const exists = this.commentList.some(c => c.id === msg.id);
        if (!exists) {
          this.commentList.push({
            id: msg.id,
            name: msg.sender_name,
            comment: msg.content
          });
          this.cdr.detectChanges();
          this.scrollToBottom();
        }
      }
    });
  }

  ngOnDestroy() {
    if (this.subscription) this.subscription.unsubscribe();
  }

  maskName(name: string | String): string {
    const rawName = name?.toString() || '';
    return '*'.repeat(rawName.length);
  }

  getInitial(name: string | String): string {
    return name?.toString().trim().charAt(0).toUpperCase() || '?';
  }

 
  private scrollToBottom() {
    setTimeout(() => {
      const container = document.getElementById('comment-container');
      if (container) container.scrollTop = container.scrollHeight;
    }, 100);
  }
}
