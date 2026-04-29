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
  totalItems: number = 0;
  currentPage: number = 0;
  pageSize: number = 10;
  totalPages: number = 0;
pageSelect: number = 1;
  // Filtros de búsqueda
  searchFilters = {
    search: '',
    category: null as string | null,
    rarity: null as string | null,
    slot: null as string | null,
    minLevel: null as number | null,
    maxLevel: null as number | null,
    minPrice: null as number | null,
    maxPrice: null as number | null,
    isConsumable: null as boolean | null,
    isEventItem: null as boolean | null,
    season: null as string | null,
    page: 0,
    size: 20,
    sortBy: 'name',
    sortDir: 'asc'
  };

  tabs = [
    { id: 'buy', label: 'shoppingMall.tabs.buy', icon: 'shopping_cart' },
    { id: 'sell', label: 'shoppingMall.tabs.sell', icon: 'sell' }
  ];

  // Opciones para filtros
  categories = [
    { value: 'TECHNOLOGY', label: 'shoppingMall.categories.technology' },
    { value: 'CLOTHING', label: 'shoppingMall.categories.clothing' },
    { value: 'FOOD', label: 'shoppingMall.categories.food' },
    { value: 'HOME', label: 'shoppingMall.categories.home' },
    { value: 'SPORTS', label: 'shoppingMall.categories.sports' },
    { value: 'OTHER', label: 'shoppingMall.categories.other' }
  ];

  rarities = [
    { value: 'COMMON', label: 'shoppingMall.rarities.common' },
    { value: 'RARE', label: 'shoppingMall.rarities.rare' },
    { value: 'EPIC', label: 'shoppingMall.rarities.epic' },
    { value: 'LEGENDARY', label: 'shoppingMall.rarities.legendary' },
    { value: 'MYTHIC', label: 'shoppingMall.rarities.mythic' }
  ];

  slots = [
    { value: 'VEHICLE', label: 'shoppingMall.slots.vehicle' },
    { value: 'TOOL', label: 'shoppingMall.slots.tool' },
    { value: 'HEAD', label: 'shoppingMall.slots.head' },
    { value: 'BODY', label: 'shoppingMall.slots.body' },
    { value: 'ACCESSORY', label: 'shoppingMall.slots.accessory' },
    { value: 'NONE', label: 'shoppingMall.slots.none' }
  ];

  constructor(
    private userService: UserService,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private i18nService: I18nService
  ) {}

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
        render: (value: string, row: Product) => {
          const icon = this.getProductIcon(row.category);
          const rarityIcon = this.getRarityIcon(row.rarity);
          return `<span class="material-icons text-color p-2">${icon}</span>
                  <span class="font-medium">${value}</span>
                  <span class="material-icons text-sm ml-1" style="color: ${this.getRarityColor(row.rarity)}">${rarityIcon}</span>`;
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
        width: '100px',
        align: 'center',
        render: (value: number) => {
          return `${this.formatPrice(value)}`;
        },
      }
    ];

    this.buyActions = [
      {
        id: 'buy',
        label: this.i18nService.translate('shoppingMall.buy'),
        icon: 'shopping_cart',
        color: 'primary'
      }
    ];

    this.config = {
      viewMode: 'cards',
      itemsPerPage: this.pageSize,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };

    this.loadProducts();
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
          const icon = this.getProductIcon(row.category);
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
          return `${this.formatDate(value)}`;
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

  // ========== LLAMADA AL BACKEND ==========
  loadProducts(): void {
    this.isLoading = true;

    const characterId = this.character?.id;
    if (!characterId) {
      console.error('No character ID found');
      this.isLoading = false;
      return;
    }

    // Construir filtros para la API
    const filters: any = {
      search: this.searchFilters.search || undefined,
      category: this.searchFilters.category || undefined,
      rarity: this.searchFilters.rarity || undefined,
      slot: this.searchFilters.slot || undefined,
      minLevel: this.searchFilters.minLevel || undefined,
      maxLevel: this.searchFilters.maxLevel || undefined,
      minPrice: this.searchFilters.minPrice || undefined,
      maxPrice: this.searchFilters.maxPrice || undefined,
      isConsumable: this.searchFilters.isConsumable !== null ? this.searchFilters.isConsumable : undefined,
      isEventItem: this.searchFilters.isEventItem !== null ? this.searchFilters.isEventItem : undefined,
      season: this.searchFilters.season || undefined,
      page: this.currentPage,
      size: this.pageSize,
      sortBy: this.searchFilters.sortBy,
      sortDir: this.searchFilters.sortDir
    };

    // Eliminar campos undefined
    Object.keys(filters).forEach(key => filters[key] === undefined && delete filters[key]);

    this.productService.searchProducts(characterId, filters).subscribe({
      next: (response: any) => {
        console.log('Productos cargados:', response);
        this.buyData = this.buyData ? [...this.buyData, ...response.products] : response.products || [];
        this.totalItems = response.totalItems || 0;
        this.currentPage = response.currentPage || 0;
        this.totalPages = response.totalPages || 0;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading products:', error);
        this.isLoading = false;
      }
    });
  }

  loadMyItemsForSale(): void {
    this.isLoading = true;

    // Aquí cargarías los artículos que el personaje tiene en venta
    // Por ahora datos de ejemplo
    setTimeout(() => {
      this.sellData = [
        {
          id: 1,
          name: 'Libro de Programación',
          category: 'other',
          price: 15,
          seller: this.character?.persons?.name || 'Yo',
          description: 'Libro usado en buen estado',
          effects: {},
          listedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE'
        },
        {
          id: 2,
          name: 'Auriculares Bluetooth',
          category: 'technology',
          price: 35,
          seller: this.character?.persons?.name || 'Yo',
          description: 'Como nuevos, poco uso',
          effects: {},
          listedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          status: 'ACTIVE'
        }
      ];
      this.totalItems = this.sellData.length;
      this.isLoading = false;
    }, 300);
  }

  // ========== FILTRADO Y ORDENACIÓN ==========
  searchProducts(): void {
    this.currentPage = 0;
    this.loadProducts();
  }

  resetFilters(): void {
    this.searchFilters = {
      search: '',
      category: null,
      rarity: null,
      slot: null,
      minLevel: null,
      maxLevel: null,
      minPrice: null,
      maxPrice: null,
      isConsumable: null,
      isEventItem: null,
      season: null,
      page: 0,
      size: 20,
      sortBy: 'name',
      sortDir: 'asc'
    };
    this.currentPage = 0;
    this.loadProducts();
  }

  onSortChange(sortBy: string, sortDir: string): void {
    this.searchFilters.sortBy = sortBy;
    this.searchFilters.sortDir = sortDir;
    this.loadProducts();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.searchFilters.page = page;
    this.loadProducts();
  }

  // ========== MÉTODOS AUXILIARES PARA RENDER ==========
  getProductIcon(category: string): string {
    const icons: Record<string, string> = {
      TECHNOLOGY: 'computer',
      CLOTHING: 'checkroom',
      FOOD: 'restaurant',
      HOME: 'home',
      SPORTS: 'sports_soccer',
      OTHER: 'category'
    };
    return icons[category] || 'inventory_2';
  }

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      TECHNOLOGY: this.i18nService.translate('shoppingMall.categories.technology'),
      CLOTHING: this.i18nService.translate('shoppingMall.categories.clothing'),
      FOOD: this.i18nService.translate('shoppingMall.categories.food'),
      HOME: this.i18nService.translate('shoppingMall.categories.home'),
      SPORTS: this.i18nService.translate('shoppingMall.categories.sports'),
      OTHER: this.i18nService.translate('shoppingMall.categories.other')
    };
    return labels[category] || category;
  }

  getCategoryBadgeClass(category: string): string {
    const classes: Record<string, string> = {
      TECHNOLOGY: 'theme-status-info',
      CLOTHING: 'theme-status-excellent',
      FOOD: 'theme-status-good',
      HOME: 'theme-status-warning',
      SPORTS: 'theme-status-bad',
      OTHER: 'theme-status-muted'
    };
    return classes[category] || 'theme-status-info';
  }

  getRarityIcon(rarity?: string): string {
    const icons: Record<string, string> = {
      COMMON: 'circle',
      RARE: 'star',
      EPIC: 'stars',
      LEGENDARY: 'auto_awesome',
      MYTHIC: 'all_inclusive'
    };
    return icons[rarity || 'COMMON'] || 'circle';
  }

  getRarityColor(rarity?: string): string {
    const colors: Record<string, string> = {
      COMMON: '#9e9e9e',
      RARE: '#4caf50',
      EPIC: '#2196f3',
      LEGENDARY: '#ff9800',
      MYTHIC: '#9c27b0'
    };
    return colors[rarity || 'COMMON'] || '#9e9e9e';
  }

  getEffectsHtml(product: Product): string {
    const effects = product.instantEffects || product.passiveEffects || [];
    if (!effects.length) return '-';

    const parts: string[] = [];

    effects.forEach((effect: any) => {
      let text = '';
      let color = 'theme-status-good-text';

      if (effect.stat === 'HEALTH') {
        text = `${effect.value > 0 ? '+' : ''}${effect.value} ❤️`;
        color = effect.value > 0 ? 'theme-status-good-text' : 'theme-status-bad-text';
      } else if (effect.stat === 'ENERGY') {
        text = `${effect.value > 0 ? '+' : ''}${effect.value} ⚡`;
        color = effect.value > 0 ? 'theme-status-good-text' : 'theme-status-warning-text';
      } else if (effect.stat === 'HAPPINESS') {
        text = `${effect.value > 0 ? '+' : ''}${effect.value} 😊`;
      } else if (effect.stat === 'STRESS') {
        text = `${effect.value} 🧠`;
        color = effect.value < 0 ? 'theme-status-good-text' : 'theme-status-bad-text';
      } else {
        text = `${effect.stat}: ${effect.value}`;
      }

      parts.push(`<span class="${color}">${text}</span>`);
    });

    return `<div class="flex gap-1 justify-center flex-wrap">${parts.join(' ')}</div>`;
  }

  // ========== ACCIONES DE LA TABLA ==========
  setActiveTab(tabId: string): void {
    if (tabId === this.activeTab) return;

    this.activeTab = tabId;
    this.router.navigate(['/shopping-mall', tabId], {
      queryParamsHandling: 'preserve'
    });
    this.loadDataByTab();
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
      this.character.accounts[0].balance -= finalPrice;

      // Llamar al servicio de compra
      this.productService.buyProduct(this.character.id, product.id).subscribe({
        next: (response: any) => {
          console.log('Compra realizada con éxito:', product.name);
          // this.userService.updatePerson(this.character);
          this.loadProducts(); // Recargar productos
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
    this.totalItems = this.sellData.length;
    console.log('Artículo eliminado:', item.name);
  }

  onRowClick(row: any): void {
    // Navegar a detalle del producto
    this.router.navigate(['/shopping-mall/product', row.id]);
  }

  onLoadMore(): void {
    if (this.currentPage + 1 < this.totalPages) {
      this.currentPage++;
      this.loadProducts();
    }
  }

  onSelectionChange(selectedRows: any[]): void {
    console.log('Selección cambiada:', selectedRows);
  }

  onBulkAction(action: any): void {
    console.log('Acción masiva:', action);
  }

  loadCoursesJobs(event: any): void {
    console.log('Cargar más datos:', event);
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
}
