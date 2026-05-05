// components/cart/cart.component.ts
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface CartItem {
    id: number;
    name: string;
    price: number;
    discountPrice?: number;
    quantity: number;
    img?: string;
    icon?: string;
    category: string;
    finalPrice: number;
}

@Component({
    selector: 'app-cart',
    standalone: true,
    imports: [CommonModule, FormsModule],
    template: `
    <div class="cart-modal" *ngIf="isOpen">
      <div class="cart-modal-overlay" (click)="close()"></div>
      <div class="cart-container theme-card">
        <div class="cart-header">
          <div class="cart-header-left">
            <span class="material-icons theme-icon">shopping_cart</span>
            <h3 class="theme-text">Mi Carrito</h3>
            <span class="cart-count theme-status-info-text" *ngIf="totalItems > 0">{{ totalItems }}</span>
          </div>
          <button class="cart-close header-btn" (click)="close()">
            <span class="material-icons">close</span>
          </button>
        </div>

        <div class="cart-items theme-scrollbar" *ngIf="cartItems.length > 0; else emptyCart">
          <div class="cart-item" *ngFor="let item of cartItems; let i = index">
            <div class="cart-item-details">
              <div class="cart-item-name theme-text">{{ item.name }}</div>
              <div class="cart-item-price theme-muted">{{ formatPrice(item.finalPrice) }} c/u</div>
              <div class="cart-item-category theme-status-info-text">{{ getCategoryLabel(item.category) }}</div>
            </div>
            <div class="cart-item-quantity">
              <button class="header-btn" (click)="decreaseQuantity(i)" [disabled]="item.quantity <= 1">
                <span class="material-icons">remove</span>
              </button>
              <span class="theme-text">{{ item.quantity }}</span>
              <button class="header-btn" (click)="increaseQuantity(i)">
                <span class="material-icons">add</span>
              </button>
            </div>
            <div class="cart-item-subtotal theme-status-good-text">
              {{ formatPrice(item.finalPrice * item.quantity) }}
            </div>
            <button class="cart-item-remove" (click)="removeItem(i)">
              <span class="material-icons">delete_outline</span>
            </button>
          </div>
        </div>

        <ng-template #emptyCart>
          <div class="cart-empty">
            <span class="material-icons theme-muted">shopping_cart</span>
            <p class="theme-muted">Tu carrito está vacío</p>
          </div>
        </ng-template>

        <div class="cart-footer" *ngIf="cartItems.length > 0">
          <div class="cart-total">
            <span class="theme-text">Total</span>
            <span class="cart-total-amount theme-status-good-text">{{ formatPrice(totalAmount) }}</span>
          </div>
          <button class="cart-checkout-btn theme-btn" (click)="checkout()" [disabled]="isCheckingOut">
            <span class="material-icons" *ngIf="!isCheckingOut">payment</span>
            <div class="spinner" *ngIf="isCheckingOut"></div>
            {{ isCheckingOut ? 'Procesando...' : 'Finalizar Compra' }}
          </button>
          <button class="cart-clear-btn" (click)="clearCart()">
            Vaciar Carrito
          </button>
        </div>
      </div>
    </div>
    `,
    styles: [`
    .cart-modal {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    .cart-modal-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.6);
      backdrop-filter: blur(4px);
    }
    .cart-container {
      position: relative;
      width: 90%;
      max-width: 600px;
      max-height: 80vh;
      border-radius: 1rem;
      display: flex;
      flex-direction: column;
      overflow: hidden;
      box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2);
      animation: modalFadeIn 0.3s ease;
    }
    @keyframes modalFadeIn {
      from {
        opacity: 0;
        transform: scale(0.95);
      }
      to {
        opacity: 1;
        transform: scale(1);
      }
    }
    .cart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid var(--btn-primary-border);
      flex-shrink: 0;
    }
    .cart-header-left {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }
    .cart-header-left h3 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
    }
    .cart-count {
      background: var(--status-info);
      color: white;
      border-radius: 50%;
      min-width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 0.75rem;
      font-weight: bold;
      padding: 0 6px;
    }
    .cart-close {
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
    }
    .cart-close:hover {
      background: var(--dropdown-hover);
    }
    .cart-items {
      flex: 1;
      overflow-y: auto;
      padding: 1rem;
    }
    .cart-item {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: var(--dropdown-bg);
      border: 1px solid var(--btn-primary-border);
      border-radius: 0.75rem;
      margin-bottom: 0.75rem;
      transition: all 0.2s ease;
    }
    .cart-item:hover {
      border-color: var(--border);
      transform: translateY(-1px);
    }
    .cart-item-image span {
      font-size: 2rem;
      color: var(--status-info);
    }
    .cart-item-details {
      flex: 1;
    }
    .cart-item-name {
      font-weight: 500;
      margin-bottom: 0.25rem;
      font-size: 0.875rem;
    }
    .cart-item-price {
      font-size: 0.75rem;
    }
    .cart-item-category {
      font-size: 0.7rem;
      margin-top: 0.125rem;
    }
    .cart-item-quantity {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .cart-item-quantity button {
      padding: 0.25rem 0.5rem;
      min-width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .cart-item-quantity button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    .cart-item-quantity span {
      min-width: 24px;
      text-align: center;
      font-weight: 500;
    }
    .cart-item-subtotal {
      font-weight: 600;
      min-width: 80px;
      text-align: right;
      font-size: 0.875rem;
    }
    .cart-item-remove {
      background: none;
      border: none;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s ease;
      color: var(--status-bad);
    }
    .cart-item-remove:hover {
      background: color-mix(in oklch, var(--status-bad) 10%, transparent);
    }
    .cart-empty {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 3rem;
      text-align: center;
      gap: 1rem;
    }
    .cart-empty span {
      font-size: 4rem;
    }
    .cart-footer {
      padding: 1.25rem 1.5rem;
      border-top: 1px solid var(--btn-primary-border);
      flex-shrink: 0;
    }
    .cart-total {
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 1.125rem;
      font-weight: 600;
      margin-bottom: 1rem;
    }
    .cart-total-amount {
      font-size: 1.25rem;
    }
    .cart-checkout-btn {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 0.5rem;
      padding: 0.875rem;
      margin-bottom: 0.75rem;
    }
    .cart-checkout-btn:disabled {
      opacity: 0.7;
      cursor: not-allowed;
      transform: none;
    }
    .cart-clear-btn {
      width: 100%;
      padding: 0.75rem;
      background: color-mix(in oklch, var(--status-bad) 10%, transparent);
      border: 1px solid var(--status-bad);
      border-radius: 0.75rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      color: var(--status-bad);
    }
    .cart-clear-btn:hover {
      background: color-mix(in oklch, var(--status-bad) 20%, transparent);
    }
    .spinner {
      width: 18px;
      height: 18px;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
    }
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    `]
})
export class CartComponent {
    @Input() isOpen = false;
    @Output() closeCart = new EventEmitter<void>();
    @Output() onCheckout = new EventEmitter<any[]>();

    cartItems: CartItem[] = [];
    isCheckingOut = false;

    get totalItems(): number {
        return this.cartItems.reduce((sum, item) => sum + item.quantity, 0);
    }

    get totalAmount(): number {
        return this.cartItems.reduce((sum, item) => sum + (item.finalPrice * item.quantity), 0);
    }

    addToCart(product: any): void {
        const existingItem = this.cartItems.find(item => item.id === product.id);
        const finalPrice = product.discountPrice || product.price;

        if (existingItem) {
            existingItem.quantity++;
        } else {
            this.cartItems.push({
                id: product.id,
                name: product.name,
                price: product.price,
                discountPrice: product.discountPrice,
                quantity: 1,
                img: product.img,
                icon: product.icon,
                category: product.category,
                finalPrice: finalPrice
            });
        }
    }

    increaseQuantity(index: number): void {
        this.cartItems[index].quantity++;
    }

    decreaseQuantity(index: number): void {
        if (this.cartItems[index].quantity > 1) {
            this.cartItems[index].quantity--;
        }
    }

    removeItem(index: number): void {
        this.cartItems.splice(index, 1);
    }

    clearCart(): void {
        this.cartItems = [];
    }

    checkout(): void {
        this.isCheckingOut = true;
        this.onCheckout.emit(this.cartItems);
    }

    close(): void {
        this.closeCart.emit();
    }

    formatPrice(price: number): string {
        if (price === null || price === undefined) return '0,00 €';
        return new Intl.NumberFormat('es-ES', {
            style: 'currency',
            currency: 'EUR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(price);
    }

    getCategoryLabel(category: string): string {
        const labels: Record<string, string> = {
            'TECNOLOGIA': 'Tecnología',
            'SALUD': 'Salud',
            'DEPORTE': 'Deporte',
            'MODA': 'Moda',
            'EDUCACION': 'Educación',
            'GASTRONOMIA': 'Gastronomía',
            'ENTRETENIMIENTO': 'Entretenimiento',
            'SOCIAL': 'Social',
            'HEALTH': 'Bienestar',
            'VIAJES': 'Viajes',
            'HOBBY': 'Hobby',
            'MASCOTAS': 'Mascotas'
        };
        return labels[category] || category;
    }
}
