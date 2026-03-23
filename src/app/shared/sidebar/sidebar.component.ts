import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  OnChanges,
  OnInit,
  Output,
  SimpleChanges,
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
      name: 'Empleo',
      icon: 'work',
      color: 'blue',
      actions: [
        {
          name: 'Buscar Trabajo',
          description: '',
          icon: 'search',
          cost: 2,
          costType: 'search',
          academicXpReward: undefined,
          showArrow: true,
        },
        {
          name: 'Solicitar Ascenso',
          description: '',
          icon: 'trending_up',
          cost: 2,
          costType: 'search',
          academicXpReward: undefined,
          showArrow: true,
        },
      ],
    },
    {
      id: 'formacion',
      name: 'Formación',
      icon: 'school',
      color: 'purple',
      actions: [
        {
          name: 'Buscar curso',
          description: '',
          icon: 'search',
          cost: 2,
          costType: 'search',
          academicXpReward: '',
          showArrow: true,
        },
        {
          name: 'Becas',
          description: '',
          icon: 'payments',
          cost: 2,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
        },
        // {
        //   name: 'Biblioteca',
        //   description: 'Preparación examen',
        //   icon: 'local_library',
        //   cost: 2,
        //   costType: 'subscribe',
        //   academicXpReward: '+100 XP',
        //   showArrow: false,
        // },
        // {
        //   name: 'Examen',
        //   description: 'Prueba final',
        //   icon: 'assignment_turned_in',
        //   cost: 6,
        //   costType: 'subscribe',
        //   academicXpReward: '+500 XP',
        //   showArrow: true,
        // },
      ],
    },
    {
      id: 'finanzas',
      name: 'Finanzas',
      icon: 'account_balance_wallet',
      color: 'emerald',
      actions: [
        {
          name: 'Invertir en Bolsa',
          description: 'Mínimo €500',
          icon: 'show_chart',
          cost: 'Riesgo: Medio',
          costType: 'requirement',
          academicXpReward: undefined,
          showArrow: true,
        },
        {
          name: 'Abrir Cuenta Ahorro',
          description: '2.5% interés anual',
          icon: 'account_balance',
          cost: undefined,
          costType: 'none',
          academicXpReward: 'Sin AP',
          showArrow: true,
        },
        {
          name: 'Solicitar Crédito',
          description: 'Hasta €20,000',
          icon: 'credit_card',
          cost: 'Deuda: -15%',
          costType: 'requirement',
          academicXpReward: undefined,
          showArrow: false,
        },
      ],
    },
    {
      id: 'social',
      name: 'Vida Social',
      icon: 'groups',
      color: 'amber',
      actions: [
        {
          name: 'Salir con Amigos',
          description: 'Reunión social casual',
          icon: 'celebration',
          cost: 2,
          costType: 'subscribe',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Cita',
          description: 'Encuentro romántico',
          icon: 'favorite_border',
          cost: 3,
          costType: 'subscribe',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Llamar a un amigo',
          description: 'Conectarse por teléfono',
          icon: 'call',
          cost: 1,
          costType: 'subscribe',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Videollamada',
          description: 'Hablar por videollamada',
          icon: 'videocam',
          cost: 1,
          costType: 'subscribe',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Reunión familiar',
          description: 'Compartir con familia',
          icon: 'family_restroom',
          cost: 0,
          costType: 'none',
          academicXpReward: '',
          showArrow: false,
        },
      ],
    },
    {
      id: 'vivienda',
      name: 'Hogar',
      icon: 'home',
      color: 'yellow',
      actions: [
        {
          name: 'Buscar Apartamento',
          description: 'Mejorar vivienda',
          icon: 'apartment',
          cost: 1,
          costType: 'subscribe',
          academicXpReward: undefined,
          showArrow: true,
        },
        {
          name: 'Amueblar Casa',
          description: 'Muebles nuevos',
          icon: 'weekend',
          cost: 2000,
          costType: 'search',
          academicXpReward: '+10% comodidad',
          showArrow: false,
        },
        {
          name: 'Comprar Casa',
          description: 'Propiedad propia',
          icon: 'home_work',
          cost: '€150,000',
          costType: 'requirement',
          academicXpReward: 'Requisito: Capital €30k',
          showArrow: false,
        },
      ],
    },
    // Categorías adicionales para completar
    {
      id: 'salud',
      name: 'Salud',
      icon: 'health_and_safety',
      color: 'red',
      actions: [
        {
          name: 'Visita Médica',
          description: 'Chequeo general',
          icon: 'medical_services',
          cost: 1,
          costType: 'subscribe',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Gimnasio',
          description: 'Entrenamiento físico',
          icon: 'fitness_center',
          cost: 2,
          costType: 'subscribe',
          academicXpReward: '+5% energía',
          showArrow: false,
        },
        {
          name: 'Meditación',
          description: 'Reducción de estrés',
          icon: 'self_improvement',
          cost: 1,
          costType: 'subscribe',
          academicXpReward: '+10% concentración',
          showArrow: false,
        },
      ],
    },
    {
      id: 'transporte',
      name: 'Transporte',
      icon: 'directions_car',
      color: 'indigo',
      actions: [
        {
          name: 'Comprar Vehículo',
          description: 'Nuevo transporte',
          icon: 'directions_car',
          cost: '€25,000',
          costType: 'requirement',
          academicXpReward: undefined,
          showArrow: true,
        },
        {
          name: 'Transporte Público',
          description: 'Billete mensual',
          icon: 'directions_bus',
          cost: 50,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Aprender a Conducir',
          description: 'Carnet de conducir',
          icon: 'school',
          cost: 800,
          costType: 'subscribe',
          academicXpReward: 'Permiso obtenido',
          showArrow: true,
        },
      ],
    },
    {
      id: 'entretenimiento',
      name: 'Entretenimiento',
      icon: 'sports_esports',
      color: 'pink',
      actions: [
        {
          name: 'Cine',
          description: 'Película en estreno',
          icon: 'movie',
          cost: 12,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Concierto',
          description: 'Evento musical',
          icon: 'music_note',
          cost: 35,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Videojuegos',
          description: 'Juego nuevo',
          icon: 'sports_esports',
          cost: 60,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
        },
      ],
    },
    {
      id: 'tecnologia',
      name: 'Tecnología',
      icon: 'computer',
      color: 'cyan',
      actions: [
        {
          name: 'Comprar Ordenador',
          description: 'Equipo nuevo',
          icon: 'computer',
          cost: 1200,
          costType: 'search',
          academicXpReward: '+25% productividad',
          showArrow: true,
        },
        {
          name: 'Curso Programación',
          description: 'Aprender a programar',
          icon: 'code',
          cost: 300,
          costType: 'subscribe',
          academicXpReward: '+150 XP',
          showArrow: true,
        },
        {
          name: 'Internet Fibra',
          description: 'Alta velocidad',
          icon: 'wifi',
          cost: 40,
          costType: 'subscribe',
          academicXpReward: '',
          showArrow: false,
        },
      ],
    },
    {
      id: 'alimentacion',
      name: 'Alimentación',
      icon: 'restaurant',
      color: 'green',
      actions: [
        {
          name: 'Supermercado',
          description: 'Compra semanal',
          icon: 'shopping_cart',
          cost: 80,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Restaurante',
          description: 'Cena especial',
          icon: 'restaurant',
          cost: 25,
          costType: 'search',
          academicXpReward: '',
          showArrow: false,
        },
        {
          name: 'Cocinar en Casa',
          description: 'Comida casera',
          icon: 'kitchen',
          cost: 0,
          costType: 'none',
          academicXpReward: '+5% salud',
          showArrow: false,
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
        this.tipeModal = 'searchJobs';
        this.showModal = true;

        break;
      case 'Buscar curso':
        this.tipeModal = 'searchFormations';
        this.showModal = true;

        break;
      case 'Becas':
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
    this.selectedProduct = this.products.find((p) => p.name === action.name);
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
              price:product.price
            }));
        });
      },
      error: (error) => {
        console.error('Error al obtener productos:', error);
      },
    });
  }

  canOpen(action: any): boolean {
    if (action.icon === 'search') {
      return this.pa >= 2;
    } else {
const balance = this.character?.accounts?.[0]?.balance ?? 0;

    return this.pa >= 2 && action.price <= balance;
    }

  }
}
