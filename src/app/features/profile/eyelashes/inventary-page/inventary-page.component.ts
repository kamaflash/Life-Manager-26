import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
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
import { InfoProductComponent } from '../../../../shared/sidebar/components/info-product/info-product.component';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';

const INVENTORY_ENDPOINT = environment.baseUrlSpring + 'inventory';

// Interfaz para el inventario
export interface InventoryEntry {
  id: number;
  characterId: number;
  product: {
    id: number;
    name: string;
    description: string;
    img: string;
    icon: string;
    price: number;
    finalPrice: number;
    sellable: boolean;
    pa: number;
    usageType: string;
    active: boolean;
    rarity: string;
    stackable: boolean;
    cooldownHours: number;
    category: string;
    durationHours: number;
    durability: number;
    requiredLevel: number;
    slot: string;
    instantEffects: any[];
    passiveEffects: any[];
  };
  quantity: number;
  equipped: boolean;
  durabilityLeft: number;
  activeUntil: string | null;
  lastUsedAt: string | null;
  isOnCooldown: boolean;
  cooldownRemainingSeconds: number;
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
      <!-- Loading state -->
      <div *ngIf="isLoading && items.length === 0" class="text-center py-8">
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-color mx-auto"></div>
        <p class="mt-2 theme-muted text-sm">{{ 'common.loading' | translate }}</p>
      </div>

      <!-- Empty state -->
      <div
        *ngIf="!isLoading && (!items || items.length === 0)"
        class="text-center theme-muted py-8 text-sm"
      >
        {{ 'inventory.empty' | translate }}
      </div>

      <!-- Inventory table -->
      <div *ngIf="items && items.length > 0" class="space-y-2 overflow-y-auto pr-1">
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
          (onBackendFilter)="onBackendFilter($event)"
        ></app-table>
      </div>

      <!-- Product detail modal -->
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
    </div>

    <!-- Notifications -->
    <app-snackbar
      *ngIf="showSaveNotification"
      [message]="snack.message"
      [title]="snack.title"
      [type]="'success'"
      [duration]="3000"
      [position]="'top-right'"
      [actionText]="'common.undo' | translate"
    ></app-snackbar>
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
export class InventoryPageComponent implements OnInit, OnDestroy, OnChanges {
  @Input() characterId!: string;
  @Input() refreshTrigger: number = 0;

  private destroy$ = new Subject<void>();

  items: InventoryEntry[] = [];
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  totalItems = 0;
  pageSelect = 0;
  showDetails = false;
  selectedProduct: any = null;
  selectedItem: InventoryEntry | null = null;
  showSaveNotification = false;
  isLoading = false;

  // ==================== VARIABLES DE PAGINACIÓN ====================
  currentPage = 0;
  pageSize = 10;
  totalPages = 0;

  // ==================== VARIABLES DE ORDENAMIENTO ====================
  sortBy = 'acquiredAt';
  sortDir = 'desc';

  // ==================== VARIABLES DE BÚSQUEDA ====================
  searchKeyword = '';
  backendFilters: any = {};

  snack: any = {
    message: '',
    title: '',
  };

  constructor(
    private userService: UserService,
    private i18nService: I18nService,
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

    // Suscribirse a cambios del usuario
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user?.persons?.id) {
          this.characterId = user.persons.id;
          this.refreshData();
        }
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['refreshTrigger'] && !changes['refreshTrigger'].firstChange) {
      this.refreshData();
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ==================== MÉTODO PRINCIPAL DE CARGA ====================

  /**
   * Refresca los datos del inventario
   */
  refreshData(page: number = 0): void {
    this.loadInventory(page);
  }

  /**
   * Carga el inventario del personaje con filtros y paginación
   */
  loadInventory(page: number = 0): void {
    if (!this.characterId) return;

    this.isLoading = true;
    this.currentPage = page;
    this.pageSelect = page;

    // Construir filtros para el backend
    const filters: any = {
      page: page,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
    };

    // Añadir filtros de búsqueda
    if (this.searchKeyword) {
      filters.search = this.searchKeyword;
    }

    // Añadir filtros del backend (desde la tabla)
    if (this.backendFilters) {
      Object.assign(filters, this.backendFilters);
    }

    console.log('Filtros enviados al backend para inventario:', filters);

    const url = `${INVENTORY_ENDPOINT}/character/${this.characterId}/search`;

    this.baseService
      .postItem(url, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          if (resp) {
            const items = Array.isArray(resp.items) ? resp.items : [];
            this.totalItems = resp.totalItems || items.length;
            this.totalPages = resp.totalPages || 0;

            if (page === 0) {
              this.items = items;
            } else {
              this.items = [...this.items, ...items];
            }
          } else {
            this.items = [];
          }
          this.isLoading = false;
        },
        error: (error: any) => {
          console.error('Error al cargar inventario:', error);
          this.isLoading = false;
          this.items = [];
        },
      });
  }

  /**
   * Carga más items al hacer scroll/infinite scroll
   */
  loadMoreItems(page: number = 0): void {
    if (this.isLoading) return;
    if (page < this.currentPage) return;

    const nextPage = this.currentPage + 1;
    if (nextPage < this.totalPages) {
      this.loadInventory(nextPage);
    }
  }

  // ==================== GENERACIÓN DE COLUMNAS ====================

  /**
   * Genera las columnas para mostrar el inventario
   */
  private generateInventoryColumns(): TableColumn[] {
    return [
      {
        key: 'product.name',
        label: this.i18nService.translate('inventory.name'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '250px',
        align: 'left',
        render: (value: string, row: InventoryEntry) => {
          const icon = row.product?.icon || this.getCategoryIcon(row.product?.category || '');
          return `<span class="material-icons text-color p-2">${icon}</span>
                  <span>${row.product?.name || value}</span>`;
        },
      },
      {
        key: 'product.category',
        label: this.i18nService.translate('inventory.category'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: string, row: InventoryEntry) => {
          return {
            text: this.getCategoryLabel(row.product?.category || ''),
            class: this.getCategoryBadgeClass(row.product?.category || ''),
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
        key: 'product.finalPrice',
        label: this.i18nService.translate('inventory.price'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: any, row: InventoryEntry) => {
          const price = row.product?.finalPrice || row.product?.price || 0;
          return `${price.toFixed(2)} €`;
        },
      },
      {
        key: 'product.rarity',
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
        key: 'product.usageType',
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
      {
        key: 'equipped',
        label: this.i18nService.translate('inventory.equipped'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: boolean) => {
          if (value) {
            return {
              text: this.i18nService.translate('inventory.equipped_yes'),
              class: 'badge-success',
            };
          }
          return {
            text: this.i18nService.translate('inventory.equipped_no'),
            class: 'badge-secondary',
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
        disabled: (row: InventoryEntry) => this.isLoading || row.isOnCooldown,
      },
      {
        id: 'equip',
        label: this.i18nService.translate('inventory.equip'),
        icon: 'settings',
        condition: (row: InventoryEntry) => row.product?.slot !== 'NONE' && !row.equipped,
        disabled: (row: InventoryEntry) => this.isLoading,
      },
      {
        id: 'unequip',
        label: this.i18nService.translate('inventory.unequip'),
        icon: 'settings_overscan',
        condition: (row: InventoryEntry) => row.equipped === true,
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

  // ==================== MÉTODOS DE EVENTOS BACKEND ====================

  /**
   * Maneja el ordenamiento desde la tabla
   */
  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.currentPage = 0;
    this.refreshData(0);
  }

  /**
   * Maneja los filtros desde la tabla
   */
  onBackendFilter(event: any): void {
    console.log('Filtros recibidos del table:', event);

    const processedFilters: any = {};

    // Mapeo de campos de filtro para inventario
    Object.keys(event).forEach((key) => {
      const values = event[key];
      if (values && values.length > 0) {
        const valuesArray = Array.isArray(values) ? values : [values];

        switch (key) {
          case 'product.name':
            processedFilters.search = valuesArray[0];
            break;
          case 'product.category':
            processedFilters.categories = valuesArray;
            break;
          case 'product.rarity':
            processedFilters.rarities = valuesArray;
            break;
          case 'product.usageType':
            processedFilters.usageTypes = valuesArray;
            break;
          case 'equipped':
            processedFilters.equipped = valuesArray[0] === 'true';
            break;
          default:
            processedFilters[key] = valuesArray;
        }
      }
    });

    console.log('Filtros procesados para backend:', processedFilters);

    this.backendFilters = processedFilters;
    this.currentPage = 0;
    this.refreshData(0);
  }

  /**
   * Maneja la búsqueda desde la tabla
   */
  onBackendSearch(event: string): void {
    this.searchKeyword = event;
    this.currentPage = 0;
    this.refreshData(0);
  }

  // ==================== MÉTODOS AUXILIARES ====================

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
      ENTRETENIMIENTO: this.i18nService.translate('inventory.category_entertainment'),
      TECNOLOGIA: this.i18nService.translate('inventory.category_technology'),
      SOCIAL: this.i18nService.translate('inventory.category_social'),
      EDUCACION: this.i18nService.translate('inventory.category_education'),
      SUSCRIPCION: this.i18nService.translate('inventory.category_subscription'),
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
      UNCOMMON: 'badge-info',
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
      UNCOMMON: this.i18nService.translate('inventory.uncommon'),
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

  // ==================== MÉTODOS DE EVENTOS UI ====================

  /**
   * Ver detalles del producto
   */
  viewDetails(item: InventoryEntry): void {
    this.selectedItem = item;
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
    this.refreshData();
  }

  /**
   * Evento cuando se usa un producto
   */
  onProductUsed(product: any): void {
    console.log('Producto usado:', product);

    this.snack.message = this.i18nService.translate('inventory.product_used', {
      name: product.name,
    });
    this.snack.title = this.i18nService.translate('inventory.use_success');
    this.showSaveNotification = true;

    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);

    this.refreshData();
  }

  /**
   * Evento cuando se vende un producto
   */
  onProductSold(product: any): void {
    console.log('Producto vendido:', product);

    this.snack.message = this.i18nService.translate('inventory.product_sold', {
      name: product.name,
    });
    this.snack.title = this.i18nService.translate('inventory.sell_success');
    this.showSaveNotification = true;

    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);

    this.refreshData();
  }

  /**
   * Evento cuando se elimina un producto
   */
  onProductDeleted(product: any): void {
    console.log('Producto eliminado:', product);

    this.snack.message = this.i18nService.translate('inventory.product_deleted', {
      name: product.name,
    });
    this.snack.title = this.i18nService.translate('inventory.delete_success');
    this.showSaveNotification = true;

    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);

    this.refreshData();
  }

  /**
   * Equipar producto
   */
  equipProduct(item: InventoryEntry): void {
    if (!item.id) return;

    this.isLoading = true;
    const url = `${INVENTORY_ENDPOINT}/equip/${item.id}/${this.characterId}`;

    this.baseService.postItem(url, {}).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.snack.message = this.i18nService.translate('inventory.product_equipped', {
          name: item.product.name,
        });
        this.snack.title = this.i18nService.translate('inventory.equip_success');
        this.showSaveNotification = true;
        this.refreshData();
        this.isLoading = false;

        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
      },
      error: (error) => {
        console.error('Error al equipar producto:', error);
        this.isLoading = false;
      },
    });
  }

  /**
   * Desequipar producto
   */
  unequipProduct(item: InventoryEntry): void {
    if (!item.id) return;

    this.isLoading = true;
    const url = `${INVENTORY_ENDPOINT}/unequip/${item.id}/${this.characterId}`;

    this.baseService.postItem(url, {}).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.snack.message = this.i18nService.translate('inventory.product_unequipped', {
          name: item.product.name,
        });
        this.snack.title = this.i18nService.translate('inventory.unequip_success');
        this.showSaveNotification = true;
        this.refreshData();
        this.isLoading = false;

        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
      },
      error: (error) => {
        console.error('Error al desequipar producto:', error);
        this.isLoading = false;
      },
    });
  }

  // ==================== EVENTOS DE TABLA ====================

  onRowClick(row: InventoryEntry): void {
    this.viewDetails(row);
  }

  onActionClick(event: { action: TableAction; row: InventoryEntry }): void {
    switch (event.action.id) {
      case 'use':
        // Emitir evento para que el padre maneje el uso
        break;
      case 'equip':
        this.equipProduct(event.row);
        break;
      case 'unequip':
        this.unequipProduct(event.row);
        break;
      case 'sell':
        // Emitir evento para venta
        break;
      case 'delete':
        // Emitir evento para eliminación
        break;
    }
  }

  onLoadMore(): void {
    console.log('Cargando más datos...');
  }

  onSelectionChange(selectedRows: InventoryEntry[]): void {
    console.log('Filas seleccionadas:', selectedRows.length);
  }

  onBulkAction(selectedIds: number[]): void {
    console.log('Acción masiva en:', selectedIds);
  }
}
