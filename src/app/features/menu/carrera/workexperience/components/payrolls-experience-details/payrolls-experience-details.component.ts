import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import { CommonModule } from '@angular/common';
import { I18nService } from '../../../../../../core/services/i18n.service';
import { BaseService } from './../../../../../../models/services/base/base-service.service';
import { UserService } from './../../../../../../models/services/users/users.service';
import { environment } from '../../../../../../../enviroments/environment';
import { TableAction, TableColumn, TableComponent, TableConfig } from "../../../../../../shared/table/table.component";
import { SnackbarComponent } from '../../../../../../shared/snackbar/snackbar.component';

const endpoint = environment.baseUrlSpring + 'payrolls';

@Component({
  selector: 'app-payrolls-experience-details',
  standalone: true,
  imports: [CommonModule, TableComponent, SnackbarComponent],
  templateUrl: './payrolls-experience-details.component.html',
  styleUrl: './payrolls-experience-details.component.scss',
})
export class PayrollsExperienceDetailsComponent implements OnInit, OnDestroy {
  @Input() character!: any;
  @Input() job!: any;

  // ==================== ESTADO ====================
  private destroy$ = new Subject<void>();
  payrolls: any[] = [];
  isLoading = false;
  totalItems = 0;
  currentPage = 0;
  pageSize = 10;
  sortBy = '';
  sortDir = 'asc';
  searchKeyword = '';
  backendFilters: any = {};

  // ==================== VISTA ====================
  showDetail = false;
  selectedPayroll: any = null;

  // ==================== CONFIGURACIÓN TABLA ====================
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;

  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private translateService: I18nService,
  ) {
    this.config = {
      viewMode: 'table',
      itemsPerPage: 50,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }

  // ==================== CICLO DE VIDA ====================

  ngOnInit(): void {
    this.initColumns();

    if (this.character?.id) {
      this.loadPayrolls();
    }

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: any) => {
        if (user?.persons?.id) {
          this.character = user.persons;
          this.loadPayrolls();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ==================== INICIALIZACIÓN ====================

  private initColumns(): void {
    this.columns = [
      {
        key: 'period',
        label: this.translateService.translate('payrolls.columns.period'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '150px',
        align: 'center',
        render: (_, row) => this.formatPeriod(row.periodStart, row.periodEnd),
      },
      {
        key: 'companyName',
        label: this.translateService.translate('payrolls.columns.company'),
        type: 'text',
        sortable: true,
        filterable: false,
        width: '160px',
        align: 'left',
      },
      {
        key: 'jobTitle',
        label: this.translateService.translate('payrolls.columns.jobTitle'),
        type: 'text',
        sortable: true,
        filterable: false,
        width: '180px',
        align: 'left',
      },
      {
        key: 'baseSalary',
        label: this.translateService.translate('payrolls.columns.baseSalary'),
        type: 'number',
        sortable: true,
        filterable: false,
        width: '120px',
        align: 'right',
        render: (value) => this.formatCurrency(value),
      },
      {
        key: 'bonus',
        label: this.translateService.translate('payrolls.columns.bonus'),
        type: 'number',
        sortable: true,
        filterable: false,
        width: '100px',
        align: 'right',
        render: (value) => this.formatCurrency(value),
      },
      {
        key: 'daysWorked',
        label: this.translateService.translate('payrolls.columns.daysWorked'),
        type: 'number',
        sortable: true,
        filterable: false,
        width: '100px',
        align: 'center',
        render: (value) => `${value || 0} días`,
      },
    ];
  }

  // ==================== CARGA DE DATOS ====================

  // payrolls-experience-details.component.ts

loadPayrolls(page: number = 0): void {
    this.isLoading = true;
    this.currentPage = page;

    // URL correcta para POST
    const url = `${endpoint}/search/character/${this.character?.id}/job/${this.job?.id}`;

    // Construir el body de la petición
    const requestBody: any = {
        page: page,
        size: this.pageSize,
        sortBy: this.sortBy || "periodStart",
        sortDir: this.sortDir || "desc"
    };

    // Añadir filtro de período si existe (desde el filtro de la tabla)
    if (this.backendFilters?.period && this.backendFilters.period.length > 0) {
        requestBody.period = this.backendFilters.period[0];
    }

    // Añadir búsqueda global si existe
    if (this.searchKeyword) {
        requestBody.searchTerm = this.searchKeyword;
    }

    console.log('Enviando petición:', url, requestBody);

    this.baseService.postItem(url, requestBody).subscribe({
        next: (response: any) => {
            console.log('Respuesta recibida:', response);

            let payrollsList: any[] = [];
            if (Array.isArray(response.payrolls)) {
                payrollsList = response.payrolls;
                this.totalItems = response.payrolls.length;
            } else if (response.content) {
                payrollsList = response.content;
                this.totalItems = response.totalElements || response.totalItems || payrollsList.length;
            } else if (response.payrolls) {
                payrollsList = response.payrolls;
                this.totalItems = response.totalItems || payrollsList.length;
            } else {
                payrollsList = response;
                this.totalItems = response.length || 0;
            }

            if (page === 0) {
                this.payrolls = payrollsList;
            } else {
                this.payrolls = [...this.payrolls, ...payrollsList];
            }

            this.isLoading = false;
        },
        error: (error) => {
            console.error('Error al cargar nóminas:', error);
            this.isLoading = false;
            this.payrolls = [];
            this.totalItems = 0;
        },
    });
}

  // ==================== EVENTOS DE LA TABLA ====================

  onRowClick(row: any): void {
    this.selectedPayroll = row;
    this.showDetail = true;
  }

  onActionClick(event: { action: TableAction; row: any }): void {
    if (event.action.id === 'view') {
      this.selectedPayroll = event.row;
      this.showDetail = true;
    }
  }

  closeDetail(): void {
    this.showDetail = false;
    this.selectedPayroll = null;
  }

  onLoadMore(): void {
    const nextPage = this.currentPage + 1;
    if (nextPage * this.pageSize < this.totalItems) {
      this.loadPayrolls(nextPage);
    }
  }

  onSelectionChange(selectedRows: any[]): void {
    console.log('Filas seleccionadas:', selectedRows.length);
  }

  onBulkAction(_selectedIds: any[]): void {
    console.log('Acción masiva en nóminas:', _selectedIds);
  }

  onPlusData(_selectedIds: any): void {
    this.loadPayrolls(this.currentPage + 1);
  }

  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.loadPayrolls(0);
  }

  onBackendFilter(event: any): void {
    console.log('Filtros recibidos:', event);

    const processedFilters: any = {};

    Object.keys(event).forEach((key) => {
      const values = event[key];
      if (values && values.length > 0) {
        const valuesArray = Array.isArray(values) ? values : [values];

        switch (key) {
          case 'status':
            processedFilters.status = valuesArray;
            break;
          case 'period':
            const periodValue = valuesArray[0];
            const periodMatch = periodValue?.match(/(\d{4})-(\d{2})/);
            if (periodMatch) {
              processedFilters.year = [periodMatch[1]];
              processedFilters.month = [periodMatch[2]];
            }
            break;
          case 'year':
            processedFilters.year = valuesArray;
            break;
          case 'month':
            processedFilters.month = valuesArray;
            break;
          default:
            processedFilters[key] = valuesArray;
        }
      }
    });

    this.backendFilters = processedFilters;
    this.loadPayrolls(0);
  }

  onBackendSearch(event: string): void {
    this.searchKeyword = event;
    this.loadPayrolls(0);
  }

  // ==================== FORMATEADORES ====================

  formatCurrency(amount: number): string {
    if (amount === null || amount === undefined) return '0€';
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatDateTime(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  formatPeriod(periodStart: string, periodEnd: string): string {
    if (!periodStart) return '-';
    const date = new Date(periodStart);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long'
    });
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'PENDING': 'Pendiente',
      'PAID': 'Pagada',
      'CANCELLED': 'Cancelada',
      'PROCESSING': 'Procesando',
    };
    return labels[status] || status || 'Desconocido';
  }

  getStatusColor(status: string): string {
    const colors: Record<string, string> = {
      'PENDING': '#eab308',
      'PAID': '#22c55e',
      'CANCELLED': '#ef4444',
      'PROCESSING': '#3b82f6',
    };
    return colors[status] || '#6b7280';
  }

  // ==================== RESUMEN ====================

  getTotalNetSalary(): number {
    return this.payrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
  }

  getTotalBaseSalary(): number {
    return this.payrolls.reduce((sum, p) => sum + (p.baseSalary || 0), 0);
  }

  getTotalDeductions(): number {
    return this.payrolls.reduce((sum, p) => sum + (p.deductions || 0), 0);
  }

  getTotalBonus(): number {
    return this.payrolls.reduce((sum, p) => sum + (p.bonus || 0), 0);
  }

  getTotalHoursWorked(): number {
    return this.payrolls.reduce((sum, p) => sum + (p.hoursWorked || 0), 0);
  }

  getPaidCount(): number {
    return this.payrolls.filter(p => p.status === 'PAID').length;
  }

  getPendingCount(): number {
    return this.payrolls.filter(p => p.status === 'PENDING').length;
  }
}
