import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Character } from '../../core/interfaces';
import { UserService } from '../../models/services/users/users.service';
import { BaseService } from '../../models/services/base/base-service.service';
import { environment } from '../../../enviroments/environment';
import { Router } from '@angular/router';
import { TranslatePipe } from '../../core/pipes';
import { I18nService } from '../../core/services/i18n.service';
import { Subject, takeUntil } from 'rxjs';
const endpoint = environment.baseUrlSpring + 'notifications/';

@Component({
  selector: 'app-notifications-admin',
  standalone: true,
  imports: [CommonModule],
  providers: [TranslatePipe],
  templateUrl: './notifications-admin.component.html',
  styleUrls: ['./notifications-admin.component.scss'],
})
export class NotificationsAdminComponent implements OnInit, OnDestroy {
  @Input() character!: Character | null;

  private destroy$ = new Subject<void>();

  // Datos de notificaciones
  notifications: any[] = [];
  totalItems = 0;
  pageSelect = 0;
  itemsPerPage = 10;
  loading = false;

  // Notificación seleccionada y su recurso asociado
  selectedNotification: any = null;
  selectedResourceData: any = null;
  loadingDetails = false;

  // Otras propiedades originales (se mantienen por si se usan en otros lugares)
  financialSummary = {
    totalBalance: 0,
    totalMonthlyIncome: 0,
    totalMonthlyExpenses: 0,
    netMonthlyBalance: 0,
    totalSavings: 0,
    totalDebt: 0,
    accountsCount: 0,
  };
  Math = Math;
  incomes = 0;
  expenses = 0;
  balance = 0;
  isTransactionsExpanded = false;
  isLoading = false;
  showSaveNotification = false;
  row: any = {};

  destino: string = 'Casa';
  origen: string = 'Casa';
  loadSendLocation: boolean = true;

  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private router: Router,
    public i18nService: I18nService,
    public translatePipe: TranslatePipe,
  ) {}

  ngOnInit(): void {
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons ?? null;
        if (this.character) {
          this.getNotifications();
        }
      });
      this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((system) => {
        if (system && system.origen !== this.destino) {
          this.updateSystemOriginManual(this.destino);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
updateSystemOriginManual(destination: string): void {
    const currentSystem = this.userService.system;

    if (!currentSystem || !currentSystem.id) {
      console.error('❌ No se encontró el sistema o el ID');
      //this.loadSendLocation = false;
      return;
    }

    // Fecha/hora actual
    const actualityAt = this.userService.system?.actualityAt
      ? this.userService.system?.actualityAt
      : new Date();

    // 🔥 URL CORRECTA: /{id}/{pa}/{destino}
    const url = `${endpoint}/${currentSystem.id}/${this.userService.system.origen}/${encodeURIComponent(destination)}`;


    this.baseService.putItem(url, actualityAt).subscribe({
      next: (response: any) => {
        const updatedSystem = { ...currentSystem, origen: this.destino };
        this.userService.system = updatedSystem;
        // Actualizar el sistema localmente
        // const updatedSystem = { ...currentSystem, origen: destination};
        // this.userService.system = updatedSystem;
        this.userService.reloadData(); // Asegura que el sidebar y otros componentes se actualicen
        setTimeout(() => {
          this.loadSendLocation = false;
        }, 1000);
      },
      error: (error: any) => {
        console.error('❌ Error al actualizar sistema:', error);
        this.loadSendLocation = false;
      },
    });
  }
  // ==================== CARGA DE NOTIFICACIONES ====================
  // ==================== CARGA DE NOTIFICACIONES ====================
  getNotifications(): void {
    if (!this.character?.id) {
      this.loading = false;
      return;
    }
    const url = `${endpoint}user/${this.character.id}?page=${this.pageSelect}&size=${this.itemsPerPage}`;
    this.loading = true;
    this.baseService.getItems(url).subscribe({
      next: (resp: any) => {
        if (this.pageSelect === 0) {
          this.notifications = resp.notifications;

          // ✅ SELECCIONAR LA ÚLTIMA NOTIFICACIÓN (más reciente)
          if (this.notifications.length > 0 && !this.selectedNotification) {
            // Ordenar por fecha descendente (más reciente primero)
            const sortedNotifications = [...this.notifications].sort(
              (a, b) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            );
            const lastNotification = sortedNotifications[0]; // La más reciente
            this.selectNotification(lastNotification);
          }
        } else {
          this.notifications = [...this.notifications, ...resp.notifications];
        }

        this.totalItems = resp.totalItems;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error loading notifications', error);
        this.loading = false;
      },
    });
  }

  loadMore(): void {
    if (this.notifications.length < this.totalItems) {
      this.pageSelect++;
      this.getNotifications();
    }
  }

  // ==================== SELECCIÓN DE NOTIFICACIÓN ====================
  selectNotification(notification: any): void {
    this.selectedNotification = notification;
    this.selectedResourceData = null;
    this.loadingDetails = true;

    const resourceType = notification.resourceType;
    const resourceId = notification.resourceId;

    if (resourceType && resourceId) {
      this.loadResourceData(resourceType, resourceId).subscribe({
        next: (data: any) => {
          this.selectedResourceData = this.mapperResourceTypeToEndpoint(
            resourceType,
            data,
          );
          this.loadingDetails = false;
        },
        error: (err) => {
          console.error(`Error loading ${resourceType} details`, err);
          this.loadingDetails = false;
        },
      });
    } else {
      this.loadingDetails = false;
    }
  }

  private mapperResourceTypeToEndpoint(resourceType: string, data: any) {
    switch (resourceType) {
      case 'USER':
        return data.persons;
      case 'COURSE':
        return data.persons?.education?.[data.persons.education.length - 1];
      case 'PRODUCT':
        return data;
      case 'JOBS':
        // Para JOBS, data es la aplicación (JobApplicationDTO)
        return {
          id: data.id,
          title: data.positionTitle,
          companyName: data.companyName,
          matchScore: data.matchScore,
          status: data.status,
          stage: data.stage,
          appliedAt: data.appliedAt,
          salary: data.salary,
          location: data.location,
        };
      default:
        return data;
    }
  }
  private loadResourceData(resourceType: string, resourceId: number) {
    let url = '';
    switch (resourceType) {
      case 'USER':
        url = `${environment.baseUrlSpring}users/fulluser/${resourceId}`;
        break;
      case 'COURSE':
        url = `${environment.baseUrlSpring}formations/${resourceId}`;
        break;
      case 'PRODUCT':
        url = `${environment.baseUrlSpring}products/${resourceId}`;
        break;
      case 'JOBS':
        // Cargar los datos de la aplicación/vacante
        url = `${environment.baseUrlSpring}job-applications/${resourceId}`;
        break;
      default:
        throw new Error(`Unsupported resource type: ${resourceType}`);
    }

    // Marcar como leída
    const urlNotification = `${endpoint}read/${this.selectedNotification.id}`;
    this.baseService.putItem(urlNotification, {}).subscribe({
      next: () => {
        // Actualizar la lista para que refleje que está leída
        this.getNotifications();
      },
      error: (err) => console.error('Error marking notification as read', err),
    });

    return this.baseService.getItems(url);
  }

  // ==================== MÉTODOS AUXILIARES ====================
  formatDate(date: string): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  getIconForTitle(title: string): string {
    const iconMap: Record<string, string> = {
      habitacion: 'bed',
      habitación: 'bed',
      cama: 'bed',
      alquiler: 'home',
      renta: 'home',
      hipoteca: 'home',
      supermercado: 'shopping_cart',
      compra: 'shopping_cart',
      mercado: 'shopping_cart',
      restaurante: 'restaurant',
      comida: 'restaurant',
      cena: 'restaurant',
      almuerzo: 'restaurant',
      desayuno: 'restaurant',
      alimentación: 'restaurant',
      'formación profesional': 'school',
      bachillerato: 'school',
      gasolina: 'local_gas_station',
      combustible: 'local_gas_station',
      transporte: 'directions_bus',
      bus: 'directions_bus',
      autobús: 'directions_bus',
      metro: 'directions_subway',
      taxi: 'local_taxi',
      uber: 'local_taxi',
      gym: 'fitness_center',
      deporte: 'sports_soccer',
      salud: 'local_hospital',
      médico: 'local_hospital',
      farmacia: 'local_pharmacy',
      escuela: 'school',
      universidad: 'school',
      curso: 'school',
      libros: 'menu_book',
      internet: 'wifi',
      teléfono: 'phone',
      móvil: 'smartphone',
      electricidad: 'bolt',
      agua: 'water_drop',
      gas: 'local_fire_department',
      salario: 'payments',
      nómina: 'payments',
      sueldo: 'payments',
      bonus: 'redeem',
      bono: 'redeem',
      ayuda: 'payments',
    };
    const lowerTitle = title.toLowerCase();
    for (const [keyword, icon] of Object.entries(iconMap)) {
      if (lowerTitle.includes(keyword)) return icon;
    }
    return 'receipt';
  }

  markAsRead(notification: any): void {
    // Aquí implementar la llamada al endpoint real
    // Ejemplo: this.baseService.put(`${endpoint}read/${notification.id}`, {});
  }

  // ==================== MÉTODOS ORIGINALES (se mantienen por compatibilidad) ====================
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  getTransactionsForAccount(accountId: number): any[] {
    const account = this.character?.accounts?.find(
      (acc) => acc.id === accountId,
    );
    return account ? account.transactions || [] : [];
  }

  toggleTransactions(): void {
    this.isTransactionsExpanded = !this.isTransactionsExpanded;
  }
  goToUserProfile() {
    if (this.selectedResourceData?.id) {
      this.router.navigate(['/profile']);
    }
  }
  goToProduct() {
    if (this.selectedResourceData?.id) {
      this.router.navigate(['/products', this.selectedResourceData.id]);
    }
  }
  goToCourse() {
    if (this.selectedResourceData?.id) {
      this.router.navigate(['/courses', this.selectedResourceData.id]);
    }
  }
  goToJob() {
    if (this.selectedResourceData?.id) {
      this.router.navigate(['/jobs', this.selectedResourceData.id]);
    }
  }
  /**
   * Verifica si es un evento conocido de COURSE
   */
  isKnownCourseEvent(eventType: string): boolean {
    const knownEvents = [
      'EXAM_PASSED',
      'COURSE_COMPLETED',
      'SCHOLARSHIP_APPROVED',
      'SCHOLARSHIP_APPLIED',
      'NEW_COURSE',
    ];
    return knownEvents.includes(eventType);
  }

  /**
   * Obtiene el icono según el tipo de evento
   */
  getIconForEventType(eventType: string, resourceType: string): string {
    const iconMap: Record<string, string> = {
      // Course events
      EXAM_PASSED: 'check_circle',
      EXAM_FAILED: 'cancel',
      COURSE_COMPLETED: 'school',
      NEW_COURSE: 'new_releases',
      COURSE_ENROLLMENT: 'play_circle',

      // Scholarship events
      SCHOLARSHIP_APPROVED: 'emoji_events',
      SCHOLARSHIP_REJECTED: 'cancel',
      SCHOLARSHIP_APPLIED: 'send',

      // Job events
      JOB_OFFER: 'work',
      JOB_APPLICATION_ACCEPTED: 'check_circle',
      JOB_APPLICATION_REJECTED: 'cancel',

      // General
      WELCOME: 'waving_hand',
      ACHIEVEMENT_UNLOCKED: 'stars',
      LEVEL_UP: 'trending_up',
    };

    if (eventType && iconMap[eventType]) {
      return iconMap[eventType];
    }

    // Fallback por resourceType
    const resourceIcons: Record<string, string> = {
      USER: 'person',
      COURSE: 'school',
      PRODUCT: 'shopping_bag',
      JOBS: 'work',
    };

    return resourceIcons[resourceType] || 'notifications';
  }

  /**
   * Navegar a beca
   */
  goToScholarship(): void {
    if (this.selectedResourceData?.id) {
      this.router.navigate(['/scholarships', this.selectedResourceData.id]);
    }
  }

  /**
   * Navegar a finanzas
   */
  goToFinances(): void {
    this.router.navigate(['/profile/finances']);
  }

  searchTerm = '';
  filteredNotifications: any[] = [];
  isDarkMode = false;

  // Formato de tiempo relativo
  formatTimeAgo(date: string): string {
    if (!date) return '-';
    const now = new Date();
    const past = new Date(date);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Ahora';
    if (diffMins < 60) return `${diffMins} min`;
    if (diffHours < 24) return `${diffHours} h`;
    if (diffDays < 7) return `${diffDays} d`;
    return past.toLocaleDateString();
  }

  // Agrupar notificaciones por fecha
  get groupedNotifications(): { label: string; notifications: any[] }[] {
    const groups: Record<string, any[]> = {};

    this.filteredNotifications.forEach((notif) => {
      const date = new Date(notif.createdAt);
      const today = new Date();
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);

      let label: string;
      if (date.toDateString() === today.toDateString()) {
        label = 'Hoy';
      } else if (date.toDateString() === yesterday.toDateString()) {
        label = 'Ayer';
      } else if (date.getTime() > today.getTime() - 7 * 86400000) {
        label = 'Esta semana';
      } else {
        label = 'Anterior';
      }

      if (!groups[label]) groups[label] = [];
      groups[label].push(notif);
    });

    return Object.entries(groups).map(([label, notifications]) => ({
      label,
      notifications,
    }));
  }

  // Filtrar notificaciones
  filterNotifications(): void {
    if (!this.searchTerm.trim()) {
      this.filteredNotifications = [...this.notifications];
    } else {
      const term = this.searchTerm.toLowerCase();
      this.filteredNotifications = this.notifications.filter(
        (n) =>
          n.title?.toLowerCase().includes(term) ||
          n.message?.toLowerCase().includes(term) ||
          n.resourceType?.toLowerCase().includes(term),
      );
    }
  }

  // Badge por resourceType
  getResourceTypeBadgeClass(resourceType: string): string {
    const classes: Record<string, string> = {
      USER: 'bg-purple-100 text-purple-600 dark:bg-purple-900/30 dark:text-purple-400',
      COURSE:
        'bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400',
      PRODUCT:
        'bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400',
      JOBS: 'bg-orange-100 text-orange-600 dark:bg-orange-900/30 dark:text-orange-400',
    };
    return (
      classes[resourceType] ||
      'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
    );
  }

  // Detectar modo oscuro
  detectDarkMode(): void {
    this.isDarkMode = document.documentElement.classList.contains('dark');
    // O si usas un servicio:
    // this.isDarkMode = this.themeService.isDarkMode();
  }

  // Obtener icono según el estado del trabajo
  getIconForJobStatus(notification: any): string {
    const title = notification.title || '';
    if (title.includes('aceptada') || title.includes('Buenas')) {
      return 'check_circle';
    }
    if (title.includes('seleccionada') || title.includes('Actualización')) {
      return 'cancel';
    }
    return 'work';
  }

  // Obtener icono según el status
  getStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      PENDING: 'pending',
      INTERVIEW_SCHEDULED: 'event',
      ACCEPTED: 'check_circle',
      REJECTED: 'cancel',
    };
    return icons[status] || 'info';
  }

  // Traducir status
  translateStatus(status: string): string {
    const translations: Record<string, string> = {
      PENDING: 'Pendiente',
      INTERVIEW_SCHEDULED: 'Entrevista programada',
      ACCEPTED: 'Aceptada',
      REJECTED: 'Rechazada',
    };
    return translations[status] || status;
  }

  // Obtener metadata como objeto
  getMetadataObject(): any {
    if (this.selectedNotification?.metadata) {
      try {
        return JSON.parse(this.selectedNotification.metadata);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // Obtener salario desde metadata (si está disponible)
  getSalaryFromMetadata(): number | null {
    // Aquí puedes obtener el salario desde el resourceData si tu API lo devuelve
    return this.selectedResourceData?.salary || null;
  }

  // Obtener ubicación desde metadata
  getLocationFromMetadata(): string | null {
    return this.selectedResourceData?.location || null;
  }

  // Navegar a la aplicación de trabajo
  goToJobApplication(): void {
    const metadata = this.getMetadataObject();
    if (metadata?.applicationId) {
      this.router.navigate(['/jobsearch', metadata.vacancyId]);
    } else if (this.selectedResourceData?.id) {
      this.router.navigate(['/jobsearch', this.selectedResourceData.id]);
    } else {
      this.router.navigate(['/jsearch-jobsbs']);
    }
  }

  // Navegar a búsqueda de empleos
  goToJobSearch(): void {
    this.router.navigate(['/search-jobs']);
  }

  // Métodos para IRPF
getIconForTaxEvent(eventType: string): string {
  switch (eventType) {
    case 'TAX_REFUND': return 'currency_exchange';
    case 'TAX_PAYMENT': return 'payments';
    case 'TAX_NEUTRAL': return 'check_circle';
    case 'TAX_DEADLINE_REMINDER': return 'event_available';
    default: return 'request_quote';
  }
}

getTaxStatusIcon(status: string): string {
  switch (status) {
    case 'COMPLETED': return 'check_circle';
    case 'SUBMITTED': return 'schedule';
    case 'PENDING': return 'pending';
    case 'OVERDUE': return 'warning';
    default: return 'info';
  }
}

getTaxStatusText(status: string): string {
  switch (status) {
    case 'COMPLETED': return 'Completada';
    case 'SUBMITTED': return 'Presentada';
    case 'PENDING': return 'Pendiente';
    case 'OVERDUE': return 'Vencida';
    default: return status;
  }
}

// Navegación
goToTaxDeclaration(): void {
  // Navegar a la página de declaración
  this.router.navigate(['/tax/declaration', this.selectedResourceData?.id]);
}

goToTaxPayment(): void {
  // Navegar a la página de pago
  this.router.navigate(['/tax/payment', this.selectedResourceData?.id]);
}

goToTaxFiling(): void {
  // Navegar a la página de presentación
  this.router.navigate(['/tax/filing', this.selectedResourceData?.year]);
}
}
