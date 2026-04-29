import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ChangeDetectorRef,
  OnDestroy,
} from '@angular/core';
import { ModalComponent } from '../modal/modal.component';
import { SearchComponent } from './components/search/search.component';
import { UserService } from '../../models/services/users/users.service';
import { ScholarshipsComponent } from './components/scholarships/scholarships.component';
import { Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../enviroments/environment';
import { BaseService } from '../../models/services/base/base-service.service';
import { InfoProductComponent } from './components/info-product/info-product.component';
import { I18nService } from '../../core/services/i18n.service';
const endpoint = environment.baseUrlSpring + 'products';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, ModalComponent, InfoProductComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit, OnChanges, OnDestroy {
  @Output() notifications = new EventEmitter<any>();

  // Variables para controlar acordeón
  expandedStates: boolean[] = [];
  sidebarOpen = true;
  showModal = false;
  tipeModal = 'null';
  selectedProduct: any = null;
  isLoading = false;
  // Tus categorías de acciones
  actionCategories = [
    {
      id: 'empleo',
      name: 'sidebar.categories.employment',
      originalName: 'sidebar.categories.employment',
      icon: 'work',
      color: 'blue',
      actions: [
        {
          name: 'sidebar.actions.searchJob',
          originalName: 'sidebar.actions.searchJob',
          description: 'sidebar.descriptions.jobSearch',
          originalDescription: 'sidebar.descriptions.jobSearch',
          icon: 'search',
          cost: 2,
          costType: 'search',
          academicXpReward: undefined,
          showArrow: true,
          price: 0,
        },
        {
          name: 'sidebar.actions.requestPromotion',
          originalName: 'sidebar.actions.requestPromotion',
          description: 'sidebar.descriptions.promotionRequest',
          originalDescription: 'sidebar.descriptions.promotionRequest',
          icon: 'trending_up',
          cost: 2,
          costType: 'search',
          academicXpReward: undefined,
          showArrow: true,
          price: 0,
        },
      ],
    },
    {
      id: 'formacion',
      name: 'sidebar.categories.education',
      originalName: 'sidebar.categories.education',
      icon: 'school',
      color: 'purple',
      actions: [
        {
          name: 'sidebar.actions.searchCourse',
          originalName: 'sidebar.actions.searchCourse',
          description: 'sidebar.descriptions.courseSearch',
          originalDescription: 'sidebar.descriptions.courseSearch',
          icon: 'search',
          cost: 2,
          costType: 'search',
          academicXpReward: '',
          showArrow: true,
          price: 0,
        },
        {
          name: 'sidebar.actions.scholarships',
          originalName: 'sidebar.actions.scholarships',
          description: 'sidebar.descriptions.scholarships',
          originalDescription: 'sidebar.descriptions.scholarships',
          icon: 'payments',
          cost: 2,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
          price: 0,
        },
      ],
    },
    {
      id: 'finanzas',
      name: 'sidebar.categories.finance',
      originalName: 'sidebar.categories.finance',
      icon: 'account_balance_wallet',
      color: 'emerald',
      actions: [],
    },
    {
      id: 'social',
      name: 'sidebar.categories.social',
      originalName: 'sidebar.categories.social',
      icon: 'groups',
      color: 'amber',
      actions: [],
    },
    {
      id: 'vivienda',
      name: 'sidebar.categories.housing',
      originalName: 'sidebar.categories.housing',
      icon: 'home',
      color: 'yellow',
      actions: [],
    },
    {
      id: 'salud',
      name: 'sidebar.categories.health',
      originalName: 'sidebar.categories.health',
      icon: 'health_and_safety',
      color: 'red',
      actions: [],
    },
    {
      id: 'transporte',
      name: 'sidebar.categories.transport',
      originalName: 'sidebar.categories.transport',
      icon: 'directions_car',
      color: 'indigo',
      actions: [],
    },
    {
      id: 'entretenimiento',
      name: 'sidebar.categories.entertainment',
      originalName: 'sidebar.categories.entertainment',
      icon: 'sports_esports',
      color: 'pink',
      actions: [],
    },
    {
      id: 'tecnologia',
      name: 'sidebar.categories.technology',
      originalName: 'sidebar.categories.technology',
      icon: 'computer',
      color: 'cyan',
      actions: [],
    },
    {
      id: 'alimentacion',
      name: 'sidebar.categories.food',
      originalName: 'sidebar.categories.food',
      icon: 'restaurant',
      color: 'green',
      actions: [],
    },
  ];
  balance = 0;
  actionTitle: any = [];
  pa = 0;
  character: any;
  products: any[] = [];
  private destroy$ = new Subject<void>();

  constructor(
    private userService: UserService,
    private router: Router,
    private baseService: BaseService,
    private i18nService: I18nService,
    private cdRef: ChangeDetectorRef,
  ) {}
  ngOnChanges(changes: SimpleChanges): void {
    throw new Error('Method not implemented.');
  }
  ngOnInit(): void {
    // Inicializamos con la primera categoría expandida
    this.expandedStates = new Array(this.actionCategories.length).fill(false);
    this.expandedStates[0] = false; // Primera categoría expandida por defecto
    this.character = this.userService.user?.persons;
    this.balance = this.character.accounts[0]?.balance || 0;
    // Suscripción a cambios de pa
    this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
      this.pa = pa ?? 5; // Si es null, asignamos valor por defecto
    });
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((pa) => {
        this.character = this.userService.user?.persons; // Si es null, asignamos valor por defecto
      });

    // Suscribirse a cambios de idioma para recargar traducciones
    this.i18nService
      .getCurrentLanguage$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.loadTranslations();
      });

    this.loadTranslations();
    this.getAllProducts();
  }
  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
  // Métodos para el acordeón
  toggleAccordion(index: number): void {
    this.expandedStates[index] = !this.expandedStates[index];
  }

  isExpanded(index: number): boolean {
    return this.expandedStates[index];
  }

  // Método para ejecutar acción
  executeAction(action: any, category: any): void {
    console.log('Ejecutando acción:', action.name, 'de', category.name);
    // Aquí implementarías la lógica de la acción
    // Por ejemplo: navegar, abrir modal, etc.
    this.actionTitle = action.name;
    this.selectedProduct = action;
    // Ejemplo de implementación:
    switch (action.name) {
      case 'Buscar Trabajo':
      case 'Search Job':
        this.router.navigate(['/search-jobs']);
        break;
      case 'Buscar curso':
      case 'Search Course':
        this.router.navigate(['/search-courses']);
        break;
      case 'Becas':
      case 'Scholarships':
        this.router.navigate(['/scholarship']);
        break;
      default:
        this.showActionModal(action, category);
    }
  }

  // Formatear costo para mostrar
  formatCost(cost: any, costType: string): string {
    if (costType === 'search' && typeof cost === 'number') {
      return `${cost} PA`;
    } else if (costType === 'subscribe' && typeof cost === 'number') {
      return `${cost} PA`;
    }
    return `${cost} PA` || 'Gratis';
  }

  // Método para toggle sidebar (mobile)
  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  private showActionModal(action: any, category: any): void {
  console.log(`Mostrando modal para ${action.name}`);
  this.actionTitle = action.name;

  // Traducir el nombre a español para buscar el producto
  const translatedActionName = this.i18nService.translateToLanguage(
    action.name,
    'es',
  );

  // Buscar el producto en la lista local para obtener su ID
  const product = this.products.find(
    (p) => p.name === translatedActionName,
  );

  if (product && product.id) {
    // 🔥 Hacer la llamada al endpoint /full para obtener el producto con efectos
    this.loadProductWithEffects(product.id);
  } else {
    console.error('Producto no encontrado:', translatedActionName);
    // Si no se encuentra por nombre, intentar buscar por el nombre original
    const fallbackProduct = this.products.find(
      (p) => p.name === action.name,
    );
    if (fallbackProduct && fallbackProduct.id) {
      this.loadProductWithEffects(fallbackProduct.id);
    } else {
      console.error('No se pudo encontrar el producto');
    }
  }
}

// Nuevo método para cargar el producto con efectos desde el backend
private loadProductWithEffects(productId: number): void {
  this.isLoading = true;
  const url = `${environment.baseUrlSpring}products/${productId}/full`;

  this.baseService.getItems(url).subscribe({
    next: (response: any) => {
      console.log('Producto cargado con efectos:', response);
      this.selectedProduct = response;
      this.tipeModal = 'product';
      this.showModal = true;
      this.isLoading = false;
    },
    error: (error: any) => {
      console.error('Error al cargar producto con efectos:', error);
      this.isLoading = false;
      // Fallback: usar el producto de la lista local si la API falla

      this.tipeModal = 'product';
      this.showModal = true;
    }
  });
}

  openModal(category: any): void {
    console.log(`Abriendo modal para categoría ${category.name}`);
    if (category.name !== 'Becas') {
      this.showModal = true;
      // Aquí podrías abrir un modal específico para la categoría
      // this.modalService.open(CategoryModalComponent, { data: { category } });
    }
  }

  closedModal() {
    this.userService.reloadData();
    this.balance = this.userService.user?.persons?.accounts[0]?.balance || 0;
    this.showModal = false;
    this.tipeModal = 'null';
  }
  setNotification() {
    this.closedModal();
    this.userService.reloadData();
    this.notifications.emit(this.selectedProduct);
  }
  getAllProducts() {
    const url:string = `${endpoint}`;
    this.baseService.getItems(endpoint).subscribe({
      next: (resp: any) => {
        console.log('Productos obtenidos:', resp);
        this.actionCategories.slice(2).forEach((category: any) => {
          this.products = resp;
          category.actions = resp
            .filter(
              (product: any) =>
                product.category.toLowerCase() === category.id.toLowerCase(),
            )
            .map((product: any) => ({
              name: product.name,
              description: product.description,
              icon: category.icon, // o cualquier icono por defecto
              cost: product.pa,
              costType: 'product',
              academicXpReward: '',
              showArrow: false,
              price: product.price,
            }));
        });
      },
      error: (error: any) => {
        console.error('Error al obtener productos:', error);
      },
    });
  }

  canOpen(action: any): boolean {
    const balance = this.character?.accounts?.[0]?.balance ?? 0;
    const energy = this.character?.stats?.energy ?? 0;

    if (action.icon === 'search' || action.icon === 'payments') {
      return this.pa >= action.cost && energy > 10;
    } else {
      return this.pa >= action.cost && action.price <= balance && energy > 10;
    }
  }

  // Método para cargar traducciones
  private loadTranslations(): void {
    this.actionCategories.forEach((category) => {
      category.name = this.i18nService.translate(
        category.originalName || category.name,
      );

      category.actions.forEach((action: any) => {
        action.name = this.i18nService.translate(
          action.originalName || action.name,
        );
        action.description = this.i18nService.translate(
          action.originalDescription,
        );
      });
    });
  }
}
