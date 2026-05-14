import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '../../../../core/pipes';
import { UserService } from '../../../../models/services/users/users.service';
import { TableComponent } from '../../../table/table.component';
import { I18nService } from '../../../../core/services/i18n.service';
import { ProductService } from '../../../../core/services/product.service';
import { CartComponent } from './components/cart/cart.component';
import { InfoProductComponent } from '../../components/info-product/info-product.component';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { RelocationProgressComponent } from '../../../relocation-progress/relocation-progress.component';
import { SnackbarComponent } from '../../../snackbar/snackbar.component';

const endpoint = environment.baseUrlSpring + 'systems';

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
  imports: [
    CommonModule,
    TranslatePipe,
    FormsModule,
    TableComponent,
    CartComponent,
    InfoProductComponent,
    RelocationProgressComponent,
    SnackbarComponent,
  ],
  templateUrl: './shopping-mall.component.html',
  styleUrl: './shopping-mall.component.scss',
})
export class ShoppingMallComponent implements OnInit {
  @ViewChild(CartComponent) cartComponent!: CartComponent;

  activeTab: string = 'buy';
  character: any;
  isLoading: boolean = false;

  buyColumns: any[] = [];
  sellColumns: any[] = [];
  buyData: Product[] = [];
  sellData: Product[] = [];
  buyActions: any[] = [];
  sellActions: any[] = [];

  config: any = {};

  totalItems: number = 0;
  currentBuyPage: number = 0;
  pageSize: number = 9;
  totalPages: number = 0;

  totalItemsSell: number = 0;
  currentPageSell: number = 0;
  pageSizeSell: number = 10;
  totalPagesSell: number = 0;

  sortBy: string = 'name';
  sortDir: string = 'asc';
  searchKeyword: string = '';
  backendFilters: any = {};

  // Variables del carrito
  isCartOpen = false;
  showCartNotification = false;
  cartNotificationMessage = '';
  cartItemCount = 0;
  selectedProduct: any = null;
  showProductModal = false;
  private destroy$ = new Subject<void>();

  destino: string = 'Centro Comercial';
  origen: string = 'Centro Comercial';
  isUpdating: boolean = false; // 🔥 Bandera para evitar bucle

  tabs = [
    { id: 'buy', label: 'shoppingMall.tabs.buy', icon: 'shopping_cart' },
    { id: 'sell', label: 'shoppingMall.tabs.sell', icon: 'sell' },
  ];

  categoryOptions = [
    { value: 'TECNOLOGIA', label: 'Tecnología' },
    { value: 'SALUD', label: 'Salud' },
    { value: 'DEPORTE', label: 'Deportes' },
    { value: 'MODA', label: 'Moda' },
    { value: 'EDUCACION', label: 'Educación' },
    { value: 'GASTRONOMIA', label: 'Gastronomía' },
    { value: 'ENTRETENIMIENTO', label: 'Entretenimiento' },
    { value: 'SOCIAL', label: 'Social' },
  ];
  loadSendLocation: boolean = false;

  showSaveNotification = false;
  showNotificationMessage = '';
  showNotificationTitle = '';
  showNotificationType: 'success' | 'error' | 'warning' | 'info' = 'success';

  constructor(
    private userService: UserService,
    private productService: ProductService,
    private route: ActivatedRoute,
    private router: Router,
    private i18nService: I18nService,
    private baseService: BaseService,
  ) {
    this.config = {
      viewMode: 'cards',
      itemsPerPage: 9,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }

  ngOnInit(): void {
    this.character = this.userService.user?.persons;
    if (this.userService.system) {
      this.origen = this.userService.system?.origen || 'Academia';
    }
    this.route.params.subscribe((params) => {
      const tabParam = params['tab'];
      if (tabParam && (tabParam === 'buy' || tabParam === 'sell')) {
        this.activeTab = tabParam;
      } else {
        this.activeTab = 'buy';
      }
      this.loadDataByTab();
    });

    // 🔥 CORREGIDO: Solo actualizar si NO estamos ya actualizando
    this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((system) => {
        // No hacer nada si ya estamos actualizando
        if (this.isUpdating) {
          return;
        }

        // Solo actualizar si el origen es diferente y tenemos un destino válido
        if (system && system.origen !== this.destino) {
          this.loadSendLocation = true;
          this.updateSystemOriginManual(this.destino);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  updateSystemOriginManual(destination: string): void {
    // 🔥 Evitar ejecución simultánea
    if (this.isUpdating) {
      return;
    }

    this.isUpdating = true;

    const currentSystem = this.userService.system;

    if (!currentSystem || !currentSystem.id) {
      console.error('❌ No se encontró el sistema o el ID');
      this.isUpdating = false;
      return;
    }

    const actualityAt = this.userService.system?.actualityAt || new Date();

    // 🔥 CORREGIDO: Usar el PA correcto
    const url = `${endpoint}/${currentSystem.id}/${currentSystem.pa}/${encodeURIComponent(destination)}`;

    this.baseService.putItem(url, actualityAt).subscribe({
      next: (response: any) => {
        // Actualizar localmente
        const updatedSystem = { ...currentSystem, origen: destination };
        this.userService.system = updatedSystem;

        // Recargar datos (esto disparará systemChange, pero la bandera lo evita)
        this.userService.reloadData();

        // Liberar bandera después de un tiempo
        setTimeout(() => {
          this.isUpdating = false;
        }, 500);
      },
      error: (error: any) => {
        console.error('❌ Error al actualizar sistema:', error);
        this.loadSendLocation = false;
        this.isUpdating = false;
      },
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

  saveDestino(destino: string) {
    this.destino = destino;

    // 🔥 Actualizar inmediatamente si el origen es diferente
    if (
      this.userService.system &&
      this.userService.system.origen !== destino &&
      !this.isUpdating
    ) {
      this.updateSystemOriginManual(destino);
    }
  }

  // ... resto de métodos (setupBuyTable, loadProducts, etc.) se mantienen igual ...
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
        render: (value: any) => this.formatCurrency(value),
      },
    ];

    this.buyActions = [
      {
        id: 'addToCart',
        label: 'Añadir al carrito',
        icon: 'add_shopping_cart',
        color: 'primary',
      },
    ];

    this.currentBuyPage = 0;
    this.refreshData(0);
  }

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
        align: 'right',
        render: (value: number) => this.formatCurrency(value),
      },
    ];

    this.sellActions = [
      {
        id: 'remove',
        label: this.i18nService.translate('shoppingMall.remove'),
        icon: 'delete',
        color: 'danger',
      },
    ];

    this.loadMyItemsForSale();
  }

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
      excludedCategories: ['TRANSPORTE', 'VIVIENDA'],
    };

    if (this.backendFilters) {
      if (this.backendFilters.category) {
        filters.category = this.backendFilters.category;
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
          this.buyData = [...products];
        } else {
          this.buyData = [...this.buyData, ...products];
        }

        this.totalItems = response.totalItems || 0;
        this.totalPages = response.totalPages || 0;
        this.currentBuyPage = page;
        setTimeout(() => {
          this.loadSendLocation = false;
          this.isLoading = false;
        }, 1000);
      },
      error: (error: any) => {
        console.error('Error loading products:', error);
        this.isLoading = false;
      },
    });
  }

  refreshData(page: number = 0): void {
    this.loadProducts(page, false);
  }

  onLoadMore(): void {
    const nextPage = this.currentBuyPage + 1;
    if (nextPage < this.totalPages) {
      this.loadProducts(nextPage, true);
    }
  }

  onPlusData(event: any): void {
    this.onLoadMore();
  }

  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.currentBuyPage = 0;
    this.refreshData(0);
  }

  onBackendFilter(event: any): void {
    const processedFilters: any = {};

    Object.keys(event).forEach((key) => {
      const values = event[key];
      if (values && values.length > 0) {
        const valuesArray = Array.isArray(values) ? values : [values];

        switch (key) {
          case 'category':
            processedFilters.category = valuesArray[0];
            break;
          case 'price':
            const priceValue = valuesArray[0];
            const priceMatch = priceValue.match(/(\d+)-(\d+)/);
            if (priceMatch) {
              processedFilters.minPrice = parseInt(priceMatch[1], 10);
              processedFilters.maxPrice = parseInt(priceMatch[2], 10);
            }
            break;
          default:
            processedFilters[key] = valuesArray[0];
        }
      }
    });

    this.backendFilters = processedFilters;
    this.currentBuyPage = 0;
    this.refreshData(0);
  }

  onBackendSearch(event: string): void {
    this.searchKeyword = event;
    this.currentBuyPage = 0;
    this.refreshData(0);
  }

  setActiveTab(tabId: string): void {
    if (tabId === this.activeTab) return;
    this.activeTab = tabId;
    this.router.navigate(['/shopping-mall', tabId], {
      queryParamsHandling: 'preserve',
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

    if (action.id === 'addToCart') {
      this.addToCart(row);
    } else if (action.id === 'remove') {
      this.removeItemForSale(row);
    }
  }

  addToCart(product: Product): void {
    if (this.cartComponent) {
      this.cartComponent.addToCart(product);
      this.cartItemCount = this.cartComponent.totalItems;
      this.showNotification(`${product.name} añadido al carrito`);
    }
  }

  openCart(): void {
    this.isCartOpen = true;
  }

  closeCart(): void {
    this.isCartOpen = false;
  }

  checkout(cartItems: any[]): void {
    const balance = this.getBalance();
    const total = cartItems.reduce(
      (sum, item) => sum + item.finalPrice * item.quantity,
      0,
    );

    if (balance >= total) {
      const purchases = cartItems.map((item) => ({
        characterId: this.character.id,
        productId: item.id,
        quantity: item.quantity,
      }));

      this.productService
        .buyMultipleProducts(this.character.id, purchases)
        .subscribe({
          next: () => {
            this.showNotification('Compra realizada con éxito');
            this.userService.reloadData();
            this.cartComponent.clearCart();
            this.cartItemCount = 0;
            this.closeCart();
            this.refreshData(0);
          },
          error: (error: any) => {
            console.error('Error al procesar compra:', error);
            this.showNotification('Error al procesar la compra');
            if (this.cartComponent) {
              this.cartComponent.isCheckingOut = false;
            }
          },
        });
    } else {
      this.showNotification('Saldo insuficiente');
      if (this.cartComponent) {
        this.cartComponent.isCheckingOut = false;
      }
    }
  }

  showNotification(message: string): void {
    this.cartNotificationMessage = message;
    this.showCartNotification = true;
    setTimeout(() => {
      this.showCartNotification = false;
    }, 3000);
  }

  removeItemForSale(item: Product): void {
    this.sellData = this.sellData.filter((i) => i.id !== item.id);
    this.totalItemsSell = this.sellData.length;
  }

  onRowClick(row: Product): void {
    this.selectedProduct = row;
    this.showProductModal = true;
  }

  setNotification(): void {
    this.showProductModal = false;
    this.selectedProduct = null;
  }

  onSelectionChange(selectedRows: any[]): void {}

  onBulkAction(action: any): void {}

  loadMyItemsForSale(page: number = 0): void {
    this.isLoading = true;
    this.currentPageSell = page;
    setTimeout(() => {
      const mockItems: Product[] = [
        {
          id: 1,
          name: 'Libro de Programación',
          category: 'EDUCACION',
          price: 15,
          status: 'ACTIVE',
          listedAt: new Date(),
          description: 'Libro usado en buen estado',
          originalPrice: 25,
          discountPrice: 1,
          seller: 'Yo',
          effects: null,
          stock: 1,
          rating: 4.5,
          averageRating: 4.5,
          pa: 0,
          requiredLevel: 1,
          rarity: 'COMMON',
          slot: 'TOOL',
          isConsumable: false,
          instantEffects: [],
          passiveEffects: [],
          img: '',
          icon: 'menu_book',
        },
        {
          id: 2,
          name: 'Auriculares Bluetooth',
          category: 'TECNOLOGIA',
          price: 35,
          status: 'ACTIVE',
          listedAt: new Date(),
          description: 'Como nuevos, poco uso',
          originalPrice: 50,
          discountPrice: 1,
          seller: 'Yo',
          effects: null,
          stock: 1,
          rating: 4.8,
          averageRating: 4.8,
          pa: 0,
          requiredLevel: 1,
          rarity: 'UNCOMMON',
          slot: 'TOOL',
          isConsumable: false,
          instantEffects: [],
          passiveEffects: [],
          img: '',
          icon: 'headphones',
        },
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

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      TECNOLOGIA: 'Tecnología',
      SALUD: 'Salud',
      DEPORTE: 'Deporte',
      MODA: 'Moda',
      EDUCACION: 'Educación',
      GASTRONOMIA: 'Gastronomía',
      ENTRETENIMIENTO: 'Entretenimiento',
      SOCIAL: 'Social',
    };
    return labels[category] || category;
  }

  getCategoryBadgeClass(category: string): string {
    const classes: Record<string, string> = {
      TECNOLOGIA: 'theme-status-info',
      SALUD: 'theme-status-good',
      DEPORTE: 'theme-status-info',
      MODA: 'theme-status-excellent',
      EDUCACION: 'theme-status-excellent',
      GASTRONOMIA: 'theme-status-good',
      ENTRETENIMIENTO: 'theme-status-warning',
      SOCIAL: 'theme-status-info',
    };
    return classes[category] || 'theme-status-info';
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

  getBalance(): number {
    return this.character?.accounts?.[0]?.balance || 0;
  }

  onProductBought(product: any): void {
    if (!product || !product.id) {
      console.error('Producto inválido:', product);
      return;
    }
    const quantity = 1; // Puedes ajustar esto según tus necesidades
    // Obtener el characterId del usuario actual
    this.productService
      .buyProduct(this.character.id, product.id, quantity)
      .subscribe({
        next: (resp) => {
          this.showNotification('Producto comprado con éxito');
          this.userService.reloadData();
          this.refreshData(0);
          this.setNotificationShow(resp.message, 'Compra realizada', 'success');
        },
        error: (error: any) => {
          console.error('Error al comprar producto:', error);
          this.showNotification('Error al comprar el producto');
        },
      });
  }

  setNotificationShow(
    message: string,
    title: string,
    type: 'success' | 'error' | 'warning' | 'info',
  ): void {
    this.showSaveNotification = true;
    this.showNotificationMessage = message;
    this.showNotificationTitle = title;
    this.showNotificationType = type;
  }
}
