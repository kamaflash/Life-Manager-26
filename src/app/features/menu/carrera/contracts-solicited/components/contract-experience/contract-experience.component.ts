import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../../../../../enviroments/environment';
import {
  TableAction,
  TableColumn,
  TableComponent,
  TableConfig,
} from '../../../../../../shared/table/table.component';
import { BaseService } from '../../../../../../models/services/base/base-service.service';
import { UserService } from '../../../../../../models/services/users/users.service';
import { I18nService } from '../../../../../../core/services/i18n.service';
import { ContractDetailComponent } from './components/contract-detail/contract-detail.component';
import { ModalComponent } from "../../../../../../shared/modal/modal.component";

const endpoint = environment.baseUrlSpring;

interface JobContract {
  contractId: number;
  contractNumber: string;
  positionTitle: string;
  companyName: string;
  baseSalary: number;
  status: string;
  issuedAt: string;
  validUntil: string;
  startDate: string;
  contractType: string;
  workModality: string;
  weeklyHours: number;
  startTime: string;
  endTime: string;
  matchScore: number;
  applicationId: number;
}

@Component({
  selector: 'app-contract-experience',
  standalone: true,
  imports: [CommonModule, TableComponent, ContractDetailComponent, ModalComponent],
  templateUrl: './contract-experience.component.html',
  styleUrls: ['./contract-experience.component.scss'],
})
export class ContractExperienceComponent implements OnInit, OnDestroy {
  @Input() characterId!: number;

  private destroy$ = new Subject<void>();

  // Datos de la tabla
  contracts: JobContract[] = [];
  loading = false;
  totalItems = 0;
  totalPages = 0;
  pageSelect = 0;
  pageSize = 10;

  // Variables de backend (filtros y ordenamiento)
  sortBy = 'issuedAt';
  sortDir = 'desc';
  searchKeyword = '';
  backendFilters: any = {};

  // Configuración de la tabla
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;

  // Modal
  showContractModal = false;
  selectedContract: any | null = null;
showModal = false;
    typeModal = '';
    textModal = '';

  constructor(
    private baseService: BaseService,
    private userService: UserService,
    private i18nService: I18nService,
  ) {
    this.config = {
      viewMode: 'table',
      itemsPerPage: 10,
      showFilters: true,
      showSearch: true,
      showActions: true,
      selectable: false,
      stickyHeader: true,
    };
  }

  ngOnInit(): void {
    this.initColumns();
    this.initActions();

    // Cargar si hay characterId
    if (this.characterId) {
      this.loadContracts();
    }

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user?.persons?.id) {
          this.characterId = user.persons.id;
          this.resetState();
          this.loadContracts();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private resetState(): void {
    this.contracts = [];
    this.pageSelect = 0;
    this.totalItems = 0;
    this.totalPages = 0;
    this.sortBy = 'issuedAt';
    this.sortDir = 'desc';
    this.searchKeyword = '';
    this.backendFilters = {};
  }

  private initColumns(): void {
    this.columns = [
      {
        key: 'positionTitle',
        label: 'Puesto',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '180px',
        align: 'left',
      },
      {
        key: 'companyName',
        label: 'Empresa',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '180px',
        align: 'left',
      },
      {
        key: 'status',
        label: 'Estado',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value) => this.getStatusBadge(value),
      },
      {
        key: 'baseSalary',
        label: 'Salario',
        type: 'number',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value) => this.formatSalary(value),
      },
      {
        key: 'contractType',
        label: 'Tipo contrato',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value) => this.formatContractType(value),
      },
      {
        key: 'workModality',
        label: 'Modalidad',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value) => this.formatWorkModality(value),
      },
      {
        key: 'weeklyHours',
        label: 'Horas/sem',
        type: 'number',
        sortable: true,
        filterable: true,
        width: '90px',
        align: 'center',
        render: (value) => `${value || 40}h`,
      },
      {
        key: 'schedule',
        label: 'Horario',
        type: 'text',
        sortable: true,
        width: '130px',
        align: 'center',
        render: (_, row) =>
          row.startTime && row.endTime
            ? `${row.startTime.substring(0, 5)} - ${row.endTime.substring(0, 5)}`
            : 'Flexible',
      },
      {
        key: 'issuedAt',
        label: 'Fecha emisión',
        type: 'date',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value) => this.formatDate(value),
      },
      {
        key: 'startDate',
        label: 'Inicio',
        type: 'date',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value) => (value ? this.formatDate(value) : 'Por definir'),
      },
    ];
  }

  private initActions(): void {
    this.actions = [
      {
        id: 'accept',
        label: 'Aceptar',
        icon: 'check_circle',
        color: 'success',
        condition: (row: any) => row.status === 'PENDING',
        onClick: (row: any) => this.showModalMethod(true),
      },
      {
        id: 'reject',
        label: 'Rechazar',
        icon: 'cancel',
        color: 'danger',
        condition: (row: any) => row.status === 'PENDING',
        onClick: (row: any) => this.showModalMethod(false),
      },
    ];
  }

  // ==================== CARGA DE DATOS CON FILTROS ====================

  loadContracts(page = 0): void {
    if (!this.characterId) return;

    this.loading = true;
    this.pageSelect = page;

    const filters: any = {
      characterId: Number(this.characterId),
      page: page,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
    };

    // Aplicar filtros del componente table
    if (this.backendFilters) {
      // positionTitle - array
      if (this.backendFilters.positionTitle?.length > 0) {
        filters.positionTitles = this.backendFilters.positionTitle;
      }

      // companyName - array
      if (this.backendFilters.companyName?.length > 0) {
        filters.companyNames = this.backendFilters.companyName;
      }

      // status - array
      if (this.backendFilters.status?.length > 0) {
        filters.status = this.backendFilters.status;
      }

      // contractType - array
      if (this.backendFilters.contractType?.length > 0) {
        filters.contractType = this.backendFilters.contractType[0];
      }

      // workModality - array
      if (this.backendFilters.workModality?.length > 0) {
        filters.workModality = this.backendFilters.workModality[0];
      }

      // baseSalary - rango
      if (this.backendFilters.baseSalary?.length > 0) {
        const salaryRange = this.backendFilters.baseSalary[0];
        if (salaryRange) {
          const match = salaryRange.match(/(\d+)-(\d+)/);
          if (match) {
            filters.minSalary = parseInt(match[1], 10);
            filters.maxSalary = parseInt(match[2], 10);
          } else {
            filters.minSalary = parseInt(salaryRange, 10);
          }
        }
      }

      // issuedAt - rango de fechas
      if (this.backendFilters.issuedAt?.length > 0) {
        const dateRange = this.backendFilters.issuedAt[0];
        const dates = dateRange?.split(' - ');
        if (dates && dates.length === 2) {
          filters.fromDate = dates[0];
          filters.toDate = dates[1];
        }
      }

      // startDate - rango de fechas
      if (this.backendFilters.startDate?.length > 0) {
        const dateRange = this.backendFilters.startDate[0];
        const dates = dateRange?.split(' - ');
        if (dates && dates.length === 2) {
          filters.fromStartDate = dates[0];
          filters.toStartDate = dates[1];
        }
      }
    }

    // Búsqueda global
    if (this.searchKeyword) {
      filters.search = this.searchKeyword;
    }

    console.log('Filtros enviados al backend para contratos:', filters);

    const url = `${endpoint}job-applications/character/contracts/search`;

    this.baseService
      .postItem(url, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          const contracts = Array.isArray(resp.contracts) ? resp.contracts : [];

          this.totalItems = resp.totalItems || contracts.length;
          this.totalPages = resp.totalPages || 0;

          const mappedContracts = contracts.map((contract: any) => ({
            contractId: contract.contractId,
            contractNumber: contract.contractNumber,
            positionTitle: contract.positionTitle,
            companyName: contract.companyName,
            status: contract.status,
            baseSalary: contract.baseSalary,
            contractType: contract.contractType,
            workModality: contract.workModality,
            weeklyHours: contract.weeklyHours,
            startTime: contract.startTime,
            endTime: contract.endTime,
            matchScore: contract.matchScore,
            issuedAt: contract.issuedAt,
            validUntil: contract.validUntil,
            startDate: contract.startDate,
            applicationId: contract.applicationId,
          }));

          if (page === 0) {
            this.contracts = mappedContracts;
          } else {
            this.contracts = [...this.contracts, ...mappedContracts];
          }

          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading contracts:', error);
          this.loading = false;
          this.contracts = [];
        },
      });
  }

  loadMore(): void {
    if (this.contracts.length < this.totalItems) {
      this.loadContracts(this.pageSelect + 1);
    }
  }

  // ==================== MÉTODOS DE FILTROS Y ORDENAMIENTO ====================

  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    console.log('Sort recibido:', event);
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.pageSelect = 0;
    this.loadContracts(0);
  }

  onBackendFilter(event: any): void {
    console.log('Filtros recibidos del table:', event);

    const processedFilters: any = {};

    const fieldMapping: Record<string, string> = {
      positionTitle: 'positionTitle',
      companyName: 'companyName',
      status: 'status',
      contractType: 'contractType',
      workModality: 'workModality',
      baseSalary: 'baseSalary',
      issuedAt: 'issuedAt',
      startDate: 'startDate',
    };

    Object.keys(event).forEach((key) => {
      const values = event[key];

      if (values && values.length > 0 && values[0] !== '') {
        const mappedKey = fieldMapping[key] || key;
        const valuesArray = Array.isArray(values) ? values : [values];
        processedFilters[mappedKey] = valuesArray;
      }
    });

    console.log('Filtros procesados para contratos:', processedFilters);

    this.backendFilters = processedFilters;
    this.pageSelect = 0;
    this.loadContracts(0);
  }

  onBackendSearch(event: string): void {
    console.log('Búsqueda global recibida:', event);
    this.searchKeyword = event || '';
    this.pageSelect = 0;
    this.loadContracts(0);
  }

  resetAllFilters(): void {
    this.searchKeyword = '';
    this.sortBy = 'issuedAt';
    this.sortDir = 'desc';
    this.backendFilters = {};
    this.pageSelect = 0;
    this.loadContracts(0);
  }

  // ==================== ACCIONES ====================

  viewContract(contract: any): void {
    this.selectedContract = contract;
    this.showContractModal = true;
  }

  closeModal(): void {
    this.showContractModal = false;
    this.selectedContract = null;
  }

  closeDetailModal(): void {
    this.showContractModal = false;
    this.selectedContract = null;
  }

  // ==================== UTILIDADES ====================

  getStatusBadge(status: string): { text: string; class: string } {
    const badges: Record<string, { text: string; class: string }> = {
      PENDING: { text: 'Pendiente', class: 'theme-status-warning' },
      ACCEPTED: { text: 'Aceptado', class: 'theme-status-good' },
      REJECTED: { text: 'Rechazado', class: 'theme-status-bad' },
      SIGNED: { text: 'Firmado', class: 'theme-status-good' },
    };
    return (
      badges[status] || { text: status || 'Desconocido', class: 'theme-muted' }
    );
  }

  getStatusText(status: string): string {
    const texts: Record<string, string> = {
      PENDING: 'Pendiente',
      ACCEPTED: 'Aceptado',
      REJECTED: 'Rechazado',
      SIGNED: 'Firmado',
    };
    return texts[status] || status || 'Desconocido';
  }

  formatContractType(contractType: string): string {
    const labels: Record<string, string> = {
      FULL_TIME: 'Jornada completa',
      PART_TIME: 'Media jornada',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Freelance',
    };
    return labels[contractType] || contractType;
  }

  formatWorkModality(workModality: string): string {
    const labels: Record<string, string> = {
      ONSITE: 'Presencial',
      HYBRID: 'Híbrido',
      REMOTE: 'Remoto',
    };
    return labels[workModality] || workModality;
  }

  formatSalary(salary: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(salary);
  }

  formatDate(date: string): string {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  // ==================== EVENTOS DE TABLA ====================

  onRowClick(row: any): void {
    this.viewContract(row);
  }

  onActionClick(event: { action: TableAction; row: any }): void {
    event.action.onClick?.(event.row);
  }

  onLoadMore(): void {
    this.loadMore();
  }

  onSelectionChange(selectedRows: any[]): void {
    console.log('Selected rows:', selectedRows);
  }

  onBulkAction(selectedIds: any[]): void {
    console.log('Bulk action on:', selectedIds);
  }

  onPlusData(page: number): void {
    if (this.pageSelect + 1 < this.totalPages) {
      this.loadContracts(page);
    }
  }

  showModalMethod(accep:boolean = true): void {
    this.showModal = true;
    if(accep){
      this.typeModal = 'accept';
      this.textModal = `¿Aceptas el contrato? `;
    }else{
      this.typeModal = 'reject';
      this.textModal = `¿Rechazas el contrato? `;
    }
  }
  responseModal(): void {
    if(this.typeModal === 'accept'){
      this.onAccept();
    }else if(this.typeModal === 'reject'){
      this.onReject();
    }
    this.showModal = false;
  }

  onAccept(): void {
  if (!this.selectedContract) return;

  const request = {
    contractId: this.selectedContract.contractId,
    accepted: true,
    notes: "Acepto las condiciones del contrato"
  };

  const url = `${endpoint}job-applications/contracts/action`;

  this.baseService
    .postItem(url, request)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response: any) => {
        console.log('Contrato aceptado:', response);
        // Recargar la lista de contratos
        this.loadContracts(0);
        // Cerrar modales
        this.closeDetailModal();
        this.selectedContract = null;
        this.userService.reloadData(); // Recargar datos del usuario para actualizar experiencia laboral

        // Opcional: Mostrar mensaje de éxito
        // this.showSuccessMessage('Contrato aceptado correctamente');
      },
      error: (error: any) => {
        console.error('Error al aceptar el contrato:', error);
        // Opcional: Mostrar mensaje de error
        // this.showErrorMessage('Error al aceptar el contrato');
      }
    });
}

onReject(): void {
  if (!this.selectedContract) return;

  const request = {
    contractId: this.selectedContract.contractId,
    accepted: false,
    notes: "Rechazo las condiciones del contrato"
  };

  const url = `${endpoint}job-applications/contracts/action`;

  this.baseService
    .postItem(url, request)
    .pipe(takeUntil(this.destroy$))
    .subscribe({
      next: (response: any) => {
        console.log('Contrato rechazado:', response);
        // Recargar la lista de contratos
        this.loadContracts(0);
        // Cerrar modales
        this.closeDetailModal();
        this.selectedContract = null;
        this.userService.reloadData(); // Recargar datos del usuario para actualizar experiencia laboral
        // Opcional: Mostrar mensaje de éxito
        // this.showSuccessMessage('Contrato rechazado correctamente');
      },
      error: (error: any) => {
        console.error('Error al rechazar el contrato:', error);
        // Opcional: Mostrar mensaje de error
        // this.showErrorMessage('Error al rechazar el contrato');
      }
    });
}
}
