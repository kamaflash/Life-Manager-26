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
import { EDIFICIOS_LABELS } from '../../core/constantes';
import { TranslatePipe } from '../../core/pipes';
const endpoint = environment.baseUrlSpring + 'products';

@Component({
  selector: 'app-sidebar',
  imports: [CommonModule, ModalComponent, InfoProductComponent, TranslatePipe],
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
  origin = 'Casa';
  selectedActionId: string | null = null;
  selectedCategoryId: string | null = null;

  // Tus categorías de acciones
  cityBuildings = EDIFICIOS_LABELS;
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
    // Método requerido por OnChanges
    if (changes['origin']) {
      console.log('Origen cambiado a:', this.origin);
    }
  }

  ngOnInit(): void {
    // Inicializamos con la primera categoría expandida
    this.expandedStates = new Array(this.cityBuildings.length).fill(false);
    this.expandedStates[0] = false;
    this.character = this.userService.user?.persons;
    this.balance = this.character?.accounts?.[0]?.balance || 0;

    // Suscripción a cambios de pa
    this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
      this.pa = pa ?? 8;
    });

    this.userService.userChange.pipe(takeUntil(this.destroy$)).subscribe(() => {
      this.character = this.userService.user?.persons;
      this.balance = this.character?.accounts?.[0]?.balance || 0;
    });
    this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((system: any) => {
        if (system) {
          this.origin = system.origen || 'Casasss';
        }
      });
    // Suscribirse a cambios de idioma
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

  // Abrir un edificio (para edificios sin acciones o navegación directa)
  openBuilding(building: any): void {
    console.log('Abriendo edificio:', building.name);

    // Navegar según el tipo de edificio
    switch (building.id) {
      case 'home':
        this.router.navigate(['/profile']);
        break;
      case 'cityHall':
        this.router.navigate(['/city-hall']);
        break;
      case 'policeStation':
        this.router.navigate(['/police-station']);
        break;
      case 'court':
        this.router.navigate(['/court']);
        break;
      case 'fireStation':
        this.router.navigate(['/fire-station']);
        break;
      case 'academy':
        this.router.navigate(['/academy']);
        break;
      case 'library':
        this.router.navigate(['/library']);
        break;
      case 'bank':
        this.router.navigate(['/bank']);
        break;
      case 'shoppingMall':
        this.router.navigate(['/shop']);
        break;
      case 'realEstate':
        this.router.navigate(['/properties']);
        break;
      case 'dealership':
        this.router.navigate(['/vehicles']);
        break;
      case 'hospital':
        this.router.navigate(['/hospital']);
        break;
      case 'gym':
        this.router.navigate(['/gym']);
        break;
      case 'park':
        this.router.navigate(['/park']);
        break;
      case 'restaurant':
        this.router.navigate(['/restaurant']);
        break;
      case 'cinema':
        this.router.navigate(['/cinema']);
        break;
      case 'travelAgency':
        this.router.navigate(['/travel']);
        break;
      default:
        // Si no hay ruta específica, mostrar información del edificio
        this.showBuildingInfo(building);
    }
  }

  // Método para ejecutar acción
  executeAction(action: any, building: any): void {
    console.log('Ejecutando acción:', action.name, 'de', building.name);

    // Guardar la acción y categoría seleccionadas
    this.selectedActionId = action.originalName || action.name;
    this.selectedCategoryId = building.id;

    this.actionTitle = action.name;
    this.selectedProduct = action;

    // Implementación según el tipo de acción
    switch (action.originalName) {
      case 'sidebar.buildings.home':
        this.router.navigate(['/profile']);
        break;
      case 'sidebar.actions.searchJob':
        this.router.navigate(['/jobs/search']);
        break;
      case 'sidebar.actions.documents':
        this.router.navigate(['/jobs/documents']);
        break;
      case 'sidebar.actions.desempleo':
        this.router.navigate(['/jobs/unemployment']);
        break;
      case 'sidebar.actions.searchCourse':
        this.router.navigate(['/academy/courses']);
        break;
      case 'sidebar.actions.scholarships':
        this.router.navigate(['/academy/scholarships']);
        break;
      case 'sidebar.actions.myCourses':
        this.router.navigate(['/courses/my']);
        break;
      case 'sidebar.actions.myAccounts':
        this.router.navigate(['/bank/accounts']);
        break;
      case 'sidebar.actions.myProperties':
        this.router.navigate(['/properties/my']);
        break;
      case 'sidebar.actions.payTaxes':
        this.router.navigate(['/city-hall/taxes']);
        break;
      case 'sidebar.actions.requestDocuments':
        this.router.navigate(['/city-hall/documents']);
        break;
      case 'sidebar.actions.vote':
        this.router.navigate(['/city-hall/vote']);
        break;
      case 'sidebar.actions.reportCrime':
        this.router.navigate(['/police/report']);
        break;
      case 'sidebar.actions.getLicense':
        this.router.navigate(['/police/license']);
        break;
      case 'sidebar.actions.securityConsult':
        this.router.navigate(['/police/consult']);
        break;
      case 'sidebar.actions.fileComplaint':
        this.router.navigate(['/court/complaint']);
        break;
      case 'sidebar.actions.legalAdvice':
        this.router.navigate(['/court/advice']);
        break;
      case 'sidebar.actions.safetyTraining':
        this.router.navigate(['/fire-station/training']);
        break;
      case 'sidebar.actions.volunteer':
        this.router.navigate(['/fire-station/volunteer']);
        break;
      case 'sidebar.actions.borrowBook':
        this.router.navigate(['/library/borrow']);
        break;
      case 'sidebar.actions.study':
        this.router.navigate(['/library/study']);
        break;
      case 'sidebar.actions.research':
        this.router.navigate(['/library/research']);
        break;
      case 'sidebar.actions.transfer':
        this.router.navigate(['/bank/transfer']);
        break;
      case 'sidebar.actions.invest':
        this.router.navigate(['/bank/invest']);
        break;
      case 'sidebar.actions.loan':
        this.router.navigate(['/bank/loan']);
        break;
      case 'sidebar.actions.buyItems':
        this.router.navigate(['/shopping-mall/clothing']);
        break;
      case 'sidebar.actions.sellItems':
        this.router.navigate(['/shopping-mall/technology']);
        break;
      case 'sidebar.actions.buyProperty':
        this.router.navigate(['/properties/buy']);
        break;
      case 'sidebar.actions.rentProperty':
        this.router.navigate(['/properties/rent']);
        break;
      case 'sidebar.actions.buyVehicle':
        this.router.navigate(['/concesionary/buy']);
        break;
      case 'sidebar.actions.upgradeVehicle':
        this.router.navigate(['/concesionary/upgrade']);
        break;
      case 'sidebar.actions.checkup':
        this.router.navigate(['/hospital/checkup']);
        break;
      case 'sidebar.actions.treatment':
        this.router.navigate(['/hospital/treatment']);
        break;
      case 'sidebar.actions.exercise':
        this.router.navigate(['/gym/exercise']);
        break;
      case 'sidebar.actions.yoga':
        this.router.navigate(['/gym/yoga']);
        break;
      case 'sidebar.actions.watchMovie':
        this.router.navigate(['/cinema/movie']);
        break;
      case 'sidebar.actions.eat':
        this.router.navigate(['/restaurant/eat']);
        break;
      case 'sidebar.actions.catering':
        this.router.navigate(['/restaurant/catering']);
        break;
      case 'sidebar.actions.walk':
        this.router.navigate(['/park/walk']);
        break;
      case 'sidebar.actions.picnic':
        this.router.navigate(['/park/picnic']);
        break;
      case 'sidebar.actions.meditate':
        this.router.navigate(['/park/meditate']);
        break;
      case 'sidebar.actions.bookTrip':
        this.router.navigate(['/travel/book']);
        break;
      case 'sidebar.actions.weekendGetaway':
        this.router.navigate(['/travel/weekend']);
        break;
      default:
        this.showActionModal(action, building);
    }
  }

  // Formatear costo para mostrar
  formatCost(cost: any, costType: string): string {
    if (cost === 0) return 'Gratis';
    if (costType === 'pa') return `${cost} PA`;
    if (costType === 'money') return `${cost}€`;
    return `${cost} ${costType}`;
  }

  // Método para toggle sidebar
  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  private showActionModal(action: any, building: any): void {
    console.log(`Mostrando modal para ${action.name}`);
    this.actionTitle = action.name;

    const translatedActionName = this.i18nService.translateToLanguage(
      action.name,
      'es',
    );

    const product = this.products.find((p) => p.name === translatedActionName);

    if (product && product.id) {
      this.loadProductWithEffects(product.id);
    } else {
      const fallbackProduct = this.products.find((p) => p.name === action.name);
      if (fallbackProduct && fallbackProduct.id) {
        this.loadProductWithEffects(fallbackProduct.id);
      } else {
        console.error('No se pudo encontrar el producto');
        // Si no hay producto, al menos mostrar información de la acción
        this.selectedProduct = action;
        this.tipeModal = 'action';
        this.showModal = true;
      }
    }
  }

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
        this.tipeModal = 'product';
        this.showModal = true;
      },
    });
  }

  openModal(building: any): void {
    console.log(`Abriendo modal para edificio ${building.name}`);
    this.openBuilding(building);
  }

  closedModal() {
    this.userService.reloadData();
    this.balance = this.userService.user?.persons?.accounts?.[0]?.balance || 0;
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
        this.products = resp;
      },
      error: (error: any) => {
        console.error('Error al obtener productos:', error);
      },
    });
  }

  canOpen(action: any): boolean {
    const balance = this.character?.accounts?.[0]?.balance ?? 0;
    const energy = this.character?.stats?.energy ?? 0;
    const stress = this.character?.stats?.stress ?? 0;

    if (action.cost === 0) return true;
    if ( action.name === this.origin ) return true;
    return this.pa >= 1 && energy > 10 && stress < 90 ;
  }

  // Método para cargar traducciones
  private loadTranslations(): void {
    this.cityBuildings.forEach((building: any) => {
      building.name = this.i18nService.translate(
        building.originalName || building.name,
      );
      building.description = this.i18nService.translate(
        building.originalDescription || building.description,
      );

      if (building.actions && building.actions.length > 0) {
        building.actions.forEach((action: any) => {
          action.name = this.i18nService.translate(
            action.originalName || action.name,
          );
          action.description = this.i18nService.translate(
            action.originalDescription || action.description,
          );
        });
      }
    });
  }

  // Método para navegar directamente a un edificio (para los que no tienen acciones)
  navigateToBuilding(building: any): void {
    console.log('Navegando a edificio:', building.name);
if (!this.canOpen(building))return
    // Definir rutas según el ID del edificio
    const buildingRoutes: { [key: string]: string } = {
      home: '/house',
      employmentOffice: '/employment-office',
      cityHall: '/city-hall',
      policeStation: '/police-station',
      court: '/court',
      fireStation: '/fire-station',
      academy: '/courses',
      library: '/library',
      bank: '/bank',
      shoppingMall: '/shop',
      realEstate: '/properties',
      dealership: '/vehicles',
      hospital: '/hospital',
      gym: '/gym',
      park: '/park',
      restaurant: '/restaurant',
      cinema: '/cinema',
      travelAgency: '/travel',
    };

    const route = buildingRoutes[building.id];
    if (route) {
      this.router.navigate([route]);
    } else {
      // Si no hay ruta definida, mostrar información del edificio
      this.showBuildingInfo(building);
    }
  }

  // Mostrar información del edificio en modal (fallback)
  showBuildingInfo(building: any): void {
    this.actionTitle = building.name;
    this.selectedProduct = {
      name: building.name,
      description: building.description,
      address: building.address,
      schedule: building.schedule,
    };
    this.tipeModal = 'building';
    this.showModal = true;
  }
}
