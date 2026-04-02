import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
  ChangeDetectorRef,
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
  imports: [
    CommonModule,
    ModalComponent,
    SearchComponent,
    InfoProductComponent,
  ],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss',
})
export class SidebarComponent implements OnInit, OnChanges {
  @Output() notifications = new EventEmitter<any>();

  // Variables para controlar acordeón
  expandedStates: boolean[] = [];
  sidebarOpen: boolean = true;
  showModal: boolean = false;
  tipeModal: string = 'null';
  selectedProduct: any = null;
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
        price:0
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
        price:0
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
        price:0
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
        price:0
      },
    ],
  },
  {
    id: 'finanzas',
    name: 'sidebar.categories.finance',
    originalName: 'sidebar.categories.finance',
    icon: 'account_balance_wallet',
    color: 'emerald',
    actions: [
      {
        name: 'sidebar.actions.investStocks',
        originalName: 'sidebar.actions.investStocks',
        description: 'sidebar.descriptions.stockInvestment',
        originalDescription: 'sidebar.descriptions.stockInvestment',
        icon: 'show_chart',
        cost: 'sidebar.descriptions.risk',
        costType: 'requirement',
        academicXpReward: undefined,
        showArrow: true,
        price:0
      },
      {
        name: 'sidebar.actions.openSavingsAccount',
        originalName: 'sidebar.actions.openSavingsAccount',
        description: 'sidebar.descriptions.savingsAccount',
        originalDescription: 'sidebar.descriptions.savingsAccount',
        icon: 'account_balance',
        cost: undefined,
        costType: 'none',
        academicXpReward: 'sidebar.costTypes.none',
        showArrow: true,
        price:0
      },
      {
        name: 'sidebar.actions.requestLoan',
        originalName: 'sidebar.actions.requestLoan',
        description: 'sidebar.descriptions.loanRequest',
        originalDescription: 'sidebar.descriptions.loanRequest',
        icon: 'credit_card',
        cost: 'sidebar.descriptions.debt',
        costType: 'requirement',
        academicXpReward: undefined,
        showArrow: false,
        price:0
      },
    ],
  },
  {
    id: 'social',
    name: 'sidebar.categories.social',
    originalName: 'sidebar.categories.social',
    icon: 'groups',
    color: 'amber',
    actions: [
      {
        name: 'sidebar.actions.hangOutFriends',
        originalName: 'sidebar.actions.hangOutFriends',
        description: 'sidebar.descriptions.friendsHangout',
        originalDescription: 'sidebar.descriptions.friendsHangout',
        icon: 'celebration',
        cost: 2,
        costType: 'subscribe',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.date',
        originalName: 'sidebar.actions.date',
        description: 'sidebar.descriptions.romanticDate',
        originalDescription: 'sidebar.descriptions.romanticDate',
        icon: 'favorite_border',
        cost: 3,
        costType: 'subscribe',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.callFriend',
        originalName: 'sidebar.actions.callFriend',
        description: 'sidebar.descriptions.phoneCall',
        originalDescription: 'sidebar.descriptions.phoneCall',
        icon: 'call',
        cost: 1,
        costType: 'subscribe',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.videoCall',
        originalName: 'sidebar.actions.videoCall',
        description: 'sidebar.descriptions.videoCall',
        originalDescription: 'sidebar.descriptions.videoCall',
        icon: 'videocam',
        cost: 1,
        costType: 'subscribe',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.familyMeeting',
        originalName: 'sidebar.actions.familyMeeting',
        description: 'sidebar.descriptions.familyGathering',
        originalDescription: 'sidebar.descriptions.familyGathering',
        icon: 'family_restroom',
        cost: 0,
        costType: 'none',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
    ],
  },
  {
    id: 'vivienda',
    name: 'sidebar.categories.housing',
    originalName: 'sidebar.categories.housing',
    icon: 'home',
    color: 'yellow',
    actions: [
      {
        name: 'sidebar.actions.searchApartment',
        originalName: 'sidebar.actions.searchApartment',
        description: 'sidebar.descriptions.apartmentSearch',
        originalDescription: 'sidebar.descriptions.apartmentSearch',
        icon: 'apartment',
        cost: 1,
        costType: 'subscribe',
        academicXpReward: undefined,
        showArrow: true,
        price:0
      },
      {
        name: 'sidebar.actions.furnishHouse',
        originalName: 'sidebar.actions.furnishHouse',
        description: 'sidebar.descriptions.furnishHouse',
        originalDescription: 'sidebar.descriptions.furnishHouse',
        icon: 'weekend',
        cost: 2000,
        costType: 'search',
        academicXpReward: '+10% comodidad',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.buyHouse',
        originalName: 'sidebar.actions.buyHouse',
        description: 'sidebar.descriptions.housePurchase',
        originalDescription: 'sidebar.descriptions.housePurchase',
        icon: 'home_work',
        cost: '€150,000',
        costType: 'requirement',
        academicXpReward: 'Requisito: Capital €30k',
        showArrow: false,
        price:0
      },
    ],
  },
  {
    id: 'salud',
    name: 'sidebar.categories.health',
    originalName: 'sidebar.categories.health',
    icon: 'health_and_safety',
    color: 'red',
    actions: [
      {
        name: 'sidebar.actions.medicalVisit',
        originalName: 'sidebar.actions.medicalVisit',
        description: 'sidebar.descriptions.medicalCheckup',
        originalDescription: 'sidebar.descriptions.medicalCheckup',
        icon: 'medical_services',
        cost: 1,
        costType: 'subscribe',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.gym',
        originalName: 'sidebar.actions.gym',
        description: 'sidebar.descriptions.gymTraining',
        originalDescription: 'sidebar.descriptions.gymTraining',
        icon: 'fitness_center',
        cost: 2,
        costType: 'subscribe',
        academicXpReward: '+5% energía',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.meditation',
        originalName: 'sidebar.actions.meditation',
        description: 'sidebar.descriptions.stressReduction',
        originalDescription: 'sidebar.descriptions.stressReduction',
        icon: 'self_improvement',
        cost: 1,
        costType: 'subscribe',
        academicXpReward: '+10% concentración',
        showArrow: false,
        price:0
      },
    ],
  },
  {
    id: 'transporte',
    name: 'sidebar.categories.transport',
    originalName: 'sidebar.categories.transport',
    icon: 'directions_car',
    color: 'indigo',
    actions: [
      {
        name: 'sidebar.actions.buyVehicle',
        originalName: 'sidebar.actions.buyVehicle',
        description: 'sidebar.descriptions.vehiclePurchase',
        originalDescription: 'sidebar.descriptions.vehiclePurchase',
        icon: 'directions_car',
        cost: '€25,000',
        costType: 'requirement',
        academicXpReward: undefined,
        showArrow: true,
        price:0
      },
      {
        name: 'sidebar.actions.publicTransport',
        originalName: 'sidebar.actions.publicTransport',
        description: 'sidebar.descriptions.monthlyTicket',
        originalDescription: 'sidebar.descriptions.monthlyTicket',
        icon: 'directions_bus',
        cost: 50,
        costType: 'search',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.learnDriving',
        originalName: 'sidebar.actions.learnDriving',
        description: 'sidebar.descriptions.drivingLicense',
        originalDescription: 'sidebar.descriptions.drivingLicense',
        icon: 'school',
        cost: 800,
        costType: 'subscribe',
        academicXpReward: 'Permiso obtenido',
        showArrow: true,
        price:0
      },
    ],
  },
  {
    id: 'entretenimiento',
    name: 'sidebar.categories.entertainment',
    originalName: 'sidebar.categories.entertainment',
    icon: 'sports_esports',
    color: 'pink',
    actions: [
      {
        name: 'sidebar.actions.cinema',
        originalName: 'sidebar.actions.cinema',
        description: 'sidebar.descriptions.moviePremiere',
        originalDescription: 'sidebar.descriptions.moviePremiere',
        icon: 'movie',
        cost: 12,
        costType: 'search',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.concert',
        originalName: 'sidebar.actions.concert',
        description: 'sidebar.descriptions.musicEvent',
        originalDescription: 'sidebar.descriptions.musicEvent',
        icon: 'music_note',
        cost: 35,
        costType: 'search',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.videogames',
        originalName: 'sidebar.actions.videogames',
        description: 'sidebar.descriptions.newGame',
        originalDescription: 'sidebar.descriptions.newGame',
        icon: 'sports_esports',
        cost: 60,
        costType: 'search',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
    ],
  },
  {
    id: 'tecnologia',
    name: 'sidebar.categories.technology',
    originalName: 'sidebar.categories.technology',
    icon: 'computer',
    color: 'cyan',
    actions: [
      {
        name: 'sidebar.actions.buyComputer',
        originalName: 'sidebar.actions.buyComputer',
        description: 'sidebar.descriptions.newEquipment',
        originalDescription: 'sidebar.descriptions.newEquipment',
        icon: 'computer',
        cost: 1200,
        costType: 'search',
        academicXpReward: '+25% productividad',
        showArrow: true,
        price:0
      },
      {
        name: 'sidebar.actions.programmingCourse',
        originalName: 'sidebar.actions.programmingCourse',
        description: 'sidebar.descriptions.learnProgramming',
        originalDescription: 'sidebar.descriptions.learnProgramming',
        icon: 'code',
        cost: 300,
        costType: 'subscribe',
        academicXpReward: '+150 XP',
        showArrow: true,
        price:0
      },
      {
        name: 'sidebar.actions.fiberInternet',
        originalName: 'sidebar.actions.fiberInternet',
        description: 'sidebar.descriptions.highSpeed',
        originalDescription: 'sidebar.descriptions.highSpeed',
        icon: 'wifi',
        cost: 40,
        costType: 'subscribe',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
    ],
  },
  {
    id: 'alimentacion',
    name: 'sidebar.categories.food',
    originalName: 'sidebar.categories.food',
    icon: 'restaurant',
    color: 'green',
    actions: [
      {
        name: 'sidebar.actions.supermarket',
        originalName: 'sidebar.actions.supermarket',
        description: 'sidebar.descriptions.weeklyShopping',
        originalDescription: 'sidebar.descriptions.weeklyShopping',
        icon: 'shopping_cart',
        cost: 80,
        costType: 'search',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.restaurant',
        originalName: 'sidebar.actions.restaurant',
        description: 'sidebar.descriptions.specialDinner',
        originalDescription: 'sidebar.descriptions.specialDinner',
        icon: 'restaurant',
        cost: 25,
        costType: 'search',
        academicXpReward: '',
        showArrow: false,
        price:0
      },
      {
        name: 'sidebar.actions.cookAtHome',
        originalName: 'sidebar.actions.cookAtHome',
        description: 'sidebar.descriptions.homeCooking',
        originalDescription: 'sidebar.descriptions.homeCooking',
        icon: 'kitchen',
        cost: 0,
        costType: 'none',
        academicXpReward: '+5% salud',
        showArrow: false,
        price:0
      },
    ],
  },
];
  balance: number = 0;
  actionTitle: any = [];
  pa: number = 0;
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
    this.expandedStates[0] = true; // Primera categoría expandida por defecto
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
        this.tipeModal = 'searchJobs';
        this.showModal = true;
        break;
      case 'Buscar curso':
      case 'Search Course':
        this.tipeModal = 'searchFormations';
        this.showModal = true;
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
    // Buscar el producto usando el nombre original (clave de traducción)
    // y comparar con el nombre del producto en la base de datos
    // Forzar la traducción a español usando el nuevo método
    const translatedActionName = this.i18nService.translateToLanguage(action.name, 'es');
    this.selectedProduct = this.products.find((p) => p.name === translatedActionName);
    this.tipeModal = 'product';
    this.showModal = true;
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

  if (action.icon === 'search') {
    return this.pa >= action.cost && energy > 10;
  } else {
    return this.pa >= action.cost && action.price <= balance && energy > 10;
  }
}

  // Método para cargar traducciones
  private loadTranslations(): void {
  this.actionCategories.forEach((category) => {
    category.name = this.i18nService.translate(category.originalName || category.name);

    category.actions.forEach((action:any) => {
      action.name = this.i18nService.translate(action.originalName || action.name);
      action.description = this.i18nService.translate(action.originalDescription);
    });
  });
}
}
