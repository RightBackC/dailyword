import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface User {
  id: number;
  username: string;
  nickname: string;
  userCode: string;
  registerDate: string;
  loginType: string;
  planName: string;
  coins: number;
  wordLimit: number;
  limitUsed: number;
}

@Injectable({ providedIn: 'root' })
export class UserService {
  private base = '/api';

  constructor(private http: HttpClient) {}

  getUser(): Observable<User> {
    return this.http.get<any>(`${this.base}/users/1`).pipe(
      map(response => {
        // 后端返回 { success: true, data: User }
        return response.data as User;
      })
    );
  }

  deleteUser(id: number) {
    return this.http.delete(`/api/users/${id}`);
  }
}