import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ModalComponent } from "../modal/modal.component";
import { SearchComponent } from "./components/search/search.component";
import { UserService } from '../../models/services/users/users.service';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, ModalComponent, SearchComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent implements OnInit {
  // Variables para controlar acordeón
  expandedStates: boolean[] = [];
  sidebarOpen:boolean = true;
  showModal:boolean = false;
  tipeModal:string = "null"
  // Tus categorías de acciones
  actionCategories = [
  {
    id: 'empleo',
    name: 'Empleo',
    icon: 'work',
    color: 'blue',
    badge: '2 AP',
    actions: [
      {
        name: 'Buscar Trabajo',
        description: '3 ofertas disponibles',
        icon: 'search',
        cost: 2,
        costType: 'search',
        academicXpReward: undefined,
        showArrow: true,
      },
      {
        name: 'Solicitar Ascenso',
        description: 'Reunión con jefe',
        icon: 'trending_up',
        cost: 'Nivel 5',
        costType: 'requirement',
        academicXpReward: undefined,
        showArrow: false,
      },
    ],
  },
  {
    id: 'formacion',
    name: 'Formación',
    icon: 'school',
    color: 'purple',
    badge: '1-3 AP',
    actions: [
      {
        name: 'Buscar curso',
        description: 'Habilidades Blandas',
        icon: 'search',
        cost: 2,
        costType: 'search',
        academicXpReward: '',
        showArrow: false,
      },
      {
        name: 'Becas',
        description: 'Ayuda financiera',
        icon: 'payments',
        cost: 4,
        costType: 'subscribe',
        academicXpReward: '+50% salario',
        showArrow: false,
      },
      {
        name: 'Biblioteca',
        description: 'Preparación examen',
        icon: 'local_library',
        cost: 2,
        costType: 'subscribe',
        academicXpReward: '+100 XP',
        showArrow: false,
      },
      {
        name: 'Examen',
        description: 'Prueba final',
        icon: 'assignment_turned_in',
        cost: 6,
        costType: 'subscribe',
        academicXpReward: '+500 XP',
        showArrow: true,
      },
    ],
  },
  {
    id: 'finanzas',
    name: 'Finanzas',
    icon: 'account_balance_wallet',
    color: 'emerald',
    badge: 'Capital: €12,500',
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
    badge: '35 contactos',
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
    badge: 'Estudio €800/mes',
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
    badge: '95% Bienestar',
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
    badge: 'Coche propio',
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
    badge: '3 eventos',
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
    badge: 'Nivel 3',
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
    badge: 'Dieta equilibrada',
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
balance:number = 0;
actionTitle:any = []
pa:number=0;
constructor(private userService: UserService) {

}
  ngOnInit(): void {
    // Inicializamos con la primera categoría expandida
    this.expandedStates = new Array(this.actionCategories.length).fill(false);
    this.expandedStates[0] = true; // Primera categoría expandida por defecto
    this.balance = this.userService.user?.persons?.accounts[0]?.balance || 0;
    this.pa = JSON.parse(sessionStorage.getItem('pa')! || "4")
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
    this.actionTitle = action.name

    // Ejemplo de implementación:
    switch(action.name) {
      case 'Buscar Trabajo':
        this.openJobSearch();
        this.tipeModal = "search"
        break;
      case 'Buscar curso':
        this.openCourseSearch();
        this.tipeModal = "search"

        break;
      // ... otros casos
      default:
        this.showActionModal(action, category);
    }
    this.showModal = true;
  }

  // Formatear costo para mostrar
  formatCost(cost: any, costType: string): string {
    if (costType === 'search' && typeof cost === 'number') {
      return `${cost} AP`;
    } else if (costType === 'subscribe' && typeof cost === 'number') {
      return `${cost} AP`;
    }
    return cost?.toString() || 'Gratis';
  }

  // Método para toggle sidebar (mobile)
  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  // Métodos de ejemplo para acciones
  private openJobSearch(): void {
    console.log('Abriendo búsqueda de trabajo...');
    // this.router.navigate(['/jobs/search']);
  }

  private openCourseSearch(): void {
    console.log('Abriendo búsqueda de cursos...');
    // this.router.navigate(['/courses/search']);
  }

  private showActionModal(action: any, category: any): void {
    console.log(`Mostrando modal para ${action.name}`);
    this.actionTitle = action.name
    // this.modalService.open(ActionModalComponent, { data: { action, category } });
  }

  openModal(category: any): void {
    console.log(`Abriendo modal para categoría ${category.name}`);
    this.showModal = true;
    // Aquí podrías abrir un modal específico para la categoría
    // this.modalService.open(CategoryModalComponent, { data: { category } });
  }
}
