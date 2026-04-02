// inventory-page.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../models/services/users/users.service';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';

// Interfaz que coincide con el objeto recibido
export interface InventoryEntry {
  productId: number;
  productName: string;
  category: string;
  quantity: number;
  product: {
    id: number;
    name: string;
    description: string;
    img: string;
    icon: string;
    price: number;
    sellable: boolean;
    pa: number;
    usageType: string;
    active: boolean;
    rarity: string;
    stackable: boolean;
    cooldownHours: number;
    category: string;
    effects: Array<{ category: string; value: number }>;
  };
}

@Component({
  selector: 'app-inventory-page',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    <div class="theme-card inventory-container">
      <!-- ========== CABECERA ========== -->
      <div class="header-section p-5 border-b theme-border">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 class="text-xl font-bold theme-text">{{ 'inventory.title' | translate }}</h2>
            <div class="flex gap-3 mt-1 text-sm theme-muted">
              <span>{{ items.length }} {{ 'inventory.items' | translate }}</span>
              <span>•</span>
              <span
                >{{ 'inventory.totalValue' | translate }}:
                {{
                  getTotalValue() | currency: 'USD' : 'symbol' : '1.0-0'
                }}</span
              >
            </div>
          </div>
          <!-- Búsqueda y filtro -->
          <div class="flex gap-2">
            <div class="relative">
              <span
                class="material-icons absolute left-3 top-1/2 transform -translate-y-1/2 text-muted text-sm"
                >search</span
              >
              <input
                type="text"
                [(ngModel)]="searchTerm"
                (ngModelChange)="onSearch()"
                [placeholder]="'inventory.searchPlaceholder' | translate"
                class="pl-9 pr-3 py-1.5 rounded-lg border theme-border bg-transparent theme-text text-sm focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
            <select
              [(ngModel)]="selectedRarity"
              (ngModelChange)="onFilterRarity()"
              class="px-3 py-1.5 rounded-lg border theme-border bg-transparent theme-text text-sm focus:outline-none"
            >
              <option value="">{{ 'inventory.allRarities' | translate }}</option>
              <option *ngFor="let rarity of availableRarities" [value]="rarity">
                {{ getRarityLabel(rarity) }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- ========== GRID DE OBJETOS ========== -->
      <div
        *ngIf="filteredItems.length > 0; else emptyInventory"
        class="items-grid p-5"
      >
        <div *ngFor="let item of paginatedItems" class="item-card theme-card">
          <div class="item-icon">
            <img [src]="item.product.icon" class="material-icons text-3xl" />
          </div>
          <div class="item-details">
            <div class="flex justify-between items-start gap-2">
              <h3 class="font-semibold theme-text">{{ item.product.name }}</h3>
              <span class="badge" *ngIf="item.product.rarity">{{
                getRarityLabel(item.product.rarity)
              }}</span>
            </div>
            <p
              *ngIf="item.product.description"
              class="text-xs theme-muted mt-1 line-clamp-2"
            >
              {{ item.product.description }}
            </p>
            <div class="flex flex-wrap gap-3 mt-2 text-xs">
              <span class="flex items-center gap-1"
                ><span class="material-icons text-sm">inventory</span> x{{
                  item.quantity
                }}</span
              >
              <span class="flex items-center gap-1"
                ><span class="material-icons text-sm">attach_money</span>
                {{
                  item.product.price | currency: 'USD' : 'symbol' : '1.0-0'
                }}</span
              >
            </div>
          </div>
          <div class="item-actions flex gap-2 mt-3">
            <button
              *ngIf="item.product.active"
              class="btn-sm btn-primary"
              (click)="useItem.emit(item)"
            >
              <span class="material-icons text-sm">play_arrow</span>
              {{ 'inventory.use' | translate }}
            </button>
            <button
              *ngIf="item.product.sellable"
              class="btn-sm btn-secondary"
              (click)="sellItem.emit(item)"
            >
              <span class="material-icons text-sm">sell</span>
              {{ 'inventory.sell' | translate }}
            </button>
            <button class="btn-sm btn-danger" (click)="removeItem.emit(item)">
              <span class="material-icons text-sm">delete</span>
              {{ 'inventory.delete' | translate }}
            </button>
          </div>
        </div>
      </div>

      <!-- Paginación -->
      <div
        *ngIf="totalPages > 1"
        class="pagination p-5 border-t theme-border flex justify-center gap-2"
      >
        <button
          class="page-btn"
          [disabled]="currentPage === 1"
          (click)="goToPage(currentPage - 1)"
        >
          <span class="material-icons">chevron_left</span>
        </button>
        <span class="theme-muted text-sm"
          >{{ 'inventory.page' | translate }} {{ currentPage }}
          {{ 'inventory.of' | translate }} {{ totalPages }}</span
        >
        <button
          class="page-btn"
          [disabled]="currentPage === totalPages"
          (click)="goToPage(currentPage + 1)"
        >
          <span class="material-icons">chevron_right</span>
        </button>
      </div>

      <ng-template #emptyInventory>
        <div class="empty-state p-10 text-center">
          <span class="material-icons text-5xl theme-muted mb-2"
            >inventory</span
          >
          <p class="theme-muted">{{ 'inventory.empty' | translate }}</p>
        </div>
      </ng-template>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      .inventory-container {
        background: var(--bg);
        border-radius: 0.75rem;
        overflow: hidden;
      }
      .items-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.25rem;
      }
      .item-card {
        background: var(--glass-bg);
        backdrop-filter: blur(var(--glass-blur));
        border-radius: 0.75rem;
        padding: 1rem;
        transition:
          transform 0.2s,
          box-shadow 0.2s;
        display: flex;
        flex-direction: column;
      }
      .item-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 8px 20px -8px var(--shadow);
      }
      .item-icon {
        background: color-mix(in srgb, var(--text) 5%, transparent);
        width: 3rem;
        height: 3rem;
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 0.75rem;
      }
      .badge {
        background: color-mix(in srgb, var(--text) 10%, transparent);
        color: var(--text);
        border-radius: 9999px;
        padding: 0.125rem 0.5rem;
        font-size: 0.7rem;
        font-weight: 500;
      }
      .btn-sm {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.25rem 0.75rem;
        border-radius: 0.5rem;
        font-size: 0.75rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        border: none;
      }
      .btn-primary {
        background: var(--header-grad);
        color: white;
      }
      .btn-secondary {
        background: color-mix(in srgb, var(--text) 5%, transparent);
        color: var(--text);
      }
      .btn-secondary:hover {
        background: color-mix(in srgb, var(--text) 10%, transparent);
      }
      .btn-danger {
        background: color-mix(in srgb, #ef4444 10%, transparent);
        color: #ef4444;
      }
      .btn-danger:hover {
        background: color-mix(in srgb, #ef4444 20%, transparent);
      }
      .page-btn {
        background: transparent;
        border: 1px solid var(--border);
        border-radius: 0.5rem;
        width: 2rem;
        height: 2rem;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        color: var(--text);
      }
      .page-btn:disabled {
        opacity: 0.4;
        cursor: not-allowed;
      }
      .empty-state {
        text-align: center;
        padding: 3rem;
      }
      @media (max-width: 640px) {
        .items-grid {
          grid-template-columns: 1fr;
        }
        .header-section > div {
          flex-direction: column;
          align-items: stretch;
        }
        .header-section .flex.gap-2 {
          width: 100%;
        }
        .header-section input,
        .header-section select {
          width: 100%;
        }
      }
    `,
  ],
})
export class InventoryPageComponent implements OnInit, OnDestroy {
  @Input() items: InventoryEntry[] = [];
  @Output() useItem = new EventEmitter<InventoryEntry>();
  @Output() sellItem = new EventEmitter<InventoryEntry>();
  @Output() removeItem = new EventEmitter<InventoryEntry>();

  private destroy$ = new Subject<void>();

  // Filtrado y paginación
  searchTerm = '';
  selectedRarity = '';
  filteredItems: InventoryEntry[] = [];
  availableRarities: string[] = [];

  currentPage = 1;
  pageSize = 12;
  totalPages = 1;
  constructor(private userService: UserService, private i18nService: I18nService) {}
  ngOnInit(): void {
    this.updateFilteredItems();
    this.extractRarities();

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.items = user?.persons?.inventory || [];
        this.updateFilteredItems();
        this.extractRarities();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  getRarityLabel(rarity: string): string {
    const labels: { [key: string]: string } = {
      'COMMON': this.i18nService.translate('inventory.common'),
      'UNCOMMON': this.i18nService.translate('inventory.uncommon'),
      'RARE': this.i18nService.translate('inventory.rare'),
      'EPIC': this.i18nService.translate('inventory.epic'),
      'LEGENDARY': this.i18nService.translate('inventory.legendary'),
      'MYTHIC': this.i18nService.translate('inventory.mythic')
    };
    return labels[rarity] || rarity;
  }

  getButtonLabel(action: string): string {
    const labels: { [key: string]: string } = {
      'use': this.i18nService.translate('inventory.use'),
      'sell': this.i18nService.translate('inventory.sell'),
      'delete': this.i18nService.translate('inventory.delete')
    };
    return labels[action] || action;
  }

  get paginatedItems(): InventoryEntry[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.filteredItems.slice(start, start + this.pageSize);
  }

  getTotalValue(): number {
    return this.items.reduce(
      (sum, item) => sum + item.product.price * item.quantity,
      0,
    );
  }

  onSearch(): void {
    this.currentPage = 1;
    this.updateFilteredItems();
  }

  onFilterRarity(): void {
    this.currentPage = 1;
    this.updateFilteredItems();
  }

  private updateFilteredItems(): void {
    let filtered = this.items;
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter((item) =>
        item.product.name.toLowerCase().includes(term),
      );
    }
    if (this.selectedRarity) {
      filtered = filtered.filter(
        (item) => item.product.rarity === this.selectedRarity,
      );
    }
    this.filteredItems = filtered;
    this.totalPages = Math.ceil(this.filteredItems.length / this.pageSize);
    if (this.currentPage > this.totalPages && this.totalPages > 0) {
      this.currentPage = this.totalPages;
    } else if (this.totalPages === 0) {
      this.currentPage = 1;
    }
  }

  private extractRarities(): void {
    const rarities = new Set<string>();
    this.items.forEach((item) => {
      if (item.product.rarity) rarities.add(item.product.rarity);
    });
    this.availableRarities = Array.from(rarities);
  }

  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
    }
  }
}

// Función helper (opcional) para mapear desde la estructura antigua a la nueva
// Si la necesitas, puedes conservarla o eliminarla según tu caso.
export function mapProductToInventoryEntry(
  product: any,
  quantity: number = 1,
): InventoryEntry {
  return {
    productId: product.id,
    productName: product.name,
    category: product.category,
    quantity,
    product: {
      id: product.id,
      name: product.name,
      description: product.description,
      img: product.img,
      icon: product.icon,
      price: product.price,
      sellable: product.sellable,
      pa: product.pa,
      usageType: product.usageType,
      active: product.active,
      rarity: product.rarity,
      stackable: product.stackable,
      cooldownHours: product.cooldownHours,
      category: product.category,
      effects: product.effects || [],
    },
  };
}
