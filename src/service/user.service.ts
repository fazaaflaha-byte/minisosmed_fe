import { Injectable } from "@angular/core";
import {
  Firestore,
  doc,
  setDoc,
  getDoc,
  collection,
  getDocs,
  query,
  where,
  updateDoc,
  arrayUnion,
  arrayRemove,
  increment,
  onSnapshot
} from "@angular/fire/firestore";
import { v4 as uuid4 } from 'uuid';
import { UploadResponse, UploadService } from "./upload.service";
import { firstValueFrom } from "rxjs";
import { CommentService, UserComment } from "./comment.service";

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(
    private firestore: Firestore,
    private uploadService: UploadService,
    private commentService: CommentService
  ) { }

  listenUserComments(userId: string, callback: (comments: UserComment[]) => void) {
    return this.commentService.listenComments(userId, callback);
  }

  listenAllUserWithItems(callback: (users: any[]) => void) {
    const colRef = collection(this.firestore, 'users');
    return onSnapshot(colRef, async (snapshot) => {
      const users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      const userWithItems = await Promise.all(
        users.map(async (user: any) => {
          try {
            const items: UploadResponse[] = await firstValueFrom(
              this.uploadService.getItemsByUser(user.id)
            );

            const mappedItems = items.map(item => ({
              gambar: item.image_url,
              deskripsi: item.title,
              liked: false,
              showNgl: false,
              showKomentar: false,
              whatsappActive: false,
              showWhatsapp: false,
              whatsappClicked: false,
              userId: user.id,
            }));

            return {
              ...user,
              items: mappedItems,
              comments: []
            };
          } catch (err) {
            return { ...user, items: [], comments: [] };
          }
        })
      );

      callback(userWithItems);
    });
  }


  // Register user baru
  async addUser(
    nama_user: string,
    fakultas: string,
    semester: string,
    password: string,
    instagram_id: string,
    likes: number = 0
  ) {
    const id = uuid4();
    const docRef = doc(this.firestore, `users/${id}`);
    await setDoc(docRef, {
      nama_user,
      fakultas,
      semester,
      instagram_id,
      likes: likes ?? 0,
      password,
      likedBy: [],
      createAt: new Date()
    });
    return id;
  }

  // like section
  async updateUserLikes(userId: string, currentUserId: string) {
    const docRef = doc(this.firestore, `users/${userId}`);
    await updateDoc(docRef, {
      likes: increment(1),
      likedBy: arrayUnion(currentUserId)
    });
  }

  async removeUserLikes(userId: string, currentUserId: string) {
    const docRef = doc(this.firestore, `users/${userId}`);
    await updateDoc(docRef, {
      likes: increment(-1),
      likedBy: arrayRemove(currentUserId)
    });
  }

  // Ambil user sekali (bukan realtime)
  async getUserProfile(userId: string) {
    const docRef = doc(this.firestore, `users/${userId}`);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      return {
        id: docSnap.id,
        nama_user: data['nama_user'] || '',
        fakultas: data['fakultas'] || '',
        likes: data['likes'] || 0,
         likedBy: data['likedBy'] || [] 
      };
    } else {
      return null;
    }
  }

  // Realtime listener
  listenUserProfile(userId: string, callback: (data: any) => void) {
    const docRef = doc(this.firestore, `users/${userId}`);
    return onSnapshot(docRef, (snapshot) => {
      if (snapshot.exists()) {
        callback({ id: snapshot.id, ...snapshot.data() });
      }
    });
  }

  // get all user
  async getAllUserWithItems() {
    const colRef = collection(this.firestore, 'users');
    const snapshot = await getDocs(colRef);
    const users = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    const userWithItems = await Promise.all(
      users.map(async (user: any) => {
        try {
          const items: UploadResponse[] = await firstValueFrom(
            this.uploadService.getItemsByUser(user.id)
          );

          const mappedItems = items.map(item => ({
            gambar: item.image_url,
            deskripsi: item.title,
            liked: false,
            showNgl: false,
            showKomentar: false,
            whatsappActive: false,
            showWhatsapp: false,
            whatsappClicked: false,
            userId: user.id,
          }));

          return {
            ...user,
            items: mappedItems,
            comments: []
          };
        } catch (err) {
          return { ...user, items: [], comments: [] };
        }
      })
    );

    return userWithItems;
  }

  async updateUser(userId: string, data: Partial<{
    nama_user: string;
    fakultas: string;
    semester: string;
    instagram_id: string;
    password: string;
  }>) {
    const docRef = doc(this.firestore, `users/${userId}`);
    await updateDoc(docRef, data);
  }
}
