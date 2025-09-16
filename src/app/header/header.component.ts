import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CartService } from '../cart.service';
import { Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { CardsServiceService } from '../cards-service.service';
import { AuthService } from '../auth-page/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit, OnDestroy {
  isMenuOpen = false;
  cartItemCount$: Observable<number>;

  constructor(
    private cartService: CartService,
    public productService: CardsServiceService,
    public authService: AuthService,
    private router: Router
  ) {
    this.cartItemCount$ = this.cartService.cartItems.pipe(
      map((items) => items.reduce((total, item) => total + item.quantity, 0))
    );
  }

  ngOnInit(): void {}

  ngOnDestroy(): void {}

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  signOut(): void {
    this.authService.logout();
    this.router.navigate(['/']);
  }

  isLoggedIn(): boolean {
    return this.authService.isUserLoggedIn();
  }
}
