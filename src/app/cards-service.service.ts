import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class CardsServiceService {
  private baseUrl = 'https://api.everrest.educata.dev/auth';

  constructor(private http: HttpClient, private router: Router) {}

  signUp(info: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post(`${this.baseUrl}/sign_up`, info, { headers });
  }

  signIn(info: any): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post(`${this.baseUrl}/sign_in`, info, { headers });
  }

  getUser(): Observable<any> {
    const token = sessionStorage.getItem('user');
    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });
    return this.http.get(this.baseUrl, { headers });
  }

  signOut(): void {
    sessionStorage.removeItem('user');
    this.router.navigate(['/home']);
  }
}
