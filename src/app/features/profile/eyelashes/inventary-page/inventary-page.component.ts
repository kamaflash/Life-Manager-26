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
      <div *ngIf="items && items.length > 0 && !showDetails" class="space-y-2 overflow-y-auto pr-1">
        <app-table
          [columns]="columns"
          [data]="items"
          [actions]="actions"
          [config]="config"
          [totalItems]="totalItems"
          [pageSelect]="pageSelect"
          (rowClick)="onRowClick($event)"
          (selectionChange)="onSelectionChange($event)"
          (onBulkAction)="onBulkAction($event)"
          (onPlusData)="loadMoreItems($event)"
          (sortChange)="onBackendSort($event)"
          (filterChange)="onBackendFilter($event)"
          (searchChange)="onBackendSearch($event)"
        ></app-table>
      </div>

      <!-- Product detail modal -->
      <app-info-product
        *ngIf="showDetails"
        [product]="selectedProduct"
        [isOwned]="true"
        [inventoryItemId]="selectedItem?.id!"
        [quantity]="selectedItem?.quantity || 1"
        (closed)="onModalClosed()"
        (sellProduct)="onProductSold($event)"
        (deleteProduct)="onProductDeleted($event)"
      ></app-info-product>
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
  @Input() excludedCategories: string[] = ["TRANSPORTE","VIVIENDA"];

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
      viewMode: 'cards',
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
    // this.actions = this.generateTableActions();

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

  refreshData(page: number = 0): void {
    this.loadInventory(page);
  }

  loadInventory(page: number = 0): void {
  if (!this.characterId) return;

  this.isLoading = true;
  this.currentPage = page;
  this.pageSelect = page;

  // 🔥 Filtros básicos - SIN rareza
  const filters: any = {
    page: page,
    size: this.pageSize,
    sortBy: this.sortBy,
    sortDir: this.sortDir,
    excludedCategories: this.excludedCategories,
  };

  // Búsqueda por texto
  if (this.searchKeyword) {
    filters.search = this.searchKeyword;
  }

  // 🔥 Solo filtros que realmente usas (sin rarity)
  if (this.backendFilters) {
    // Categorías
    if (this.backendFilters.categories && this.backendFilters.categories.length > 0) {
      filters.categories = this.backendFilters.categories;
    }
  }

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

  loadMoreItems(page: number = 0): void {
    if (this.isLoading) return;
    const nextPage = this.currentPage + 1;
    if (nextPage < this.totalPages) {
      this.loadInventory(nextPage);
    }
  }

  // ==================== GENERACIÓN DE COLUMNAS ====================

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
          return `<span class="material-icons theme-icon p-2">${icon}</span>
                  <span class="theme-text">${row.product?.name || value}</span>`;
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
        width: '80px',
        align: 'center',
        render: (value: number) => `x${value}`,
      },
      {
        key: 'product.finalPrice',
        label: this.i18nService.translate('inventory.price'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: any, row: InventoryEntry) => {
          const price = row.product?.finalPrice || row.product?.price || 0;
          return `${price.toFixed(2)} €`;
        },
      },
    ];
  }

  // private generateTableActions(): TableAction[] {
  //   return [
  //     {
  //       id: 'use',
  //       label: this.i18nService.translate('inventory.use'),
  //       icon: 'play_arrow',
  //       color: 'primary',
  //       condition: (row: InventoryEntry) => row.product?.active === true && row.product?.usageType === 'CONSUMABLE',
  //       disabled: (row: InventoryEntry) => this.isLoading || row.isOnCooldown,
  //     },
  //     {
  //       id: 'equip',
  //       label: this.i18nService.translate('inventory.equip'),
  //       icon: 'settings',
  //       color: 'success',
  //       condition: (row: InventoryEntry) => row.product?.slot !== 'NONE' && !row.equipped,
  //       disabled: (row: InventoryEntry) => this.isLoading,
  //     },
  //     {
  //       id: 'unequip',
  //       label: this.i18nService.translate('inventory.unequip'),
  //       icon: 'settings_overscan',
  //       color: 'warning',
  //       condition: (row: InventoryEntry) => row.equipped === true,
  //       disabled: (row: InventoryEntry) => this.isLoading,
  //     },
  //     {
  //       id: 'sell',
  //       label: this.i18nService.translate('inventory.sell'),
  //       icon: 'sell',
  //       color: 'info',
  //       condition: (row: InventoryEntry) => row.product?.sellable === true,
  //       disabled: (row: InventoryEntry) => this.isLoading,
  //     },
  //     {
  //       id: 'delete',
  //       label: this.i18nService.translate('inventory.delete'),
  //       icon: 'delete',
  //       color: 'danger',
  //       disabled: (row: InventoryEntry) => this.isLoading,
  //     },
  //   ];
  // }

  // ==================== MÉTODOS DE EVENTOS BACKEND ====================

  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.currentPage = 0;
    this.refreshData(0);
  }

  onBackendFilter(event: any): void {

  const processedFilters: any = {};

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
        // 🔥 ELIMINADO: case 'product.rarity' - No lo proceses
        case 'product.usageType':
          processedFilters.usageTypes = valuesArray;
          break;
        case 'equipped':
          processedFilters.equipped = valuesArray[0] === 'true';
          break;
        default:
          // No hacer nada con otros campos
          break;
      }
    }
  });


  this.backendFilters = processedFilters;
  this.currentPage = 0;
  this.refreshData(0);
}

  onBackendSearch(event: string): void {
    this.searchKeyword = event;
    this.currentPage = 0;
    this.refreshData(0);
  }

  // ==================== MÉTODOS AUXILIARES ====================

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
      DEPORTE: 'fitness_center',
      MODA: 'checkroom',
      HEALTH: 'spa',
      VIAJES: 'flight',
      HOBBY: 'palette',
      MASCOTAS: 'pets',
      GASTRONOMIA: 'restaurant_menu',
    };
    return icons[category] || 'shopping_bag';
  }

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      ALIMENTACION: 'Alimentación',
      VIVIENDA: 'Vivienda',
      TRANSPORTE: 'Transporte',
      SALUD: 'Salud',
      ENTRETENIMIENTO: 'Entretenimiento',
      TECNOLOGIA: 'Tecnología',
      SOCIAL: 'Social',
      EDUCACION: 'Educación',
      DEPORTE: 'Deporte',
      MODA: 'Moda',
      HEALTH: 'Bienestar',
      VIAJES: 'Viajes',
      HOBBY: 'Hobby',
      MASCOTAS: 'Mascotas',
      GASTRONOMIA: 'Gastronomía',
    };
    return labels[category] || category;
  }

  private getCategoryBadgeClass(category: string): string {
    return 'theme-tag-info';
  }

  private getRarityBadgeClass(rarity: string): string {
    const classes: Record<string, string> = {
      COMMON: 'theme-status-muted',
      UNCOMMON: 'theme-status-good',
      RARE: 'theme-status-info',
      EPIC: 'theme-status-excellent',
      LEGENDARY: 'theme-status-warning',
      MYTHIC: 'theme-status-bad',
    };
    return classes[rarity] || 'theme-status-muted';
  }

  private getUsageTypeBadgeClass(usageType: string): string {
    const classes: Record<string, string> = {
      CONSUMABLE: 'theme-status-warning',
      REUSABLE: 'theme-status-info',
      SUBSCRIPTION: 'theme-status-good',
    };
    return classes[usageType] || 'theme-status-muted';
  }

  getRarityLabel(rarity: string): string {
    const labels: Record<string, string> = {
      COMMON: 'Común',
      UNCOMMON: 'Poco común',
      RARE: 'Raro',
      EPIC: 'Épico',
      LEGENDARY: 'Legendario',
      MYTHIC: 'Mítico',
    };
    return labels[rarity] || rarity;
  }

  getUsageTypeLabel(usageType: string): string {
    const labels: Record<string, string> = {
      CONSUMABLE: 'Consumible',
      REUSABLE: 'Reutilizable',
      SUBSCRIPTION: 'Suscripción',
    };
    return labels[usageType] || usageType;
  }

  // ==================== MÉTODOS DE EVENTOS UI ====================

  viewDetails(item: InventoryEntry): void {
    this.selectedItem = item;
    this.selectedProduct = item.product;
    this.showDetails = true;
  }

  onModalClosed(): void {
    this.showDetails = false;
    this.selectedItem = null;
    this.selectedProduct = null;
    this.refreshData();
  }

  // onProductUsed(product: any): void {
  //   this.snack.message = `${product.name} usado correctamente`;
  //   this.snack.title = 'Uso exitoso';
  //   this.showSaveNotification = true;
  //   setTimeout(() => {
  //     this.showSaveNotification = false;
  //   }, 3000);
  //   this.refreshData();
  // }

  onProductSold(product: any): void {
    this.snack.message = `${product.name} vendido correctamente`;
    this.snack.title = 'Venta exitosa';
    this.showSaveNotification = true;
    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);
    this.refreshData();
  }

  onProductDeleted(product: any): void {
    this.snack.message = `${product.name} eliminado correctamente`;
    this.snack.title = 'Eliminación exitosa';
    this.showSaveNotification = true;
    setTimeout(() => {
      this.showSaveNotification = false;
    }, 3000);
    this.refreshData();
  }

  equipProduct(item: InventoryEntry): void {
    if (!item.id) return;

    this.isLoading = true;
    const url = `${INVENTORY_ENDPOINT}/equip/${item.id}/${this.characterId}`;

    this.baseService.postItem(url, {}).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.snack.message = `${item.product.name} equipado correctamente`;
        this.snack.title = 'Equipado';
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

  unequipProduct(item: InventoryEntry): void {
    if (!item.id) return;

    this.isLoading = true;
    const url = `${INVENTORY_ENDPOINT}/unequip/${item.id}/${this.characterId}`;

    this.baseService.postItem(url, {}).pipe(takeUntil(this.destroy$)).subscribe({
      next: () => {
        this.snack.message = `${item.product.name} desequipado correctamente`;
        this.snack.title = 'Desequipado';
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


  onSelectionChange(selectedRows: InventoryEntry[]): void {
  }

  onBulkAction(selectedIds: number[]): void {
  }
}
