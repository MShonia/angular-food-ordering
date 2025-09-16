import {
  Component,
  OnInit,
  OnDestroy,
  ElementRef,
  ViewChild,
  AfterViewInit,
} from '@angular/core';
import { CartService, CartItem } from '../cart.service';
import { MenuItem } from '../menu/menu-item.model';
import { Subject, takeUntil, take } from 'rxjs';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './cart.component.html',
  styleUrls: ['./cart.component.scss'],
})
export class CartComponent implements OnInit, OnDestroy, AfterViewInit {
  cartItems: { item: MenuItem; quantity: number }[] = [];
  cartTotal = 0;
  checkoutPopupVisible = false;
  deliveryAddressVisible = false;
  deliveryMessage = '';
  deliveryAddressInput = '';
  checkoutMessage = '';
  totalItemsInCart = 0;
  paymentPopupVisible = false;
  paymentMessage = '';
  paymentError = '';
  isPaymentLoading = false;
  isPaymentProcessing = false;
  paymentSuccessful = false;
  private isProcessingPayment = false;
  private destroy$ = new Subject<void>();

  @ViewChild('fullScreenOverlay') fullScreenOverlayRef?: ElementRef;
  @ViewChild('paymentProcessingDiv') paymentProcessingDivRef?: ElementRef;

  constructor(private cartService: CartService, private http: HttpClient) {}

  ngOnInit(): void {
    this.loadCart();
    this.cartService.cartItems
      .pipe(takeUntil(this.destroy$))
      .subscribe((items) => {
        this.cartItems = this.mapCartItems(items);
        this.updateCartSummary();
      });
  }

  ngAfterViewInit(): void {
    console.log('View initialized.');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCart(): void {
    this.cartService.cartItems.pipe(take(1)).subscribe((items) => {
      this.cartItems = this.mapCartItems(items);
      this.updateCartSummary();
    });
  }

  mapCartItems(cartItems: CartItem[]): { item: MenuItem; quantity: number }[] {
    return cartItems.map((cartItem) => ({
      item: cartItem.product,
      quantity: cartItem.quantity,
    }));
  }

  updateCartSummary(): void {
    this.cartTotal = this.cartItems.reduce(
      (sum, item) => sum + item.item.price * item.quantity,
      0
    );
    this.totalItemsInCart = this.cartItems.reduce(
      (sum, item) => sum + item.quantity,
      0
    );
  }

  changeQuantity(item: MenuItem, change: number): void {
    const updatedItem = this.cartItems.find((ci) => ci.item.id === item.id);
    if (!updatedItem) return;

    const newQuantity = Math.max(1, updatedItem.quantity + change);
    this.cartService.updateQuantity(item, newQuantity);
  }

  removeItem(item: MenuItem): void {
    this.cartService.removeFromCart(item.id);
    this.loadCart();
  }

  clearCart(): void {
    this.cartService.clearCart();
    this.loadCart();
  }

  openCheckoutPopup(): void {
    this.checkoutPopupVisible = false;
    this.paymentPopupVisible = true;
    this.checkoutMessage = '';
  }

  closeCheckoutPopup(event?: MouseEvent): void {
    if (!event || event.target === event.currentTarget) {
      this.checkoutPopupVisible = false;
      this.paymentPopupVisible = false;
      this.checkoutMessage = '';
      this.deliveryAddressVisible = false;
      this.deliveryAddressInput = '';
      this.deliveryMessage = '';
      this.paymentMessage = '';
      this.paymentError = '';
      this.isPaymentProcessing = false;
      this.paymentSuccessful = false;
      this.isProcessingPayment = false;
      this.removeFullScreenOverlayClass();
    }
  }

  showPickupOptions(): void {
    this.deliveryAddressVisible = false;
    this.deliveryMessage =
      'Your order will be ready in 15 minutes.\nPickup from: Tbilisi, Georgia';
  }

  showDeliveryAddress(): void {
    this.deliveryAddressVisible = true;
    this.deliveryMessage = '';
  }

  saveCheckoutInfo(): void {
    const deliveryMethod = this.deliveryAddressVisible ? 'Delivery' : 'Pickup';
    const address = this.deliveryAddressInput.trim();

    if (deliveryMethod === 'Delivery' && address.toLowerCase() !== 'tbilisi') {
      this.checkoutMessage = 'No results found.';
      return;
    }

    this.cartService
      .checkout(
        this.cartItems.map((item) => ({
          productId: item.item.id,
          quantity: item.quantity,
        })),
        address
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.paymentMessage = '';
          this.updateFullScreenMessage(
            'Your order has been received. Thank you for choosing us!'
          );
        },
        error: () => {
          this.checkoutMessage = 'Failed to submit order.';
        },
      });

    this.deliveryAddressInput = '';
  }

  restrictToNumbers(event: any): void {
    const input = event.target as HTMLInputElement;
    input.value = input.value.replace(/[^0-9]/g, '');
  }

  formatCardNumber(event: any): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/[^0-9]/g, '');
    const parts = [];
    for (let i = 0; i < value.length; i += 4) {
      parts.push(value.substring(i, i + 4));
    }
    input.value = parts.join(' ');
  }

  formatExpiryDate(event: any): void {
    const input = event.target as HTMLInputElement;
    let value = input.value.replace(/[^0-9]/g, '');

    if (value.length > 2) {
      let month = Number(value.substring(0, 2));
      if (month < 1) month = 1;
      if (month > 12) month = 12;
      value = month.toString().padStart(2, '0') + '/' + value.substring(2, 4);
    }

    if (value.length > 5) {
      value = value.substring(0, 5);
    }

    input.value = value;
  }

  startPaymentProcess(): void {
    if (this.isProcessingPayment) return;
    this.isProcessingPayment = true;

    const cardNumber = (
      document.getElementById('cardNumber') as HTMLInputElement
    )?.value.replace(/\s/g, '');
    const expiryDate = (
      document.getElementById('expiryDate') as HTMLInputElement
    )?.value;
    const cvv = (document.getElementById('cvv') as HTMLInputElement)?.value;

    if (
      !cardNumber ||
      cardNumber.length < 16 ||
      !expiryDate ||
      expiryDate.length !== 5 ||
      !cvv ||
      cvv.length !== 3
    ) {
      this.paymentError = 'Please fill in all payment details correctly.';
      this.isProcessingPayment = false;
      return;
    }

    this.paymentError = '';
    this.isPaymentProcessing = true;
    this.paymentSuccessful = false;

    setTimeout(() => {
      this.addFullScreenOverlayClass();
      setTimeout(() => {
        this.paymentSuccessful = true;
        this.updateFullScreenMessage(
          'Payment was successful! Thank you for your order.'
        );
        setTimeout(() => {
          this.isPaymentProcessing = false;
          this.removeFullScreenOverlayClass();
          this.paymentPopupVisible = false;
          this.cartService.clearCart();
          this.loadCart();
          this.isProcessingPayment = false;
        }, 3000);
      }, 3000);
    }, 0);
  }

  private addFullScreenOverlayClass(): void {
    this.fullScreenOverlayRef?.nativeElement.classList.add('active');
  }

  private removeFullScreenOverlayClass(): void {
    this.fullScreenOverlayRef?.nativeElement.classList.remove('active');
  }

  private updateFullScreenMessage(message: string): void {
    const loadingDiv =
      this.paymentProcessingDivRef?.nativeElement.querySelector(
        ':scope > div:first-child'
      );
    const successDiv =
      this.paymentProcessingDivRef?.nativeElement.querySelector(
        ':scope > div:last-child'
      );
    const thankYouText = successDiv?.querySelector('.thank-you-text');

    if (loadingDiv) loadingDiv.style.display = 'none';
    if (successDiv) {
      successDiv.style.display = 'block';
      if (thankYouText) thankYouText.textContent = message;
    }
  }
}
