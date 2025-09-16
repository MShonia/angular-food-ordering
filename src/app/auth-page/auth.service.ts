import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

export interface User {
  id?: string;
  firstName: string;
  lastName: string;
  age: number;
  email: string;
  password?: string;
  address: string;
  phone: string;
  zipcode: string;
  avatar: string;
  gender: 'MALE' | 'FEMALE' | 'OTHER';
  verified?: boolean;
  role?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'https://api.everrest.educata.dev/auth';
  private tokenKey = 'accessToken';
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
  private userSubject = new BehaviorSubject<User | null>(null);
  public user$ = this.userSubject.asObservable();

  constructor(private http: HttpClient) {
    this.checkInitialAuthStatus();
  }

  login(email: string, password: string): Observable<any> {
    return this.http.post<{ access_token: string, refresh_token: string }>(
      `${this.apiUrl}/sign_in`,
      { email, password },
      { headers: new HttpHeaders({ 'Content-Type': 'application/json' }) }
    ).pipe(
      tap(response => {
        localStorage.setItem(this.tokenKey, response.access_token);
        this.isAuthenticatedSubject.next(true);
      })
    );
  }

  signup(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/sign_up`, userData, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  verifyEmail(email: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/verify_email`, { email }, {
      headers: new HttpHeaders({ 'Content-Type': 'application/json' })
    });
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    this.isAuthenticatedSubject.next(false);
    this.userSubject.next(null);
  }

  isUserLoggedIn(): boolean {
    return this.isAuthenticatedSubject.getValue();
  }

  getAuthStatus(): Observable<boolean> {
    return this.isAuthenticatedSubject.asObservable();
  }

  getToken(): string | null {
    return typeof localStorage !== 'undefined' ? localStorage.getItem(this.tokenKey) : null;
  }

  private checkInitialAuthStatus(): void {
    const token = this.getToken();
    if (token) {
      const headers = new HttpHeaders({ 'Authorization': `Bearer ${token}` });
      this.http.get<User>(`${this.apiUrl}`, { headers }).subscribe({
        next: (user) => {
          this.isAuthenticatedSubject.next(true);
          this.userSubject.next(user);
        },
        error: (error) => {
          console.error('Failed to fetch user data on app load', error);
          this.isAuthenticatedSubject.next(false);
          this.userSubject.next(null);
          localStorage.removeItem(this.tokenKey);
        }
      });
    }
  }
}
