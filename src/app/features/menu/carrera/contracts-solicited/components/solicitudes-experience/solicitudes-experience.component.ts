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
import { JobApplicationDetailComponent } from './components/job-application-detail/job-application-detail.component';

const endpoint = environment.baseUrlSpring;

interface JobApplication {
  id: number;
  characterId: number;
  positionTitle: string;
  companyName: string;
  appliedAt: string;
  status: string;
  stage: string;
  matchScore: number;
  interviewDate: string | null;
  interviewNotes: string | null;
}

@Component({
  selector: 'app-solicitudes-experience',
  standalone: true,
  imports: [CommonModule, TableComponent, JobApplicationDetailComponent],
  templateUrl: './solicitudes-experience.component.html',
  styleUrls: ['./solicitudes-experience.component.scss'],
})
export class SolicitudesExperienceComponent implements OnInit, OnDestroy {
  @Input() characterId: string = '';

  private destroy$ = new Subject<void>();

  // Datos de la tabla
  applications: JobApplication[] = [];
  loading = false;
  totalItems = 0;
  pageSelect: number = 0;
  pageSize: number = 10;
  totalPages: number = 0;

  // Variables de backend
  sortBy: string = 'appliedAt';
  sortDir: string = 'desc';
  searchKeyword: string = '';
  backendFilters: any = {};

  // Configuración de la tabla
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  selectedApplication!: any;
  showDetails = false;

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

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        if (user?.persons?.id) {
          this.characterId = user.persons.id;
          this.loadApplications();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initColumns(): void {
    this.columns = [
      {
        key: 'positionTitle',
        label: 'Puesto',
        type: 'text',
        sortable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'companyName',
        label: 'Empresa',
        type: 'text',
        sortable: true,
        width: '180px',
        align: 'left',
      },
      {
        key: 'status',
        label: 'Estado',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '140px',
        align: 'center',
        render: (value) => this.getStatusBadge(value),
      },
      {
        key: 'stage',
        label: 'Fase',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '140px',
        align: 'center',
        render: (value) => this.getStageText(value),
      },
      {
        key: 'matchScore',
        label: 'Match',
        type: 'number',
        sortable: true,
        filterable: true,
        width: '80px',
        align: 'center',
        render: (value) => `${value || 0}%`,
      },
      {
        key: 'appliedAt',
        label: 'Fecha solicitud',
        type: 'date',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value) => (value ? this.formatDate(value) : '-'),
      },
      {
        key: 'interviewDate',
        label: 'Entrevista',
        type: 'date',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value) => (value ? this.formatDate(value) : 'Pendiente'),
      },
    ];
  }

  private initActions(): void {
    this.actions = [
      {
        id: 'withdraw',
        label: 'Retirar solicitud',
        icon: 'delete',
        color: 'danger',
        condition: (row: any) =>
          row.status === 'PENDING' || row.status === 'REVIEWING',
        onClick: (row: any) => this.withdrawApplication(row),
      },
    ];
  }

  // ==================== CARGA DE DATOS ====================

  loadApplications(page: number = 0): void {
    if (!this.characterId) return;

    this.loading = true;
    this.pageSelect = page;

    const filters: any = {
      characterId: parseInt(this.characterId, 10),
      page: page,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
    };

    // 🔥 Aplicar TODOS los filtros del componente table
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

      // stage - array
      if (this.backendFilters.stage?.length > 0) {
        filters.stage = this.backendFilters.stage;
      }

      // matchScore - rango
      if (this.backendFilters.matchScore?.length > 0) {
        const matchScoreRange = this.backendFilters.matchScore[0];
        if (matchScoreRange) {
          const match = matchScoreRange.match(/(\d+)-(\d+)/);
          if (match) {
            filters.minMatchScore = parseInt(match[1], 10);
            filters.maxMatchScore = parseInt(match[2], 10);
          } else {
            filters.minMatchScore = parseInt(matchScoreRange, 10);
          }
        }
      }

      // appliedAt - rango de fechas
      if (this.backendFilters.appliedAt?.length > 0) {
        const dateRange = this.backendFilters.appliedAt[0];
        const dates = dateRange?.split(' - ');
        if (dates && dates.length === 2) {
          filters.fromDate = dates[0];
          filters.toDate = dates[1];
        }
      }

      // interviewDate - rango de fechas
      if (this.backendFilters.interviewDate?.length > 0) {
        const dateRange = this.backendFilters.interviewDate[0];
        const dates = dateRange?.split(' - ');
        if (dates && dates.length === 2) {
          filters.fromInterviewDate = dates[0];
          filters.toInterviewDate = dates[1];
        }
      }
    }

    // Búsqueda global
    if (this.searchKeyword) {
      filters.search = this.searchKeyword;
    }

    console.log('Filtros enviados al backend:', filters);

    const url = `${endpoint}job-applications/character/search`;

    this.baseService
      .postItem(url, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          const applications = Array.isArray(resp.applications)
            ? resp.applications
            : [];

          this.totalItems = resp.totalItems || applications.length;
          this.totalPages = resp.totalPages || 0;

          const mappedApplications = applications.map((app: any) => ({
            id: app.id,
            positionTitle: app.positionTitle,
            companyName: app.companyName,
            status: app.status,
            stage: app.stage,
            matchScore: app.matchScore,
            appliedAt: app.appliedAt,
            interviewDate: app.interviewDate,
            interviewNotes: app.interviewNotes,
          }));

          if (page === 0) {
            this.applications = mappedApplications;
          } else {
            this.applications = [...this.applications, ...mappedApplications];
          }

          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading applications:', error);
          this.loading = false;
          this.applications = [];
        },
      });
  }

  // ==================== MÉTODOS DE EVENTOS BACKEND ====================

  onBackendSort(event: { sortBy: string; sortDir: string }): void {
    console.log('Sort recibido:', event);
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.pageSelect = 0;
    this.loadApplications(0);
  }

  onBackendFilter(event: any): void {
    console.log('Filtros recibidos del table:', event);

    const processedFilters: any = {};

    // 🔥 Mapeo completo de campos
    const fieldMapping: { [key: string]: string } = {
      positionTitle: 'positionTitle',
      companyName: 'companyName',
      status: 'status',
      stage: 'stage',
      matchScore: 'matchScore',
      appliedAt: 'appliedAt',
      interviewDate: 'interviewDate',
    };

    Object.keys(event).forEach((key) => {
      let values = event[key];

      if (values && values.length > 0 && values[0] !== '') {
        const mappedKey = fieldMapping[key] || key;
        const valuesArray = Array.isArray(values) ? values : [values];
        processedFilters[mappedKey] = valuesArray;
      }
    });

    console.log('Filtros procesados:', processedFilters);

    this.backendFilters = processedFilters;
    this.pageSelect = 0;
    this.loadApplications(0);
  }

  onBackendSearch(event: string): void {
    console.log('Búsqueda global recibida:', event);
    this.searchKeyword = event || '';
    this.pageSelect = 0;
    this.loadApplications(0);
  }

  resetAllFilters(): void {
    this.searchKeyword = '';
    this.sortBy = 'appliedAt';
    this.sortDir = 'desc';
    this.backendFilters = {};
    this.pageSelect = 0;
    this.loadApplications(0);
  }

  loadMore(): void {
    if (this.applications.length < this.totalItems) {
      this.loadApplications(this.pageSelect + 1);
    }
  }

  // ==================== ACCIONES ====================

  viewApplication(application: JobApplication): void {
    this.selectedApplication = application;
    this.showDetails = true;
  }

  withdrawApplication(application: JobApplication): void {
    if (confirm('¿Estás seguro de que quieres retirar esta solicitud?')) {
      this.baseService
        .putItem(`${endpoint}job-applications/${application.id}/withdraw`, {})
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadApplications(0);
          },
          error: (error) => {
            console.error('Error withdrawing application:', error);
          },
        });
    }
  }

  closeDetailModal(): void {
    this.showDetails = false;
    this.selectedApplication = null;
  }

  // ==================== UTILIDADES ====================

  getStatusBadge(status: string): { text: string; class: string } {
    const badges: Record<string, { text: string; class: string }> = {
      PENDING: { text: 'Pendiente', class: 'theme-status-warning' },
      REVIEWING: { text: 'En revisión', class: 'theme-status-info' },
      INTERVIEW_SCHEDULED: {
        text: 'Entrevista programada',
        class: 'theme-status-info',
      },
      OFFERED: { text: 'Oferta recibida', class: 'theme-status-excellent' },
      HIRED: { text: 'Contratado', class: 'theme-status-good' },
      REJECTED: { text: 'Rechazado', class: 'theme-status-bad' },
      WITHDRAWN: { text: 'Retirado', class: 'theme-muted' },
    };
    return (
      badges[status] || { text: status || 'Desconocido', class: 'theme-muted' }
    );
  }

  getStageText(stage: string): string {
    const stages: Record<string, string> = {
      APPLICATION: 'Aplicación enviada',
      CV_REVIEW: 'Revisión de CV',
      PHONE_SCREEN: 'Entrevista telefónica',
      TECHNICAL: 'Prueba técnica',
      HR_INTERVIEW: 'Entrevista RRHH',
      OFFER: 'Oferta',
      HIRED: 'Contratado',
    };
    return stages[stage] || stage || '-';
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
    this.viewApplication(row);
  }

  onActionClick(event: { action: TableAction; row: any }): void {
    if (event.action.onClick) {
      event.action.onClick(event.row);
    }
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
      this.loadApplications(this.pageSelect + 1);
    }
  }
}
