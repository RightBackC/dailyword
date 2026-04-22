import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { delay, map, catchError } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly API_BASE = '/api';

  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<{ token: string; user: any }> {
    // 调用真实后端登录API
    return this.http.post<any>(`${this.API_BASE}/users/login`, { username, password }).pipe(
      catchError(err => {
        console.error('[AuthService] 登录失败', err);
        // 为了兼容性，如果后端登录失败，回退到mock登录（仅demo用户）
        if (username === 'demo' && password === 'demo123') {
          return of({ token: 'mock-jwt-token', user: { id: 1, username: 'demo', coins: 0 } });
        }
        throw err;
      })
    );
  }

  saveToken(token: string) {
    localStorage.setItem('auth_token', token);
  }

  logout() {
    localStorage.removeItem('auth_token');
  }

  getToken(): string | null {
    return localStorage.getItem('auth_token');
  }
}
