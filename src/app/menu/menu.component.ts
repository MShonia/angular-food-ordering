import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CartService } from '../cart.service';
import { MenuItem } from './menu-item.model';
import { MenuItemComponent } from '../menu-item/menu-item.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AuthService } from '../auth-page/auth.service';
import { Router } from '@angular/router';
import { log } from 'console';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [MenuItemComponent, FormsModule, CommonModule, ReactiveFormsModule],
  templateUrl: './menu.component.html',
  styleUrls: ['./menu.component.scss'],
})
export class MenuComponent implements OnInit, OnDestroy {
  menuItems: MenuItem[] = [];
  allMenuItems: MenuItem[] = [];
  categories: string[] = [
    'all',
    'Salads',
    'Soups',
    'Chicken-Dishes',
    'Beef-Dishes',
    'Seafood-Dishes',
    'Vegetable-Dishes',
    'Bits&Bites',
    'On-The-Side',
  ];
  activeCategory: string = 'all';
  nutsFilter: boolean = false;
  vegetarianFilter: boolean = false;
  spicinessFilter: number = 0;
  spicinessRangeValues: number[] = [0, 1, 2, 3, 4];
  searchTerm: string = '';
  selectedItem: MenuItem | null = null;
  showPopup: boolean = false;
  private destroy$ = new Subject<void>();
  showAddToCartPopup = false;
  addToCartTimeout: any;
  quantityForm: FormGroup;

  constructor(
    private http: HttpClient,
    private cartService: CartService,
    private fb: FormBuilder,
    public authService: AuthService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {
    this.quantityForm = this.fb.group({
      quantity: [1, [Validators.required, Validators.min(1)]],
    });
  }

  ngOnInit(): void {
    this.fetchMenuItems();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  fetchMenuItems(): void {
    this.http
      .get<MenuItem[]>('https://restaurant.stepprojects.ge/api/Products/GetAll')
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data) => {
          this.allMenuItems = data;
          this.filterMenuItems();
        },
        (error) => console.error('Error fetching menu items:', error)
      );
  }

  filterMenuItems(): void {
    let filteredItems = this.allMenuItems;

    if (this.activeCategory !== 'all') {
      const categoryId = this.getCategoryIdByName(this.activeCategory);
      filteredItems = filteredItems.filter(
        (item) => item.categoryId === categoryId
      );
    }

    if (this.nutsFilter)
      filteredItems = filteredItems.filter((item) => item.nuts);
    if (this.vegetarianFilter)
      filteredItems = filteredItems.filter((item) => item.vegeterian);
    if (this.spicinessFilter > 0)
      filteredItems = filteredItems.filter(
        (item) => item.spiciness === this.spicinessFilter
      );
    if (this.searchTerm)
      filteredItems = filteredItems.filter((item) =>
        item.name.toLowerCase().includes(this.searchTerm.toLowerCase())
      );

    this.menuItems = filteredItems;
  }

  getCategoryIdByName(category: string): number | undefined {
    const categories: { [key: string]: number } = {
      Salads: 1,
      Soups: 2,
      'Chicken-Dishes': 3,
      'Beef-Dishes': 4,
      'Seafood-Dishes': 5,
      'Vegetable-Dishes': 6,
      'Bits&Bites': 7,
      'On-The-Side': 8,
    };
    return categories[category];
  }

  setActiveCategory(category: string): void {
    this.activeCategory = category;
    this.filterMenuItems();
  }

  updateSpicinessFilter(event: any): void {
    this.spicinessFilter = parseInt((event.target as HTMLInputElement).value);
    this.filterMenuItems();
  }

  resetFilters(): void {
    this.activeCategory = 'all';
    this.nutsFilter = false;
    this.vegetarianFilter = false;
    this.spicinessFilter = 0;
    this.searchTerm = '';
    this.filterMenuItems();
  }

  addToCart(item: MenuItem, quantity: number): void {
    if (!this.authService.isUserLoggedIn()) {
      this.redirectToLogin();
      return;
    }

    if (this.quantityForm.valid) {
      console.log('check');
      this.cartService.addToCart(item, quantity);
      this.showAddToCartPopup = true;
      this.cdr.detectChanges();

      if (this.addToCartTimeout) clearTimeout(this.addToCartTimeout);

      this.addToCartTimeout = setTimeout(() => {
        this.showAddToCartPopup = false;
        this.cdr.detectChanges();
      }, 1500);

      this.quantityForm.reset({ quantity: 1 });
    }
  }

  updateSearchTerm(event: any): void {
    this.searchTerm = (event.target as HTMLInputElement).value;
    this.filterMenuItems();
  }

  openPopup(item: MenuItem): void {
    this.selectedItem = item;
    this.showPopup = true;
  }

  closePopup(): void {
    this.selectedItem = null;
    this.showPopup = false;
  }

  decreaseQuantity(): void {
    const currentQuantity = this.quantityForm.value.quantity;
    if (currentQuantity > 1) {
      this.quantityForm.patchValue({ quantity: currentQuantity - 1 });
    }
  }

  increaseQuantity(): void {
    const currentQuantity = this.quantityForm.value.quantity;
    this.quantityForm.patchValue({ quantity: currentQuantity + 1 });
  }

  closeAddToCartPopup(): void {
    this.showAddToCartPopup = false;
  }

  redirectToLogin(): void {
    this.router.navigate(['/signin']);
  }
}
