import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '../../../../core/pipes';
import { UserService } from '../../../../models/services/users/users.service';
import { TableComponent } from "../../../table/table.component";
import { I18nService } from '../../../../core/services/i18n.service';
import { ProductService } from '../../../../core/services/product.service';

interface Product {
  id: number;
  name: string;
  category: string;
  price: number;
  originalPrice?: number;
  discountPrice?: number;
  seller?: string;
  description: string;
  effects?: any;
  stock?: number;
  rating?: number;
  averageRating?: number;
  listedAt?: Date;
  status?: string;
  pa?: number;
  requiredLevel?: number;
  rarity?: string;
  slot?: string;
  isConsumable?: boolean;
  instantEffects?: any[];
  passiveEffects?: any[];
  img?: string;
  icon?: string;
}

@Component({
  selector: 'app-shopping-mall',
  standalone: true,
  imports: [CommonModule, TranslatePipe, FormsModule, TableComponent],
  templateUrl: './shopping-mall.component.html',
  styleUrl: './shopping-mall.component.scss'
})
export class ShoppingMallComponent implements OnInit {

  activeTab: string = 'buy';
  character: any;
  isLoading: boolean = false;

  // Columnas para productos (comprar)
  buyColumns: any[] = [];

  // Columnas para artículos en venta (vender)
  sellColumns: any[] = [];

  buyData: Product[] = [];
  sellData: Product[] = [];

  buyActions: any[] = [];
  sellActions: any[] = [];

  config: any = {};

  // Paginación comprar
  totalItems: number = 0;
  currentBuyPage: number = 0;
  pageSize: number = 10;
  totalPages: number = 0;

  // Paginación vender
  totalItemsSell: number = 0;
  currentPageSell: number = 0;
  pageSizeSell: number = 10;
  totalPagesSell: number = 0;

  // Variables para backend
  sortBy: string = 'name';
  sortDir: string = 'asc';
  searchKeyword: string = '';
  backendFilters: any = {};

  tabs = [
    { id: 'buy', label: 'shoppingMall.tabs.buy', icon: 'shopping_cart' },
    { id: 'sell', label: 'shoppingMall.tabs.sell', icon: 'sell' }
  ];

  // Opciones estáticas para filtros
  categoryOptions = [
    { value: 'TECHNOLOGY', label: 'Tecnología' },
    { value: 'TRANSPORT', label: 'Transporte' },
    { value: 'CLOTHING', label: 'Ropa' },
    { value: 'FOOD', label: 'Alimentación' },
    { value: 'HOME', label: 'Hogar' },
    { value: 'SPORTS', label: 'Deportes' },
    { value: 'HEALTH', label: 'Salud' },
    { value: 'EDUCATION', label: 'Educación' },
    { value: 'OTHER', label: 'Otros' }
  ];

  rarityOptions = [
    { value: 'COMMON', label: 'Común' },
    { value: 'UNCOMMON', label: 'Poco común' },
    { value: 'RARE', label: 'Raro' },
    { value: 'EPIC', label: 'Épico' },
    { value: 'LEGENDARY', label: 'Legendario' },
    { value: 'MYTHIC', label: 'Mítico' }
  ];

  levelOptions = [
    { value: '1-5', label: 'Nivel 1-5' },
    { value: '6-10', label: 'Nivel 6-10' },
    { value: '11-15', label: 'Nivel 11-15' },
    { value: '16-20', label: 'Nivel 16-20' },
    { value: '20+', label: 'Nivel 20+' }
  ];

  priceOptions = [
    { value: '0-100', label: '0€ - 100€' },
    { value: '100-500', label: '100€ - 500€' },
    { value: '500-1000', label: '500€ - 1000€' },
    { value: '1000-5000', label: '1000€ - 5000€' },
    { value: '5000+', label: '5000€ +' }
  ];

  constructor(
    private userService: UserService,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private i18nService: I18nService
  ) {
    this.config = {
      viewMode: 'cards',
      itemsPerPage: 10,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }

  ngOnInit(): void {
    this.character = this.userService.user?.persons;

    this.route.params.subscribe(params => {
      const tabParam = params['tab'];
      if (tabParam && (tabParam === 'buy' || tabParam === 'sell')) {
        this.activeTab = tabParam;
      } else {
        this.activeTab = 'buy';
      }
      this.loadDataByTab();
    });
  }

  loadDataByTab(): void {
    switch (this.activeTab) {
      case 'buy':
        this.setupBuyTable();
        break;
      case 'sell':
        this.setupSellTable();
        break;
    }
  }

  // ========== CONFIGURACIÓN TABLA COMPRAR ==========
  setupBuyTable(): void {
    this.buyColumns = [
      {
        key: 'name',
        label: this.i18nService.translate('shoppingMall.product'),
        type: 'text',
        sortable: true,
        width: '200px',
        align: 'left',

      },
      {
        key: 'category',
        label: this.i18nService.translate('shoppingMall.category'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: string) => {
          return {
            text: this.getCategoryLabel(value),
            class: this.getCategoryBadgeClass(value),
          };
        },
      },
      {
        key: 'price',
        label: this.i18nService.translate('shoppingMall.price'),
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
        render: (value:any) => this.formatCurrency(value),
      },
    ];

    this.buyActions = [
      {
        id: 'buy',
        label: this.i18nService.translate('shoppingMall.buy'),
        icon: 'shopping_cart',
        color: 'primary'
      }
    ];

    // Resetear página y cargar productos
    this.currentBuyPage = 0;
    this.refreshData(0);
  }

  // ========== CONFIGURACIÓN TABLA VENDER ==========
  setupSellTable(): void {
    this.sellColumns = [
      {
        key: 'name',
        label: this.i18nService.translate('shoppingMall.product'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
        render: (value: string, row: Product) => {
          const icon = row.icon || this.getProductIcon(row.category);
          return `<span class="material-icons text-color p-2">${icon}</span>
                  <span class="font-medium">${value}</span>`;
        },
      },
      {
        key: 'category',
        label: this.i18nService.translate('shoppingMall.category'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        filterOptions: this.categoryOptions,
        render: (value: string) => {
          return {
            text: this.getCategoryLabel(value),
            class: this.getCategoryBadgeClass(value),
          };
        },
      },
      {
        key: 'price',
        label: this.i18nService.translate('shoppingMall.price'),
        type: 'currency',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'right',
        filterOptions: this.priceOptions,
        render: (value: number) => {
          return `<span class="theme-status-good-text font-bold">${this.formatPrice(value)}</span>`;
        },
      },
      {
        key: 'listedAt',
        label: this.i18nService.translate('shoppingMall.listedAt'),
        type: 'date',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: Date) => {
          if (!value) return '-';
          return this.formatDate(value);
        },
      },
      {
        key: 'status',
        label: this.i18nService.translate('shoppingMall.status'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        filterOptions: [
          { value: 'ACTIVE', label: 'Activo' },
          { value: 'SOLD', label: 'Vendido' },
          { value: 'EXPIRED', label: 'Expirado' }
        ],
        render: (value: string) => {
          return {
            text: value === 'ACTIVE' ? this.i18nService.translate('shoppingMall.active') : value,
            class: value === 'ACTIVE' ? 'theme-status-good' : 'theme-status-bad',
          };
        },
      },
    ];

    this.sellActions = [
      {
        id: 'remove',
        label: this.i18nService.translate('shoppingMall.remove'),
        icon: 'delete',
        color: 'danger'
      }
    ];

    this.loadMyItemsForSale();
  }

  // ========== MÉTODO PRINCIPAL PARA CARGAR PRODUCTOS ==========
  loadProducts(page: number = 0, isLoadMore: boolean = false): void {
  if (!isLoadMore) {
    this.isLoading = true;
  }

  const characterId = this.character?.id;
  if (!characterId) {
    console.error('No character ID found');
    this.isLoading = false;
    return;
  }

  const filters: any = {
    search: this.searchKeyword || undefined,
    page: page,
    size: this.pageSize,
    sortBy: this.sortBy,
    sortDir: this.sortDir,
    excludedCategories: ["TRANSPORTE", "VIVIENDA"],
  };

  if (this.backendFilters) {
    if (this.backendFilters.category) {
      filters.category = this.backendFilters.category;
    }
    if (this.backendFilters.rarity) {
      filters.rarity = this.backendFilters.rarity;
    }
    if (this.backendFilters.minLevel) {
      filters.minLevel = this.backendFilters.minLevel;
    }
    if (this.backendFilters.maxLevel) {
      filters.maxLevel = this.backendFilters.maxLevel;
    }
    if (this.backendFilters.minPrice) {
      filters.minPrice = this.backendFilters.minPrice;
    }
    if (this.backendFilters.maxPrice) {
      filters.maxPrice = this.backendFilters.maxPrice;
    }
  }

  this.productService.searchProducts(characterId, filters).subscribe({
    next: (response: any) => {
      const products = response.products || [];

      if (page === 0 || !isLoadMore) {
        // ✅ IMPORTANTE: Crear un NUEVO ARRAY para forzar detección de cambios
        this.buyData = [...products];
      } else {
        // ✅ También crear nuevo array en el merge
        this.buyData = [...this.buyData, ...products];
      }

      this.totalItems = response.totalItems || 0;
      this.totalPages = response.totalPages || 0;
      this.currentBuyPage = page;
      this.isLoading = false;
    },
    error: (error: any) => {
      console.error('Error loading products:', error);
      this.isLoading = false;
    }
  });
}

  // ========== MÉTODO PARA REFRESCAR DATOS ==========
  refreshData(page: number = 0): void {
    this.loadProducts(page, false);
  }

  // ========== MÉTODO PARA CARGAR MÁS DATOS (SCROLL INFINITO) ==========
  onLoadMore(): void {
    const nextPage = this.currentBuyPage + 1;
    if (nextPage < this.totalPages) {
      this.loadProducts(nextPage, true);
    }
  }

  // ========== MÉTODO PUENTE PARA EL EVENTO onPlusData DEL TABLE ==========
  onPlusData(event: any): void {
    this.onLoadMore();
  }

  // ========== MÉTODOS DE EVENTOS BACKEND ==========

  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.currentBuyPage = 0;
    this.refreshData(0);
  }

  onBackendFilter(event: any): void {
    console.log('Filtros recibidos del table:', event);

    const processedFilters: any = {};

    // 🔥 Mapeo para PRODUCTOS
    Object.keys(event).forEach((key) => {
      const values = event[key];
      if (values && values.length > 0) {
        const valuesArray = Array.isArray(values) ? values : [values];

        switch (key) {
          case 'category':
            processedFilters.category = valuesArray[0];
            break;
          case 'rarity':
            processedFilters.rarity = valuesArray[0];
            break;
          case 'requiredLevel':
            const levelValue = valuesArray[0];
            const levelMatch = levelValue.match(/(\d+)-(\d+)/);
            if (levelMatch) {
              processedFilters.minLevel = parseInt(levelMatch[1], 10);
              processedFilters.maxLevel = parseInt(levelMatch[2], 10);
            } else if (levelValue.includes('+')) {
              processedFilters.minLevel = parseInt(levelValue.replace('+', ''), 10);
            }
            break;
          case 'price':
            const priceValue = valuesArray[0];
            const priceMatch = priceValue.match(/(\d+)-(\d+)/);
            if (priceMatch) {
              processedFilters.minPrice = parseInt(priceMatch[1], 10);
              processedFilters.maxPrice = parseInt(priceMatch[2], 10);
            } else if (priceValue.includes('+')) {
              processedFilters.minPrice = parseInt(priceValue.replace('+', ''), 10);
            }
            break;
          default:
            processedFilters[key] = valuesArray[0];
        }
      }
    });

    console.log('Filtros procesados para backend (productos):', processedFilters);

    this.backendFilters = processedFilters;
    this.currentBuyPage = 0;
  this.refreshData(0);
  }

  onBackendSearch(event: string): void {
    this.searchKeyword = event;
    this.currentBuyPage = 0;
    this.refreshData(0);
  }

  // ========== MÉTODOS DE EVENTOS UI ==========

  setActiveTab(tabId: string): void {
    if (tabId === this.activeTab) return;

    this.activeTab = tabId;
    this.router.navigate(['/shopping-mall', tabId], {
      queryParamsHandling: 'preserve'
    });

    this.resetPagination();
    this.loadDataByTab();
  }

  resetPagination(): void {
    this.currentBuyPage = 0;
    this.currentPageSell = 0;
    this.backendFilters = {};
    this.searchKeyword = '';
    this.sortBy = 'name';
    this.sortDir = 'asc';
    this.buyData = [];
    this.sellData = [];
  }

  onActionClick(event: any): void {
    const { action, row } = event;

    if (action.id === 'buy') {
      this.buyProduct(row);
    } else if (action.id === 'remove') {
      this.removeItemForSale(row);
    }
  }

  buyProduct(product: Product): void {
    const balance = this.character?.accounts?.[0]?.balance || 0;
    const finalPrice = product.discountPrice || product.price;

    if (balance >= finalPrice) {
      this.productService.buyProduct(this.character.id, product.id).subscribe({
        next: () => {
          console.log('Compra realizada con éxito:', product.name);
          this.userService.reloadData();
          // Recargar datos desde cero
          this.currentBuyPage = 0;
          this.refreshData(0);
        },
        error: (error: any) => {
          console.error('Error al comprar:', error);
        }
      });
    } else {
      console.log('Saldo insuficiente');
    }
  }

  removeItemForSale(item: Product): void {
    this.sellData = this.sellData.filter(i => i.id !== item.id);
    this.totalItemsSell = this.sellData.length;
    console.log('Artículo eliminado:', item.name);
  }

  onRowClick(row: Product): void {
    this.router.navigate(['/shopping-mall/product', row.id]);
  }

  onSelectionChange(selectedRows: any[]): void {
    console.log('Selección cambiada:', selectedRows);
  }

  onBulkAction(action: any): void {
    console.log('Acción masiva:', action);
  }

  // ========== MÉTODOS PARA TABLA VENDER ==========
  loadMyItemsForSale(page: number = 0): void {
    this.isLoading = true;
    this.currentPageSell = page;

    // Datos mock para pruebas - Reemplazar con llamada real al backend
    setTimeout(() => {
      const mockItems = [
        {
          id: 1,
          name: 'Libro de Programación',
          category: 'OTHER',
          price: 15,
          seller: this.character?.name || 'Yo',
          description: 'Libro usado en buen estado',
          listedAt: new Date(),
          status: 'ACTIVE'
        },
        {
          id: 2,
          name: 'Auriculares Bluetooth',
          category: 'TECHNOLOGY',
          price: 35,
          seller: this.character?.name || 'Yo',
          description: 'Como nuevos, poco uso',
          listedAt: new Date(),
          status: 'ACTIVE'
        }
      ];

      if (page === 0) {
        this.sellData = mockItems;
      } else {
        this.sellData = [...this.sellData, ...mockItems];
      }

      this.totalItemsSell = mockItems.length;
      this.totalPagesSell = 1;
      this.isLoading = false;
    }, 300);
  }

  onLoadMoreSell(): void {
    if (this.currentPageSell + 1 < this.totalPagesSell) {
      this.loadMyItemsForSale(this.currentPageSell + 1);
    }
  }

  // ========== MÉTODOS AUXILIARES PARA RENDER ==========

  getProductIcon(category: string): string {
    const icons: Record<string, string> = {
      TECHNOLOGY: 'computer',
      TRANSPORT: 'directions_car',
      CLOTHING: 'checkroom',
      FOOD: 'restaurant',
      HOME: 'home',
      SPORTS: 'sports_soccer',
      HEALTH: 'health_and_safety',
      EDUCATION: 'school',
      OTHER: 'category'
    };
    return icons[category] || 'inventory_2';
  }

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      TECHNOLOGY: this.i18nService.translate('shoppingMall.categories.technology'),
      TRANSPORT: this.i18nService.translate('shoppingMall.categories.transport'),
      CLOTHING: this.i18nService.translate('shoppingMall.categories.clothing'),
      FOOD: this.i18nService.translate('shoppingMall.categories.food'),
      HOME: this.i18nService.translate('shoppingMall.categories.home'),
      SPORTS: this.i18nService.translate('shoppingMall.categories.sports'),
      HEALTH: this.i18nService.translate('shoppingMall.categories.health'),
      EDUCATION: this.i18nService.translate('shoppingMall.categories.education'),
      OTHER: this.i18nService.translate('shoppingMall.categories.other')
    };
    return labels[category] || category;
  }

  getCategoryBadgeClass(category: string): string {
    const classes: Record<string, string> = {
      TECHNOLOGY: 'theme-status-info',
      TRANSPORT: 'theme-status-info',
      CLOTHING: 'theme-status-excellent',
      FOOD: 'theme-status-good',
      HOME: 'theme-status-warning',
      SPORTS: 'theme-status-bad',
      HEALTH: 'theme-status-good',
      EDUCATION: 'theme-status-excellent',
      OTHER: 'theme-status-muted'
    };
    return classes[category] || 'theme-status-info';
  }

  getRarityIcon(rarity?: string): string {
    const icons: Record<string, string> = {
      COMMON: 'circle',
      UNCOMMON: 'star',
      RARE: 'stars',
      EPIC: 'auto_awesome',
      LEGENDARY: 'stars',
      MYTHIC: 'all_inclusive'
    };
    return icons[rarity || 'COMMON'] || 'circle';
  }

  getRarityColor(rarity?: string): string {
    const colors: Record<string, string> = {
      COMMON: '#9e9e9e',
      UNCOMMON: '#4caf50',
      RARE: '#2196f3',
      EPIC: '#9c27b0',
      LEGENDARY: '#ff9800',
      MYTHIC: '#f44336'
    };
    return colors[rarity || 'COMMON'] || '#9e9e9e';
  }

  getRarityLabel(rarity?: string): string {
    const labels: Record<string, string> = {
      COMMON: this.i18nService.translate('shoppingMall.rarities.common'),
      UNCOMMON: this.i18nService.translate('shoppingMall.rarities.uncommon'),
      RARE: this.i18nService.translate('shoppingMall.rarities.rare'),
      EPIC: this.i18nService.translate('shoppingMall.rarities.epic'),
      LEGENDARY: this.i18nService.translate('shoppingMall.rarities.legendary'),
      MYTHIC: this.i18nService.translate('shoppingMall.rarities.mythic')
    };
    return labels[rarity || 'COMMON'] || rarity || '';
  }

  getRarityBadgeClass(rarity?: string): string {
    const classes: Record<string, string> = {
      COMMON: 'theme-status-muted',
      UNCOMMON: 'theme-status-good',
      RARE: 'theme-status-info',
      EPIC: 'theme-status-excellent',
      LEGENDARY: 'theme-status-warning',
      MYTHIC: 'theme-status-bad'
    };
    return classes[rarity || 'COMMON'] || 'theme-status-info';
  }

  // ========== MÉTODOS DE UTILIDAD ==========

  formatPrice(price: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0
    }).format(price);
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  getBalance(): number {
    return this.character?.accounts?.[0]?.balance || 0;
  }

  formatCurrency(amount: number): string {
    if (amount === null || amount === undefined) return '0€';
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
}
