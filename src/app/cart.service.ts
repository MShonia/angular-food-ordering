import { Injectable, OnDestroy } from '@angular/core';
import {
  BehaviorSubject,
  Observable,
  catchError,
  tap,
  throwError,
  Subscription,
  switchMap,
} from 'rxjs';
import { MenuItem } from './menu/menu-item.model';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from './auth-page/auth.service';

export interface CartItem {
  product: MenuItem;
  quantity: number;
}

@Injectable({
  providedIn: 'root',
})
export class CartService implements OnDestroy {
  private cartItems$ = new BehaviorSubject<CartItem[]>([]);
  readonly cartItems = this.cartItems$.asObservable();
  private apiUrl = 'https://restaurant.stepprojects.ge/api/Baskets';
  private httpOptions = {
    headers: new HttpHeaders({ 'Content-Type': 'application/json' }),
  };
  private userId: string | null = null;
  private authSubscription: Subscription;

  constructor(private http: HttpClient, private authService: AuthService) {
    this.authSubscription = this.authService.user$
      .pipe(
        switchMap((user) => {
          this.userId = user?.id || null;
          console.log(user);
          if (this.userId) {
            return this.loadCartFromServer(this.userId);
          } else {
            this.cartItems$.next([]);
            return [];
          }
        })
      )
      .subscribe();
  }

  ngOnDestroy(): void {
    this.authSubscription.unsubscribe();
  }

  private loadCartFromServer(userId: string): Observable<CartItem[]> {
    console.log('Loading cart from server for user:', userId);
    return this.http
      .get<CartItem[]>(
        `${this.apiUrl}/GetUserBasket/${userId}`,
        this.httpOptions
      )
      .pipe(
        tap((items) => {
          console.log('🧾 Items loaded from server for user:', userId, items);
          const uniqueItems = this.groupCartItemsById(items);
          this.cartItems$.next(uniqueItems);
        }),
        catchError(this.handleError)
      );
  }

  private groupCartItemsById(items: CartItem[]): CartItem[] {
    const groupedItems: { [id: number]: CartItem } = {};

    items.forEach((item) => {
      if (groupedItems[item.product.id]) {
        groupedItems[item.product.id].quantity += item.quantity;
      } else {
        groupedItems[item.product.id] = { ...item };
      }
    });

    return Object.values(groupedItems);
  }

  addToCart(item: MenuItem, quantity: number = 1): void {
    this.http
      .post(
        `${this.apiUrl}/AddToBasket`,
        { userId: this.userId, productId: item.id, quantity },
        this.httpOptions
      )
      .pipe(
        tap(() => {
          const currentCart = this.cartItems$.value;
          const existingItem = currentCart.find(
            (cartItem) => cartItem.product.id === item.id
          );
          if (existingItem) {
            this.updateQuantity(item, existingItem.quantity + quantity);
          } else {
            this.cartItems$.next([...currentCart, { product: item, quantity }]);
          }
          console.log('Item added to cart for user:', this.userId, {
            product: item,
            quantity,
          });
        }),
        catchError(this.handleError)
      )
      .subscribe();
  }

  updateQuantity(item: MenuItem, quantity: number): void {
    if (this.userId) {
      if (quantity <= 0) {
        this.removeFromCart(item.id);
        return;
      }
      this.http
        .put(
          `${this.apiUrl}/UpdateBasket`,
          { userId: this.userId, productId: item.id, quantity },
          this.httpOptions
        )
        .pipe(
          tap(() => {
            const currentCart = this.cartItems$.value;
            const updatedCart = currentCart.map((cartItem) =>
              cartItem.product.id === item.id
                ? { ...cartItem, quantity }
                : cartItem
            );
            this.cartItems$.next(updatedCart);
            console.log('Updated cart for user:', this.userId, updatedCart);
          }),
          catchError(this.handleError)
        )
        .subscribe();
    } else {
      const currentCart = this.cartItems$.value;
      const existingItemIndex = currentCart.findIndex(
        (cartItem) => cartItem.product.id === item.id
      );
      if (existingItemIndex !== -1) {
        if (quantity <= 0) {
          const updatedCart = [
            ...currentCart.slice(0, existingItemIndex),
            ...currentCart.slice(existingItemIndex + 1),
          ];
          this.cartItems$.next(updatedCart);
          console.log(
            'Removed item from local cart (quantity <= 0)',
            updatedCart
          );
        } else {
          const updatedCart = currentCart.map((cartItem) =>
            cartItem.product.id === item.id
              ? { ...cartItem, quantity }
              : cartItem
          );
          this.cartItems$.next(updatedCart);
          console.log('Updated local cart', updatedCart);
        }
      }
    }
  }

  removeFromCart(id: number): void {
    if (this.userId) {
      this.http
        .delete(`${this.apiUrl}/DeleteProduct/${id}`, {
          ...this.httpOptions,
          body: { userId: this.userId },
        })
        .pipe(
          tap(() => {
            const currentCart = this.cartItems$.value.filter(
              (item) => item.product.id !== id
            );
            this.cartItems$.next(currentCart);
            console.log(
              'Removed item from cart for user:',
              this.userId,
              currentCart
            );
          }),
          catchError(this.handleError)
        )
        .subscribe();
    } else {
      const currentCart = this.cartItems$.value.filter(
        (item) => item.product.id !== id
      );
      this.cartItems$.next(currentCart);
      console.log('Removed item from cart locally (not implemented)');
    }
  }

  clearCart(): void {
    if (this.userId) {
      this.http
        .delete(`${this.apiUrl}/ClearBasket`, {
          ...this.httpOptions,
          body: { userId: this.userId },
        })
        .pipe(
          tap(() => this.cartItems$.next([])),
          catchError(this.handleError)
        )
        .subscribe();
    } else {
      this.cartItems$.next([]);
      console.log('Cleared cart locally (not implemented)');
    }
  }

  checkout(
    cartItems: { productId: number; quantity: number }[],
    deliveryAddress?: string
  ): Observable<any> {
    const checkoutData = {
      userId: this.userId,
      items: cartItems,
      deliveryAddress: deliveryAddress,
    };
    return this.http
      .post(`${this.apiUrl}/Checkout`, checkoutData, this.httpOptions)
      .pipe(
        tap((response) => console.log('Checkout successful', response)),
        catchError(this.handleError)
      );
  }

  private handleError(error: any): Observable<never> {
    console.error('An error occurred', error);
    return throwError(
      () => new Error('Something went wrong; please try again later.')
    );
  }
}
