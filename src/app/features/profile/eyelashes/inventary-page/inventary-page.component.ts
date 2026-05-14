import { Education } from './../../../../core/interfaces';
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
import {
  FormBuilder,
  FormGroup,
  FormsModule,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { UserService } from '../../../../models/services/users/users.service';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
import {
  TableCardComponent,
  TimelineConfig,
} from '../../../../shared/table-card/table-card.component';
import { SnackbarComponent } from '../../../../shared/snackbar/snackbar.component';
import { InfoProductComponent } from '../../../../shared/sidebar/components/info-product/info-product.component';
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { FormDynamicComponent } from '../../../../shared/form-dynamic/form-dynamic.component';
import { FormConfig } from '../../../../core/interfaces';
import { GENDER_OPTIONS_DATA } from '../../../../core/constantes';
import {
  ActionLog,
  ActionsProgressComponent,
} from '../../../../shared/actions-progress/actions-progress.component';

const INVENTORY_ENDPOINT = environment.baseUrlSpring + 'inventory';
const endpoint = environment.baseUrlSpring;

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
    TableCardComponent,
    SnackbarComponent,
    InfoProductComponent,
    ModalComponent,
    ReactiveFormsModule,
    ActionsProgressComponent,
  ],
  template: `
    <app-actions-progress
      *ngIf="isLoadingStudy"
      [title]="actionsProgress.title"
      [subtitle]="actionsProgress.subtitle"
      [icon]="actionsProgress.icon"
      [iconColor]="'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'"
      [logs]="logs"
      [isProcessing]="isProcessing"
      [isCompleted]="isCompleted"
      [isCancelled]="isCancelled"
      [progressPercentage]="progressPercentage"
      [showProgress]="true"
      [autoScroll]="true"
      [showTimestamp]="true"
    ></app-actions-progress>
    <div class="inventory-container">
      <!-- Loading state -->
      <div *ngIf="isLoading && items.length === 0" class="text-center py-8">
        <div
          class="animate-spin rounded-full h-8 w-8 border-b-2 border-color mx-auto"
        ></div>
        <p class="mt-2 theme-muted text-sm">
          {{ 'common.loading' | translate }}
        </p>
      </div>

      <!-- Empty state -->
      <div
        *ngIf="!isLoading && (!items || items.length === 0)"
        class="text-center theme-muted py-8 text-sm"
      >
        {{ 'inventory.empty' | translate }}
      </div>

      <!-- Inventory timeline component -->
      <div
        *ngIf="items && items.length > 0 && !showDetails"
        class="space-y-2 overflow-y-auto pr-1"
      >
        <app-table-card
          [items]="inventoryItemsForTable"
          [config]="timelineConfig"
          [filterTypes]="filterTypes"
          [showFilters]="true"
          (onSelect)="onItemSelect($event)"
          (onFavoriteToggle)="onFavoriteToggle($event)"
          (onView)="onViewItem($event)"
          (onUse)="useProductFromAction($event)"
          (onDelete)="onDeleteItem($event)"
          (onCustomAction)="onCustomAction($event)"
          (onLoadMore)="onLoadMore($event)"
        ></app-table-card>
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
        (useProduct)="onUseProduct($event)"
        (equipProduct)="equipProduct($event)"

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

    <!-- Modal de confirmación para uso de productos tecnológicos -->
    <app-modal
      [open]="showModal"
      [title]="snack.title"
      size="full"
      [showCloseButton]="true"
      [confirmText]="modalConfirmText"
      [cancelText]="modalCancelText"
      [confirmDisabled] = isDisabled
      [closeOnBackdropClick]="false"
      (confirm)="onModalConfirm()"
      (cancel)="onModalCancel()"
      (closeModal)="onModalClose()"
    >
      <div class="courses-modal-container p-4">
        <!-- Grid de cursos (cards clickeables) -->
        <div class="cards-grid" *ngIf="cursosList.length > 0; else noCourses">
          <div
            *ngFor="let course of cursosList"
            class="glass-card cursor-pointer"
            [class.glass-card--selected]="isSelected(course.id)"
            (click)="selectCourse(course)"
          >
            <div class="">
              <h6 class="">{{ course.nombre }}</h6>
            </div>
          </div>
        </div>

        <!-- Loading -->
        <div class="glass-loading" *ngIf="isLoadingCourses">
          <div class="glass-loading__spinner"></div>
          <span>Cargando cursos...</span>
        </div>

        <!-- No results -->
        <ng-template #noCourses>
          <div class="glass-empty">
            <div class="glass-empty__content">
              <span class="material-icons">school</span>
              <p>No se encontraron cursos</p>
            </div>
          </div>
        </ng-template>
      </div>
    </app-modal>
  `,
})
export class InventoryPageComponent implements OnInit, OnDestroy, OnChanges {
  @Input() characterId!: string;
  @Input() refreshTrigger: number = 0;
  @Input() excludedCategories: string[] = ['TRANSPORTE', 'VIVIENDA'];

  private destroy$ = new Subject<void>();

  items: InventoryEntry[] = [];
  inventoryItemsForTable: any[] = [];

  // Modal properties
  showModal = false;
  modalTitle = '';
  modalMessage = '';
  modalConfirmText = 'Confirmar';
  modalCancelText = 'Cancelar';
  pendingUseItem: InventoryEntry | null = null;
  pendingUseQuantity: number = 1;

  // Configuración del timeline
  timelineConfig: TimelineConfig = {
    fields: {
      issuer: { label: 'Tipo de uso', show: true },
      type: { label: 'Tipo', show: true },
      category: { label: 'Categoria', show: true },
      credentialId: { label: 'Slot', show: true },
      score: { label: 'Precio', show: true },
      hours: { label: 'Duración', show: true },
      customFields: [
        {
          key: 'equipped',
          label: 'Estado',
          show: true,
          format: (v) => (v ? '✅ Equipado' : '📦 En inventario'),
        },
        {
          key: 'quantity',
          label: 'Cantidad',
          show: true,
          format: (v) => `x${v}`,
        },
        { key: 'usageType', label: 'Uso', show: true },
        { key: 'rarity', label: 'Rareza', show: true },
        {
          key: 'durability',
          label: 'Durabilidad',
          show: true,
          format: (v) => (v ? `${v}%` : 'N/A'),
        },
        {
          key: 'requiredLevel',
          label: 'Nivel req.',
          show: true,
          format: (v) => `Nv. ${v}`,
        },
        { key: 'cooldown', label: 'Cooldown', show: true },
        {
          key: 'stackable',
          label: 'Apilable',
          show: true,
          format: (v) => (v ? 'Sí' : 'No'),
        },
      ],
    },
    actions: {
      view: { label: 'Ver detalles', show: true },
      share: { label: 'Compartir', show: false },
      delete: { label: 'Eliminar', show: true },
      use: {
        label: 'Usar',
        show: true,
        showSubmenu: true,
        submenuOptions: [
          { quantity: 1, label: 'Estudiar', icon: 'menu_book' },
          { quantity: 1, label: 'Asistir clase online', icon: 'menu_book' },
          { quantity: 1, label: 'Buscar información', icon: 'search' },
          { quantity: 1, label: 'Buscar empleo', icon: 'work' },
          { quantity: 1, label: 'Ver tutoriales', icon: 'ondemand_video' },
          { quantity: 1, label: 'Practicar', icon: 'code' },
        ],
      },
      custom: [
        {
          id: 'equip',
          label: 'Equipar',
          icon: 'settings',
          show: true,
          action: (item: any) => this.equipProduct(item),
        },
        {
          id: 'unequip',
          label: 'Desequipar',
          icon: 'settings_overscan',
          show: true,
          action: (item: any) => this.unequipProduct(item),
        },
        {
          id: 'sell',
          label: 'Vender',
          icon: 'sell',
          show: true,
          action: (item: any) => this.onProductSold(item),
        },
      ],
    },
    labels: {
      searchPlaceholder: 'Buscar objeto por nombre...',
      generalInfoLabel: '📋 Información completa del objeto',
      skillsLabel: '✨ Efectos y atributos',
      emptyMessage: 'No se encontraron objetos en el inventario',
      noSelectionTitle: 'Ningún objeto seleccionado',
      noSelectionMessage:
        'Selecciona un objeto del inventario para ver todos sus detalles',
    },
    visual: {
      showFavorite: false,
      showStatus: true,
      showValidity: false,
      showSkills: true,
      showTimelineLine: true,
    },
    pagination: {
      enabled: true,
      pageSize: 15,
    },
  };
  actionShow = false;
  // Tipos de filtro
  filterTypes = [
    { id: 'all', label: 'Todos', icon: 'apps' },
    { id: 'CONSUMABLE', label: 'Consumibles', icon: 'local_cafe' },
    { id: 'REUSABLE', label: 'Reutilizables', icon: 'autorenew' },
    { id: 'EQUIPMENT', label: 'Equipo', icon: 'settings' },
  ];

  totalItems = 0;
  showDetails = false;
  selectedProduct: any = null;
  selectedItem: InventoryEntry | null = null;
  showSaveNotification = false;
  isLoading = false;

  // Variables de paginación
  currentPage = 0;
  pageSize = 15;
  totalPages = 0;

  // Variables de ordenamiento
  sortBy = 'acquiredAt';
  sortDir = 'desc';

  // Variables de búsqueda
  searchKeyword = '';
  backendFilters: any = {};

  snack: any = { message: '', title: '' };
  isLoadingStudy = false;
  course: any;

  // Reactive Form
  cursoForm: FormGroup;
  courseSelect: any;
  // Lista de cursos con más detalles
  cursosList = [
    {
      id: '1',
      nombre: 'Angular Básico',
      duracion: '40 horas',
      nivel: 'Principiante',
      precio: 199,
      instructor: 'Juan Pérez',
    },
    {
      id: '2',
      nombre: 'React Avanzado',
      duracion: '60 horas',
      nivel: 'Avanzado',
      precio: 299,
      instructor: 'María García',
    },
    {
      id: '3',
      nombre: 'Vue.js Completo',
      duracion: '50 horas',
      nivel: 'Intermedio',
      precio: 249,
      instructor: 'Carlos López',
    },
    {
      id: '4',
      nombre: 'TypeScript Profesional',
      duracion: '45 horas',
      nivel: 'Intermedio',
      precio: 229,
      instructor: 'Ana Martínez',
    },
    {
      id: '5',
      nombre: 'Node.js Backend',
      duracion: '55 horas',
      nivel: 'Avanzado',
      precio: 279,
      instructor: 'Pedro Sánchez',
    },
  ];
  cursosListBackup:any

  isDisabled:boolean = false
  character:any
  pa = 0;
  constructor(
    private userService: UserService,
    private i18nService: I18nService,
    private baseService: BaseService,
    private translateService: I18nService,
    private fb: FormBuilder,
  ) {
    this.cursoForm = this.fb.group({
      curso: ['', [Validators.required]],
    });
  }

  actionsProgress: any = {
    title: 'Estudiando Angular',
    subtitle: 'Curso avanzado de desarrollo',
    icon: 'school',
  };

  ngOnInit(): void {
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user?.persons?.id) {
          this.characterId = user.persons.id;
          this.character = user.persons;
          this.refreshData();

          // Cargar los cursos desde la educación del usuario
          this.loadCursosFromEducation();
        }
      });

    this.cursoForm.get('curso')?.valueChanges.subscribe((value: any) => {
      console.log('Curso seleccionado:', value);
      this.onCursoChange(value);
    });
    this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
      this.pa = pa ?? 8;
    });
  }

  // Nuevo método para cargar cursos desde education
  loadCursosFromEducation(): void {
    const education = this.userService.user?.persons?.education;

    if (education && education.length > 0) {
      // Transformar los datos de education al formato que necesita el select
      this.cursosList = education.map((edu: any, index: number) => ({
        id: edu.id?.toString() || index.toString(), // Usar el ID de la educación si existe
        nombre: edu.trainingName || edu.name || edu.title || 'Curso sin nombre',
        duracion: edu.duration || edu.duracion || `${edu.hours || 40} horas`,
        nivel: edu.level || edu.nivel || 'No especificado',
        precio: edu.price || edu.precio || 0,
        instructor: edu.instructor || edu.profesor || 'No especificado',
        // Conservar los datos originales por si los necesitas
        originalData: edu,
      }));
this.cursosListBackup = this.cursosList
      console.log('Cursos cargados desde education:', this.cursosList);
    } else {
      // Opcional: Mantener datos de ejemplo o mostrar mensaje
      console.warn('No hay cursos disponibles en la educación del usuario');
      this.cursosList = []; // O mantener los datos de ejemplo
    }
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

  refreshData(page: number = 0): void {
    this.loadInventory(page);
  }

  onCursoChange(cursoId: string) {
    if (cursoId) {
      const curso = this.getCursoDetalle(cursoId);
      console.log('Curso cambiado a:', curso);
      // Aquí puedes ejecutar acciones adicionales al cambiar el curso
    }
  }

  getCursoNombre(cursoId: string): string {
    const curso = this.cursosList.find((c) => c.id === cursoId);
    return curso ? curso.nombre : '';
  }

  getCursoDetalle(cursoId: string): any {
    return this.cursosList.find((c) => c.id === cursoId);
  }

  procesarCurso(curso: any) {
    // Aquí va tu lógica de negocio
    console.log('Procesando curso:', curso);
    // Ejemplo: Llamar a un servicio
    // this.cursoService.seleccionarCurso(curso).subscribe(...)
  }

  mostrarError(mensaje: string) {
    // Implementa tu sistema de notificaciones
    alert(mensaje);
    // O usando un servicio de toast/notificación
    // this.notificationService.error(mensaje);
  }
  loadInventory(page: number = 0): void {
    if (!this.characterId) return;

    this.isLoading = true;
    this.currentPage = page;

    const filters: any = {
      page: page,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
      excludedCategories: this.excludedCategories,
    };

    if (this.searchKeyword) filters.search = this.searchKeyword;
    if (this.backendFilters) {
      if (this.backendFilters.categories?.length > 0)
        filters.categories = this.backendFilters.categories;
      if (this.backendFilters.usageTypes?.length > 0)
        filters.usageTypes = this.backendFilters.usageTypes;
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
            if (page === 0) this.items = items;
            else this.items = [...this.items, ...items];
            this.transformItemsForTable();
          } else {
            this.items = [];
            this.inventoryItemsForTable = [];
          }
          this.isLoading = false;
        },
        error: (error: any) => {
          console.error('Error al cargar inventario:', error);
          this.isLoading = false;
          this.items = [];
          this.inventoryItemsForTable = [];
        },
      });
  }

  transformItemsForTable(): void {
    this.inventoryItemsForTable = this.items.map((item) => {
      const allEffects = [
        ...(item.product.instantEffects || []).map(
          (e) => `⚡ ${e.description || e.effect || 'Efecto instantáneo'}`,
        ),
        ...(item.product.passiveEffects || []).map(
          (e) => `🔄 ${e.description || e.effect || 'Efecto pasivo'}`,
        ),
      ];
      const showSubmenu =
        item.product.category === 'TECNOLOGIA' && item.quantity >= 1;
      return {
        id: item.id,
        title: `${item.product.name} ${item.equipped ? '🔵' : ''}`,
        subtitle: item.product.description || 'Sin descripción',
        date: item.lastUsedAt ? new Date(item.lastUsedAt) : new Date(),
        type: this.getUsageTypeForFilter(item.product.usageType),
        status: item.isOnCooldown ? 'expiring' : 'valid',
        icon: item.product.icon || this.getCategoryIcon(item.product.category),
        category: this.getCategoryLabel(item.product.category),
        showSubmenu: showSubmenu,
        data: {
          ...item,
          quantity: item.quantity,
          issuer: this.getUsageTypeLabel(item.product.usageType),
          category: this.getCategoryLabel(item.product.category),
          score: item.product.finalPrice || item.product.price,
          hoursCompleted: item.product.durationHours,
          totalHours: item.product.durationHours,
          equipped: item.equipped,
          usageType: this.getUsageTypeLabel(item.product.usageType),
          rarity: this.getRarityLabel(item.product.rarity),
          rarityRaw: item.product.rarity,
          cooldown: item.isOnCooldown
            ? `${Math.floor(item.cooldownRemainingSeconds / 60)}min ${item.cooldownRemainingSeconds % 60}s`
            : 'Sin cooldown',
          cooldownHours: item.product.cooldownHours,
          stackable: item.product.stackable,
          durability:
            item.durabilityLeft !== undefined
              ? Math.round(
                  (item.durabilityLeft / (item.product.durability || 1)) * 100,
                )
              : null,
          durabilityLeft: item.durabilityLeft,
          maxDurability: item.product.durability,
          requiredLevel: item.product.requiredLevel,
          slot: item.product.slot || 'Ninguno',
          active: item.product.active,
          sellable: item.product.sellable,
          pa: item.product.pa,
          activeUntil: item.activeUntil,
          lastUsedAt: item.lastUsedAt,
          isOnCooldown: item.isOnCooldown,
          effects: allEffects,
          instantEffects: item.product.instantEffects,
          passiveEffects: item.product.passiveEffects,
          effectsList:
            allEffects.length > 0 ? allEffects : ['Sin efectos especiales'],
        },
      };
    });
  }

  getUsageTypeForFilter(usageType: string): string {
    if (usageType === 'CONSUMABLE') return 'CONSUMABLE';
    if (usageType === 'REUSABLE') return 'REUSABLE';
    return 'EQUIPMENT';
  }

  onLoadMore(event: { page: number; pageSize: number }): void {
    const nextPage = this.currentPage + 1;
    if (nextPage < this.totalPages && !this.isLoading)
      this.loadInventory(nextPage);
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
          case 'usageType':
            processedFilters.usageTypes = valuesArray;
            break;
          case 'equipped':
            processedFilters.equipped = valuesArray[0] === 'true';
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

  onItemSelect(item: any): void {
    this.viewDetails(item.data);
  }

  onFavoriteToggle(item: any): void {
    console.log('Favorite toggled:', item);
  }

  onViewItem(item: any): void {
    this.viewDetails(item.data, true);
  }

  onDeleteItem(item: any): void {
    if (confirm(`¿Eliminar "${item.title}" del inventario?`)) {
      this.onProductDeleted(item);
    }
  }

  onCustomAction(event: { action: any; item: any }): void {
    console.log(
      'Custom action:',
      event.action.id,
      event.action.quantity,
      event.item,
    );
    this.isDisabled = this.canOpen();
    switch (event.action.id) {
      case 'Estudiar':
        this.cursosList = this.cursosListBackup
        this.showModal = true;
        this.snack.message = 'Estudiar';
        this.snack.title = 'Estudiar';
        break;
      case 'Asistir clase online':
        this.showModal = true;
        const allowedTrainingIds = [104, 105, 106, 107];

  // Filtrar cursos que tengan originalData y cuyo trainingId esté en la lista permitida
        this.cursosList = this.cursosList.filter((course:any) =>
          course.originalData &&
          !allowedTrainingIds.includes(course.originalData.trainingId)
        );
        this.snack.message = 'Asistir clase online';
        this.snack.title = 'Asistir clase online';
        break;
      case 'Buscar información':
        this.showModal = true;
        this.snack.message = 'Buscar información';
        this.snack.title = 'Buscar información';
        break;
      case 'Buscar empleo':
        this.showModal = true;
        this.snack.message = 'Buscar empleo';
        this.snack.title = 'Buscar empleo';
        break;
      case 'Ver tutoriales':
        this.showModal = true;
        this.snack.message = 'Ver tutoriales';
        this.snack.title = 'Ver tutoriales';
        break;
      default:
        this.showModal = true;
        this.snack.message = 'default';
        this.snack.title = 'default';
        break;
    }
    // if (event.action.id === 'useQuantity') {
    //   const quantity = event.action.quantity;
    //   const inventoryItem = this.items.find((i) => i.id === event.item.id);

    //   if (inventoryItem) {
    //     if (inventoryItem.quantity < quantity) {
    //       this.snack.message = `No tienes suficientes unidades. Solo tienes ${inventoryItem.quantity}.`;
    //       this.snack.title = 'Cantidad insuficiente';
    //       this.showSaveNotification = true;
    //       setTimeout(() => (this.showSaveNotification = false), 3000);
    //       return;
    //     }

    //     if (inventoryItem.product.category === 'TECNOLOGIA') {
    //       this.pendingUseItem = inventoryItem;
    //       this.pendingUseQuantity = quantity;
    //       this.modalTitle = 'Confirmar uso';
    //       this.modalMessage = `¿Estás seguro de que quieres usar ${quantity}x "${inventoryItem.product.name}"? Este producto podría tener efectos importantes.`;
    //       this.modalConfirmText = 'Sí, usar';
    //       this.modalCancelText = 'Cancelar';
    //       this.showModal = true;
    //     } else {
    //       this.executeUseProduct(inventoryItem, quantity);
    //     }
    //   }
    // }
  }
canOpen(): boolean {
    const energy = this.character?.stats?.energy ?? 0;
    const stress = this.character?.stats?.stress ?? 0;
    return this.pa < 2 || energy < 10 || stress > 90 ;
  }
  private executeUseProduct(
    inventoryItem: InventoryEntry,
    quantity: number,
  ): void {
    const url = `${INVENTORY_ENDPOINT}/use/${this.characterId}/${inventoryItem.id}?quantity=${quantity}`;
    this.baseService
      .postItem(url, {})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: any) => {
          this.snack.message = `${response.message}`;
          this.snack.title = 'Uso exitoso';
          this.showSaveNotification = true;
          if (response?.effects) this.snack.message += `: ${response.effects}`;
          this.userService.reloadData()
          this.refreshData();
          setTimeout(() => (this.showSaveNotification = false), 3000);
        },
        error: (error) => {
          console.error('Error al usar producto:', error);
          this.snack.message = `Error al usar ${inventoryItem.product.name}`;
          this.snack.title = 'Error';
          this.showSaveNotification = true;
          setTimeout(() => (this.showSaveNotification = false), 3000);
        },
      });
  }

  useProductFromAction(item: any): void {
    const inventoryItem = this.items.find((i) => i.id === item.id);
    if (!inventoryItem) return;

    if (inventoryItem.product.category === 'TECNOLOGIA') {
      this.pendingUseItem = inventoryItem;
      this.pendingUseQuantity = 1;
      this.modalTitle = 'Confirmar uso';
      this.modalMessage = `¿Estás seguro de que quieres usar "${inventoryItem.product.name}"? Este producto podría tener efectos importantes.`;
      this.modalConfirmText = 'Sí, usar';
      this.modalCancelText = 'Cancelar';
      this.showModal = true;
    } else {
      this.executeUseProduct(inventoryItem, 1);
    }
  }

  onModalConfirm(): void {
    if (this.courseSelect) {
      switch (this.snack.title) {
        case 'Estudiar':
          this.actionsProgress = {
            title: `Estudiar ${this.courseSelect.trainingName}`,
            subtitle: this.courseSelect.trainingName,
            icon: 'school',
          };
          this.onStudy(this.courseSelect);
          break;
        case 'Asistir clase online':
          this.actionsProgress = {
            title: 'Asistir clase online',
            subtitle: this.courseSelect.name,
            icon: 'school',
          };

          this.asistir(this.courseSelect);

          break;
        case 'Buscar información':
          break;
        case 'Buscar empleo':
          break;
        case 'Ver tutoriales':
          break;
        default:
          break;
      }

      this.pendingUseItem = null;
      this.pendingUseQuantity = 1;
    }
    this.courseSelect = null
    this.cursoForm.get('curso')?.setValue(null)
    this.showModal = false;
  }

  onModalCancel(): void {
    this.pendingUseItem = null;
    this.pendingUseQuantity = 1;
    this.showModal = false;
  }

  onModalClose(): void {
    this.pendingUseItem = null;
    this.pendingUseQuantity = 1;
    this.showModal = false;
  }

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

  getRarityColor(rarity: string): string {
    const colors: Record<string, string> = {
      COMMON: 'text-gray-400',
      UNCOMMON: 'text-green-400',
      RARE: 'text-blue-400',
      EPIC: 'text-purple-400',
      LEGENDARY: 'text-orange-400',
      MYTHIC: 'text-red-400',
    };
    return colors[rarity] || 'text-gray-400';
  }

  getUsageTypeLabel(usageType: string): string {
    const labels: Record<string, string> = {
      CONSUMABLE: 'Consumible',
      REUSABLE: 'Reutilizable',
      SUBSCRIPTION: 'Suscripción',
      EQUIPMENT: 'Equipo',
    };
    return labels[usageType] || usageType;
  }

  viewDetails(item: InventoryEntry, show: boolean = false): void {
    this.selectedItem = item;
    this.selectedProduct = item.product;
    this.showDetails = show;
  }

  onModalClosed(): void {
    this.showDetails = false;
    this.selectedItem = null;
    this.selectedProduct = null;
    this.refreshData();
  }

  onUseProduct(product: any): void {
    const item = this.items.find((i) => i.product.id === product.id);
    if (item && item.id) this.executeUseProduct(item, 1);
  }

  onProductSold(product: any): void {
    const item = this.items.find((i) => i.product.id === product.id);
    if (item && item.id) {
      const url = `${INVENTORY_ENDPOINT}/sell/${item.id}/${this.characterId}`;
      this.baseService
        .postItem(url, {})
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.snack.message = `${product.name} vendido correctamente`;
            this.snack.title = 'Venta exitosa';
            this.showSaveNotification = true;
            this.refreshData();
            setTimeout(() => (this.showSaveNotification = false), 3000);
          },
          error: (error) => console.error('Error al vender producto:', error),
        });
    }
  }

  onProductDeleted(product: any): void {
    const item = this.items.find((i) => i.product.id === product.id);
    // Código comentado para eliminar productos
  }

  equipProduct(item: any): void {
    const inventoryItem = this.items.find((i) => i.id === item.id);
    if (!inventoryItem?.id) return;
    this.isLoading = true;
    const url = `${INVENTORY_ENDPOINT}/equip/${inventoryItem.id}/${this.characterId}`;
    this.baseService
      .postItem(url, {})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snack.message = `${inventoryItem.product.name} equipado correctamente`;
          this.snack.title = 'Equipado';
          this.showSaveNotification = true;
          this.refreshData();
          this.isLoading = false;
          setTimeout(() => (this.showSaveNotification = false), 3000);
        },
        error: (error) => {
          console.error('Error al equipar producto:', error);
          this.isLoading = false;
        },
      });
  }

  unequipProduct(item: any): void {
    const inventoryItem = this.items.find((i) => i.id === item.id);
    if (!inventoryItem?.id) return;
    this.isLoading = true;
    const url = `${INVENTORY_ENDPOINT}/unequip/${inventoryItem.id}/${this.characterId}`;
    this.baseService
      .postItem(url, {})
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.snack.message = `${inventoryItem.product.name} desequipado correctamente`;
          this.snack.title = 'Desequipado';
          this.showSaveNotification = true;
          this.refreshData();
          this.isLoading = false;
          setTimeout(() => (this.showSaveNotification = false), 3000);
        },
        error: (error) => {
          console.error('Error al desequipar producto:', error);
          this.isLoading = false;
        },
      });
  }

  onStudy(trainning: any): void {
    this.isLoadingStudy = true;
    const url = `${endpoint}trainer/${trainning.id}/study`;
    this.baseService.putItem(url, {}).subscribe(
      (response: any) => {
        this.snack.message = this.translateService.translate(
          'education.notification.studied',
          { name: 'this.formation.name' },
        );
        this.snack.title = this.translateService.translate(
          'education.notification.studiedTitle',
        );
        this.userService.reloadData();
        this.showSaveNotification = true;
        setTimeout(() => {
          this.isLoadingStudy = false;
        }, 1000);
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
      },
      (error) => {
        console.error('Error al estudiar', error);
        this.isLoadingStudy = false;
        this.snack.message =
          this.translateService.translate('errors.studyFailed');
        this.snack.title = this.translateService.translate('common.error');
        this.showSaveNotification = true;
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
      },
    );
  }
  async asistir(training: any): Promise<void> {
    this.isLoading = true;
    this.isLoadingStudy = true;
    this.baseService
      .putItem(`${endpoint}trainer/assist/${training.id}`, {
        ...this.courseSelect,
      })
      .subscribe(
        (response) => {
          this.snack.message = this.translateService.translate(
            'education.notification.attended',
            { name: '' },
          );
          this.snack.title = this.translateService.translate(
            'education.notification.attendedTitle',
          );
          this.userService.reloadData();
          this.showSaveNotification = true;
          setTimeout(() => {
          this.isLoadingStudy = false;
        }, 1000);
          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
          this.isLoading = false;

        },
        (error) => {
          console.error('Error al registrar asistencia', error);
          this.isLoading = false;
          this.snack.message = this.translateService.translate(
            'errors.attendanceFailed',
          );
          this.snack.title = this.translateService.translate('common.error');
          this.showSaveNotification = true;
          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
        },
      );
  }
  // Agrega estas propiedades
  searchCourseTerm: string = '';
  filteredCoursesList: any[] = [];
  isLoadingCourses: boolean = false;

  // Agrega estos métodos
  filterCourses(): void {
    let filtered = [...this.cursosList];

    if (this.searchCourseTerm) {
      const term = this.searchCourseTerm.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.nombre.toLowerCase().includes(term) ||
          course.instructor?.toLowerCase().includes(term),
      );
    }

    this.filteredCoursesList = filtered;
  }

  toggleCourse(courseId: string): void {
    const currentValue = this.cursoForm.get('curso')?.value;

    if (currentValue === courseId) {
      // Si ya está seleccionado, lo deseleccionamos
      this.cursoForm.patchValue({ curso: '' });
    } else {
      // Si no está seleccionado, lo seleccionamos
      this.cursoForm.patchValue({ curso: courseId });
    }
  }

  isSelected(courseId: string): boolean {
    return this.cursoForm.get('curso')?.value === courseId;
  }

  getLevelClass(level: string): string {
    switch (level?.toLowerCase()) {
      case 'principiante':
        return 'info';
      case 'intermedio':
        return 'warning';
      case 'avanzado':
        return 'success';
      default:
        return 'info';
    }
  }

  // Actualiza loadCursosFromEducation

  // Método para seleccionar curso al hacer clic en el card
  selectCourse(courseId: any): void {
    const currentValue = this.cursoForm.get('curso')?.value;
    this.courseSelect = courseId.originalData;
    if (currentValue === courseId.id) {
      // Si ya está seleccionado, lo deseleccionamos
      this.cursoForm.patchValue({ curso: '' });
    } else {
      // Si no está seleccionado, lo seleccionamos
      this.cursoForm.patchValue({ curso: courseId.id });
    }
  }

  logs: ActionLog[] = [];
  isProcessing = true;
  isCompleted = false;
  isCancelled = false;
  progressPercentage = 0;

  // Agregar un log
  addLog(type: 'info' | 'success' | 'warning' | 'error', message: string) {
    this.logs.push({
      timestamp: this.userService.system.actualityAt,
      type,
      message,
    });
  }
}
