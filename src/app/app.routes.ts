import { Routes } from '@angular/router';
import { CartComponent } from './cart/cart.component';
import { SigninComponent } from './signin/signin.component';
import { MenuComponent } from './menu/menu.component';
import { AuthGuard } from './auth-page/auth.guard';
import { HomeComponent } from './home/home.component';
import { ProfileComponent } from './profile/profile.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'signin', component: SigninComponent },
  { path: 'menu', component: MenuComponent },
  {
    path: 'cart',
    component: CartComponent,
    canActivate: [AuthGuard],
  },
  { path: 'profile', component: ProfileComponent },
];
