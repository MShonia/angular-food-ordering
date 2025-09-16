import { Component, Input, Output, EventEmitter } from '@angular/core';
import { MenuItem } from '../menu/menu-item.model';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-menu-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-item.component.html',
  styleUrls: ['./menu-item.component.scss'],
})
export class MenuItemComponent {
  @Input() item!: MenuItem;
  @Output() itemClicked = new EventEmitter<MenuItem>();
  @Output() addToCartClicked = new EventEmitter<MenuItem>();

  onItemClick(): void {
    this.itemClicked.emit(this.item);
  }

  onAddToCartClick(event: Event): void {
    event.stopPropagation();
    this.addToCartClicked.emit(this.item);
  }
}
