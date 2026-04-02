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
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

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
          this.selectedResourceData = this.notifications.length > 0 ? this.notifications[this.notifications.length] : null;
        } else {
          this.notifications = [...this.notifications, ...resp.notifications];
        }
                  this.selectedResourceData = this.notifications.length > 0 ? this.notifications[this.notifications.length] : null;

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
          this.selectedResourceData = this.mapperResourceTypeToEndpoint(resourceType, data);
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

  private mapperResourceTypeToEndpoint(resourceType: string, data:any) {
    switch (resourceType) {
      case 'USER':
        return data.persons;
      case 'COURSE':
        return data.persons.education[data.persons.education.length - 1];
      case 'PRODUCT':
        return data;
      case 'JOBS':
        return data.persons.jobs[0];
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
        url = `${environment.baseUrlSpring}courses/${resourceId}`;
        break;
      case 'PRODUCT':
        url = `${environment.baseUrlSpring}products/${resourceId}`;
        break;
      case 'JOBS':
        url = `${environment.baseUrlSpring}users/fulluser/${resourceId}`;
        break;
      default:
        throw new Error(`Unsupported resource type: ${resourceType}`);
    }
    const urlNotification = `${endpoint}read/${this.selectedNotification.id}`;
    this.baseService.putItem(urlNotification, {}).subscribe({
      next: () => { },
      error: (err) => console.error('Error marking notification as read', err),
    });
    this.getNotifications();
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
    console.log('Marcar como leída', notification);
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
    const account = this.character?.accounts?.find((acc) => acc.id === accountId);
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
}
