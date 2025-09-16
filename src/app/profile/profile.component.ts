import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ProfileService } from './profile.service';
import { AuthService } from '../auth-page/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.scss'],
})
export class ProfileComponent implements OnInit {
  public userInfo: any = {};
  public test: any;

  constructor(
    private profileService: ProfileService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.profileService.getCurrentUser().subscribe({
      next: (user: any) => {
        this.userInfo = user;
      },
      error: (err: any) => {
        console.error('Failed to fetch user data', err);
      },
    });
  }

  isLoggedIn(): boolean {
    return this.authService.isUserLoggedIn();
  }

  signOut(): void {
    this.authService.logout();
    this.router.navigate(['/signin']);
  }
}
