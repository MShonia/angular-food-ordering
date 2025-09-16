import { Component, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth-page/auth.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-signin',
  standalone: true,
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './signin.component.html',
  styleUrls: ['./signin.component.scss'],
})
export class SigninComponent implements OnInit {
  loginForm: FormGroup;
  registrationForm: FormGroup;
  public loginError: string = '';
  public registrationError: string = '';
  public registrationSuccess: boolean = false;
  public showRegistrationForm: boolean = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required],
    });

    this.registrationForm = this.fb.group(
      {
        firstName: ['', Validators.required],
        lastName: ['', Validators.required],
        age: ['', [Validators.required, Validators.min(18)]],
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(6)]],
        passwordConfirm: ['', Validators.required],
        phone: [''],
        address: [''],
        zipcode: [''],
        avatar: [''],
        gender: [''],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  ngOnInit(): void {}

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const password = group.get('password')?.value;
    const passwordConfirm = group.get('passwordConfirm')?.value;
    return password === passwordConfirm ? null : { passwordMismatch: true };
  }

  login(): void {
    if (this.loginForm.valid) {
      const { email, password } = this.loginForm.value;

      this.authService.login(email, password).subscribe({
        next: (response: any) => {
          localStorage.setItem('accessToken', response.access_token);
          this.router.navigate(['/cart']);
        },
        error: (error: HttpErrorResponse) => {
          this.loginError = 'Invalid email or password.';
        },
      });
    } else {
      this.loginError = 'Please enter your email and password.';
    }
  }

  register(): void {
    if (this.registrationForm.invalid) {
      this.registrationError = 'Please fill out all required fields correctly.';
      this.registrationSuccess = false;
      return;
    }

    const formValue = this.registrationForm.value;

    const userPayload = {
      firstName: formValue.firstName?.trim(),
      lastName: formValue.lastName?.trim(),
      age: Number(formValue.age) || 18,
      email: formValue.email?.trim(),
      password: formValue.password,
      phone: formValue.phone || '',
      address: formValue.address || '',
      zipcode: formValue.zipcode || '',
      avatar:
        formValue.avatar && formValue.avatar.startsWith('http')
          ? formValue.avatar
          : `https://api.dicebear.com/7.x/pixel-art/svg?seed=${
              formValue.firstName || 'User'
            }`,
      gender: ['MALE', 'FEMALE', 'OTHER'].includes(formValue.gender)
        ? formValue.gender
        : 'OTHER',
    };

    this.authService.signup(userPayload).subscribe({
      next: () => {
        this.registrationSuccess = true;
        this.registrationError = '';

        this.authService
          .login(userPayload.email, userPayload.password)
          .subscribe();

        setTimeout(() => {
          this.showRegistrationForm = false;
          this.registrationSuccess = false;
        }, 2000);
      },
      error: (error: HttpErrorResponse) => {
        this.registrationError =
          error.error?.error || 'Registration failed. Please try again.';
        this.registrationSuccess = false;
      },
    });
  }
}
