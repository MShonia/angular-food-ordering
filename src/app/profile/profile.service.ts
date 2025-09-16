import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from '../auth-page/auth.service';

@Injectable({
  providedIn: 'root',
})
export class ProfileService {
  private apiUrl = 'https://api.everrest.educata.dev/auth';

  constructor(private http: HttpClient, private authService: AuthService) {}

  getCurrentUser(): Observable<any> {
    const token = this.authService.getToken();

    const headers = new HttpHeaders({
      Authorization: `Bearer ${token}`,
    });

    return this.http.get(`${this.apiUrl}`, { headers });
  }
}
