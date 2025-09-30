import { Injectable } from "@angular/core";
import { Firestore, collection, addDoc, onSnapshot } from "@angular/fire/firestore";

export interface UserComment {
  id: string;
  userName: string;
  text: string;
  createAt: Date;
}

@Injectable({ providedIn: 'root' })
export class CommentService {
  constructor(private firestore: Firestore) { }

  // addComment sekarang 4 argumen: userID, senderID, userName, text
  async addComment(userID: string, senderID: string, userName: string, text: string) {
    const colRef = collection(this.firestore, `users/${userID}/komentar`);
    await addDoc(colRef, { senderID, userName, text, createAt: new Date() });
  }

  listenComments(userID: string, callback: (comments: UserComment[]) => void) {
    const colRef = collection(this.firestore, `users/${userID}/komentar`);
    return onSnapshot(colRef, (snapshot) => {
      const comments: UserComment[] = snapshot.docs.map(doc => {
        const data = doc.data() as any;
        return {
          id: doc.id,
          userName: data.userName,
          text: data.text,
          createAt: data.createAt?.toDate ? data.createAt.toDate() : new Date(),
        };
      });
      callback(comments);
    });
  }

}
