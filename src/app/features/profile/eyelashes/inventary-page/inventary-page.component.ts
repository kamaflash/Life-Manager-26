import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { UserService } from '../../../../models/services/users/users.service';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
import {
  TableAction,
  TableColumn,
  TableComponent,
  TableConfig,
} from '../../../../shared/table/table.component';
import { SnackbarComponent } from '../../../../shared/snackbar/snackbar.component';
import { Router } from '@angular/router';
import { InfoProductComponent } from '../../../../shared/sidebar/components/info-product/info-product.component';
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { ModalComponent } from '../../../../shared/modal/modal.component';
const endpoint = environment.baseUrlSpring + 'systems';

// Interfaz para el inventario
export interface InventoryEntry {
  id: number;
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
    effects: { category: string; value: number }[];
  };
}

@Component({
  selector: 'app-inventory-page',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    TranslatePipe,
    TableComponent,
    SnackbarComponent,
    InfoProductComponent,
    ModalComponent,
  ],
  template: `
    <div class="inventory-container">
      <div *ngIf="!showDetails">
        <div
          *ngIf="!items || items.length === 0"
          class="text-center theme-muted py-4 text-sm"
        >
          {{ 'inventory.empty' | translate }}
        </div>
        <div
          *ngIf="items && items.length > 0"
          class="space-y-2 overflow-y-auto pr-1"
        >
          <app-table
            [columns]="columns"
            [data]="items"
            [actions]="actions"
            [config]="config"
            [totalItems]="totalItems"
            [pageSelect]="pageSelect"
            (rowClick)="onRowClick($event)"
            (actionClick)="onActionClick($event)"
            (loadMore)="onLoadMore()"
            (selectionChange)="onSelectionChange($event)"
            (onBulkAction)="onBulkAction($event)"
            (onPlusData)="loadMoreItems($event)"
          ></app-table>
        </div>
      </div>

      <div class="px-9">
        <app-info-product
          *ngIf="showDetails"
          [product]="selectedProduct"
          [isOwned]="true"
          [inventoryItemId]="selectedItem?.id!"
          [quantity]="selectedItem?.quantity || 1"
          (closed)="onModalClosed()"
          (useProduct)="onProductUsed($event)"
          (sellProduct)="onProductSold($event)"
          (deleteProduct)="onProductDeleted($event)"
        ></app-info-product>
      </div>
      <!-- Modal de detalles del producto -->
    </div>

    <app-snackbar
      *ngIf="showSaveNotification"
      [message]="snack.message"
      [title]="snack.title"
      [type]="'success'"
      [duration]="3000"
      [position]="'top-right'"
      [actionText]="'common.undo' | translate"
    ></app-snackbar>
    <app-modal
      [open]="showModal"
      [title]="actionTitle"
      [size]="'auto'"
      [showCloseButton]="true"
      [footerActionsTemplate]="true"
      [closeOnBackdropClick]="false"
    >
    </app-modal>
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
    `,
  ],
})
export class InventoryPageComponent implements OnInit, OnDestroy {
  @Input() items: InventoryEntry[] = [];
  @Output() useItem = new EventEmitter<InventoryEntry>();
  @Output() sellItem = new EventEmitter<InventoryEntry>();
  @Output() removeItem = new EventEmitter<InventoryEntry>();

  private destroy$ = new Subject<void>();

  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  totalItems = 0;
  pageSelect = 0;
  showDetails = false;
  selectedProduct: any = null;
  selectedItem: InventoryEntry | null = null; // ✅ Item seleccionado
  showSaveNotification = false;
  isLoading = false;

  snack: any = {
    message: '',
    title: '',
  };
  showModal = false;

  actionTitle = '';
  constructor(
    private userService: UserService,
    private i18nService: I18nService,
    private router: Router,
    private baseService: BaseService,
  ) {
    this.config = {
      viewMode: 'table',
      itemsPerPage: 50,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }

  ngOnInit(): void {
    this.columns = this.generateInventoryColumns();
    this.actions = this.generateTableActions();
    this.totalItems = this.items.length;

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.items = user?.persons?.inventory || [];
        this.totalItems = this.items.length;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Genera las columnas para mostrar el inventario
   */
  private generateInventoryColumns(): TableColumn[] {
    return [
      {
        key: 'productName',
        label: this.i18nService.translate('inventory.name'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '250px',
        align: 'left',
        render: (value: string, row: InventoryEntry) => {
          const icon = row.product.icon || this.getCategoryIcon(row.category);
          return `<span class="material-icons text-color p-2">${icon}</span>
                  <span>${value}</span>`;
        },
      },
      {
        key: 'category',
        label: this.i18nService.translate('inventory.category'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: string, row: InventoryEntry) => {
          return {
            text: this.getCategoryLabel(value),
            class: this.getCategoryBadgeClass(value),
          };
        },
      },
      {
        key: 'quantity',
        label: this.i18nService.translate('inventory.quantity'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: number) => {
          return `x${value}`;
        },
      },
      {
        key: 'price',
        label: this.i18nService.translate('inventory.price'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: any, row: InventoryEntry) => {
          const price = row.product?.price || 0;
          return `${price.toFixed(2)} €`;
        },
      },
      {
        key: 'rarity',
        label: this.i18nService.translate('inventory.rarity'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: any, row: InventoryEntry) => {
          const rarity = row.product?.rarity || 'COMMON';
          return {
            text: this.getRarityLabel(rarity),
            class: this.getRarityBadgeClass(rarity),
          };
        },
      },
      {
        key: 'usageType',
        label: this.i18nService.translate('inventory.usageType'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: any, row: InventoryEntry) => {
          const usageType = row.product?.usageType || 'CONSUMABLE';
          return {
            text: this.getUsageTypeLabel(usageType),
            class: this.getUsageTypeBadgeClass(usageType),
          };
        },
      },
    ];
  }

  /**
   * Genera las acciones disponibles para cada producto
   */
  private generateTableActions(): TableAction[] {
    return [
      {
        id: 'use',
        label: this.i18nService.translate('inventory.use'),
        icon: 'play_arrow',
        condition: (row: InventoryEntry) => row.product?.active === true,
        disabled: (row: InventoryEntry) => this.isLoading,
      },
      {
        id: 'sell',
        label: this.i18nService.translate('inventory.sell'),
        icon: 'sell',
        condition: (row: InventoryEntry) => row.product?.sellable === true,
        disabled: (row: InventoryEntry) => this.isLoading,
      },
      {
        id: 'delete',
        label: this.i18nService.translate('inventory.delete'),
        icon: 'delete',
        disabled: (row: InventoryEntry) => this.isLoading,
      },
    ];
  }

  /**
   * Obtiene el icono según la categoría
   */
  private getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      ALIMENTACION: 'restaurant',
      VIVIENDA: 'home',
      TRANSPORTE: 'directions_car',
      SALUD: 'favorite',
      ENTRETENIMIENTO: 'sports_esports',
      TECNOLOGIA: 'computer',
      SOCIAL: 'group',
      EDUCACION: 'school',
      SUSCRIPCION: 'subscriptions',
      DEPORTE: 'fitness_center',
      BIENESTAR: 'spa',
      CULTURA: 'theater_comedy',
      OCIO: 'celebration',
    };
    return icons[category] || 'shopping_bag';
  }

  /**
   * Obtiene la etiqueta de la categoría
   */
  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      ALIMENTACION: this.i18nService.translate('inventory.category_food'),
      VIVIENDA: this.i18nService.translate('inventory.category_housing'),
      TRANSPORTE: this.i18nService.translate('inventory.category_transport'),
      SALUD: this.i18nService.translate('inventory.category_health'),
      ENTRETENIMIENTO: this.i18nService.translate(
        'inventory.category_entertainment',
      ),
      TECNOLOGIA: this.i18nService.translate('inventory.category_technology'),
      SOCIAL: this.i18nService.translate('inventory.category_social'),
      EDUCACION: this.i18nService.translate('inventory.category_education'),
      SUSCRIPCION: this.i18nService.translate(
        'inventory.category_subscription',
      ),
      DEPORTE: this.i18nService.translate('inventory.category_sports'),
      BIENESTAR: this.i18nService.translate('inventory.category_wellness'),
      CULTURA: this.i18nService.translate('inventory.category_culture'),
      OCIO: this.i18nService.translate('inventory.category_leisure'),
    };
    return labels[category] || category;
  }

  /**
   * Obtiene la clase CSS para el badge según la categoría
   */
  private getCategoryBadgeClass(category: string): string {
    const classes: Record<string, string> = {
      ALIMENTACION: 'badge-warning',
      VIVIENDA: 'badge-info',
      TRANSPORTE: 'badge-primary',
      SALUD: 'badge-success',
      ENTRETENIMIENTO: 'badge-danger',
      TECNOLOGIA: 'badge-dark',
      SOCIAL: 'badge-secondary',
      EDUCACION: 'badge-info',
      SUSCRIPCION: 'badge-purple',
      DEPORTE: 'badge-success',
      BIENESTAR: 'badge-light',
      CULTURA: 'badge-warning',
      OCIO: 'badge-danger',
    };
    return classes[category] || 'badge-default';
  }

  /**
   * Obtiene la clase CSS para el badge según la rareza
   */
  private getRarityBadgeClass(rarity: string): string {
    const classes: Record<string, string> = {
      COMMON: 'badge-secondary',
      RARE: 'badge-info',
      EPIC: 'badge-purple',
      LEGENDARY: 'badge-warning',
      MYTHIC: 'badge-danger',
    };
    return classes[rarity] || 'badge-default';
  }

  /**
   * Obtiene la clase CSS para el badge según el tipo de uso
   */
  private getUsageTypeBadgeClass(usageType: string): string {
    const classes: Record<string, string> = {
      CONSUMABLE: 'badge-warning',
      REUSABLE: 'badge-info',
      EQUIPABLE: 'badge-purple',
      SUBSCRIPTION: 'badge-success',
      UPGRADE: 'badge-danger',
      DECORATION: 'badge-secondary',
    };
    return classes[usageType] || 'badge-default';
  }

  /**
   * Obtiene la etiqueta de la rareza
   */
  getRarityLabel(rarity: string): string {
    const labels: Record<string, string> = {
      COMMON: this.i18nService.translate('inventory.common'),
      RARE: this.i18nService.translate('inventory.rare'),
      EPIC: this.i18nService.translate('inventory.epic'),
      LEGENDARY: this.i18nService.translate('inventory.legendary'),
      MYTHIC: this.i18nService.translate('inventory.mythic'),
    };
    return labels[rarity] || rarity;
  }

  /**
   * Obtiene la etiqueta del tipo de uso
   */
  getUsageTypeLabel(usageType: string): string {
    const labels: Record<string, string> = {
      CONSUMABLE: this.i18nService.translate('inventory.consumable'),
      REUSABLE: this.i18nService.translate('inventory.reusable'),
      EQUIPABLE: this.i18nService.translate('inventory.equipable'),
      SUBSCRIPTION: this.i18nService.translate('inventory.subscription'),
      UPGRADE: this.i18nService.translate('inventory.upgrade'),
      DECORATION: this.i18nService.translate('inventory.decoration'),
    };
    return labels[usageType] || usageType;
  }

  /**
   * Ver detalles del producto
   */
  viewDetails(item: InventoryEntry): void {
    this.selectedItem = item; // ✅ Guardar el item completo
    this.selectedProduct = item.product;
    this.showDetails = true;
  }

  /**
   * Cierra el modal y recarga el inventario
   */
  onModalClosed(): void {
    this.showDetails = false;
    this.selectedItem = null;
    this.selectedProduct = null;
    this.loadInventory();
  }

  /**
   * Evento cuando se usa un producto
   */
  onProductUsed(product: any): void {
    console.log('Producto usado:', product);
    this.selectedProduct = product; // Actualizar el producto seleccionado
    this.showModal = true;
    this.actionTitle = this.i18nService.translate('inventory.use_product', {
      name: product.name,
    });
    // Mostrar notificación
    this.snack.message = this.i18nService.translate('inventory.product_used', {
      name: product.name,
    });
    this.snack.title = this.i18nService.translate('inventory.use_success');
    this.showSaveNotification = true;

    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);

    // Recargar inventario
    this.loadInventory();
  }

  /**
   * Evento cuando se vende un producto
   */
  onProductSold(product: any): void {
    console.log('Producto vendido:', product);

    // Mostrar notificación
    this.snack.message = this.i18nService.translate('inventory.product_sold', {
      name: product.name,
    });
    this.snack.title = this.i18nService.translate('inventory.sell_success');
    this.showSaveNotification = true;

    // Emitir evento al padre
    if (this.selectedItem) {
      this.sellItem.emit(this.selectedItem);
    }

    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);

    // Recargar inventario
    this.loadInventory();
  }

  /**
   * Evento cuando se elimina un producto
   */
  onProductDeleted(product: any): void {
    console.log('Producto eliminado:', product);

    // Mostrar notificación
    this.snack.message = this.i18nService.translate(
      'inventory.product_deleted',
      { name: product.name },
    );
    this.snack.title = this.i18nService.translate('inventory.delete_success');
    this.showSaveNotification = true;

    // Emitir evento al padre
    if (this.selectedItem) {
      this.removeItem.emit(this.selectedItem);
    }

    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);

    // Recargar inventario
    this.loadInventory();
  }

  onRowClick(row: InventoryEntry): void {
    this.viewDetails(row);
  }

  onActionClick(event: { action: TableAction; row: InventoryEntry }): void {
    switch (event.action.id) {
      case 'use':
        this.useItem.emit(event.row);
        break;
      case 'sell':
        this.sellItem.emit(event.row);
        break;
      case 'delete':
        this.removeItem.emit(event.row);
        break;
    }
  }

  onLoadMore(): void {}

  onSelectionChange(selectedRows: InventoryEntry[]): void {}

  onBulkAction(selectedIds: number[]): void {}

  loadMoreItems(page = 0): void {}

  loadInventory(): void {
    this.userService.reloadData();
  }

  useProduct(product: any, hours: number): void {
    if (!this.selectedItem) {
      console.error('No se puede usar el producto: no hay item seleccionado');
      return;
    }
    this.isLoading = true;
    const url = `${endpoint}/ussed/${this.userService.user?.persons?.idd}/${this.selectedItem.id}/${hours}`;
    this.baseService.postItem(url, {}).subscribe({
      next: (response: any) => {
        console.log('Producto usado:', response);
        this.userService.reloadData();
        this.isLoading = false;
        this.showModal = false; // Cerrar modal después de usar el producto
      },
      error: (error: any) => {
        console.error('Error al usar producto:', error);
        this.isLoading = false;
      },
    });
  }
}
