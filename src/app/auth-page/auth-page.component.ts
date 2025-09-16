// import { Component } from '@angular/core';
// import { Router } from '@angular/router';
// import { AuthService } from './auth.service';
// import { NgIf } from '@angular/common';
// import { SignupComponent } from '../signup/signup.component'; 

// @Component({
//   selector: 'app-auth-page',
//   imports: [NgIf, SignupComponent],
//   templateUrl: './auth-page.component.html',
//   styleUrls: ['./auth-page.component.scss']
// })
// export class AuthPageComponent {
  
//   constructor(private router: Router, public authService: AuthService) {}

//   // სარეგისტრაციო და შესვლის გვერდების მიმართულებით გადატანა
//   navigateToLogin() {
//     this.router.navigate(['/signin']);  // გადასვლა შესვლის გვერდზე
//   }

//   navigateToSignup() {
//     this.router.navigate(['/signup']);  // გადასვლა რეგისტრაციის გვერდზე
//   }

//   // Logout ფუნქცია
//   logout() {
//     this.authService.logout();  // ვთავსებთ მომხმარებელს
//     this.router.navigate(['/signin']);  // გადავყავართ შესვლის გვერდზე
//   }
// }
