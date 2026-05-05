import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserService } from '../../../../models/services/users/users.service';
import { Subject, takeUntil } from 'rxjs';
import { environment } from '../../../../../enviroments/environment';
import { Character } from '../../../../core/interfaces';
import {
  TableAction,
  TableColumn,
  TableConfig,
  TableComponent,
} from '../../../table/table.component';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { I18nService } from '../../../../core/services/i18n.service';
import { Router } from '@angular/router';
import { SnackbarComponent } from '../../../snackbar/snackbar.component';
import { AdminScholarshipsComponent } from '../../../../features/profile/eyelashes/education-page/admin-scholarships/admin-scholarships.component';

const endpoint = environment.baseUrlSpring;

// Interfaz para la beca
interface Scholarship {
  id: number;
  title: string;
  description: string;
  amount: number;
  active: boolean;
  minXpRequired: number;
  startDate: string;
  endDate: string;
  createdAt: string | null;
  updatedAt: string | null;
  resolutionDate: string;
  educationLevel: string;
  minGrade: number;
  requiresMerit: boolean;
  maxFamilyIncome: number | null;
  requiresEconomicProof: boolean;
}

// Interfaz para la solicitud de beca
interface ScholarshipApplication {
  id: number;
  scholarshipId: number;
  characterId: number;
  status: string;
  applicationDate: string;
}

@Component({
  selector: 'app-scholarships',
  standalone: true,
  imports: [
    CommonModule,
    TableComponent,
    SnackbarComponent,
    AdminScholarshipsComponent,
  ],
  templateUrl: './scholarships.component.html',
  styleUrls: ['./scholarships.component.scss'],
})
export class ScholarshipsComponent implements OnInit, OnDestroy {
  character!: Character;
  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  totalItems = 0;
  pageSelect = 0;
  scholarshipId: number | null = null;
  showSaveNotification = false;
  showDetails = false;
  isLoading = false;
  snack: any = {
    message: '',
    title: '',
  };
  scholarships: Scholarship[] = [];
  appliedScholarshipIds = new Set<number>(); // ✅ Set para almacenar IDs de becas solicitadas

  private destroy$ = new Subject<void>();

  constructor(
    private baseService: BaseService,
    private userService: UserService,
    private i18nService: I18nService,
    private router: Router,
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

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  ngOnInit(): void {
    this.character = this.userService.user?.persons ?? null;
    this.loadScholarships();
    this.loadAppliedScholarships(); // ✅ Cargar las becas solicitadas
    this.columns = this.generateScholarshipColumns();
    // this.actions = this.generateTableActions();

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons ?? null;
        this.loadScholarships();
        this.loadAppliedScholarships(); // ✅ Recargar al cambiar usuario
      });
  }

  /**
   * Carga las becas disponibles
   */
  loadScholarships(): void {
    this.baseService.getItems(`${endpoint}scholarships`).subscribe(
      (response: Scholarship[]) => {
        this.scholarships = response;
        this.totalItems = response.length;
      },
      (error) => {
        console.error('Error al cargar becas', error);
      },
    );
  }

  /**
   * Carga todas las becas que el personaje ya ha solicitado
   */
  loadAppliedScholarships(): void {
    const characterId = this.userService.user?.persons?.id;

    if (!characterId) {
      console.error('No se encontró el characterId');
      this.appliedScholarshipIds = new Set();
      return;
    }

    const url = `${endpoint}scholarships/by-character/${characterId}`;

    this.baseService.getItems(url).subscribe(
      (response: ScholarshipApplication[]) => {
        // ✅ Guardar los IDs de las becas solicitadas
        this.appliedScholarshipIds = new Set(
          response.map((app) => app.scholarshipId),
        );

        // ✅ Refrescar la tabla para actualizar los botones
        // this.actions = this.generateTableActions();
      },
      (error) => {
        console.error('Error al cargar solicitudes:', error);
        this.appliedScholarshipIds = new Set();
      },
    );
  }

  /**
   * Verifica si el personaje ya ha solicitado una beca específica
   */
  hasAppliedForScholarship(scholarshipId: number): boolean {
    return this.appliedScholarshipIds.has(scholarshipId);
  }

  /**
   * Genera las columnas para mostrar las becas
   */
  private generateScholarshipColumns(): TableColumn[] {
    return [
      {
        key: 'title',
        label: this.i18nService.translate('scholarships.title'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '250px',
        align: 'left',
        render: (value: string, row: Scholarship) => {
          const icon = this.getScholarshipIcon(row.educationLevel);
          return `<span class="material-icons text-color p-2" >${icon}</span>
                  <span>${value}</span>`;
        },
      },
      {
        key: 'educationLevel',
        label: this.i18nService.translate('scholarships.educationLevel'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: string, _row: Scholarship) => {
          return {
            text: this.getEducationLevelLabel(value),
            class: this.getEducationLevelBadgeClass(value),
          };
        },
      },
      {
        key: 'amount',
        label: this.i18nService.translate('scholarships.amount'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: number) => {
          return `${value.toFixed(2)} €`;
        },
      },
      {
        key: 'minGrade',
        label: this.i18nService.translate('scholarships.minGrade'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value: number) => {
          return value ? `${value}/10` : '-';
        },
      },
      {
        key: 'minXpRequired',
        label: this.i18nService.translate('scholarships.minXpRequired'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: number) => {
          return `${value} XP`;
        },
      },
    ];
  }

  /**
   * Genera las acciones disponibles para cada beca
   */
  // private generateTableActions(): TableAction[] {
  //   return [
  //     {
  //       id: 'apply',
  //       label: this.i18nService.translate('scholarships.apply'),
  //       icon: 'send',
  //       condition: (row: Scholarship) => row.active === true,
  //       disabled: (row: Scholarship) =>
  //         this.isLoading ||
  //         !this.isEligible(row) ||
  //         this.hasAppliedForScholarship(row.id), // ✅ Verificar por ID específico
  //     },
  //   ];
  // }

  /**
   * Verifica si el personaje es elegible para la beca
   */
  private isEligible(scholarship: Scholarship): boolean {
    return scholarship?.active === true;
  }

  /**
   * Obtiene la clase CSS para el badge según el nivel educativo
   */
  private getEducationLevelBadgeClass(level: string): string {
    const classes: Record<string, string> = {
      high_school: 'badge-secondary',
      vocational: 'badge-warning',
      university: 'badge-success',
      master: 'badge-info',
      doctorate: 'badge-dark',
    };
    return classes[level] || 'badge-default';
  }

  /**
   * Obtiene la etiqueta del nivel educativo
   */
  getEducationLevelLabel(level: string): string {
    const map: Record<string, string> = {
      high_school: this.i18nService.translate('education.highSchool'),
      vocational: this.i18nService.translate('education.vocationalTraining'),
      university: this.i18nService.translate('education.universityDegree'),
      master: this.i18nService.translate('education.masterDegree'),
      doctorate: this.i18nService.translate('education.doctorate'),
    };
    return map[level] || level;
  }

  /**
   * Obtiene el icono según el nivel educativo
   */
  getScholarshipIcon(level: string): string {
    const icons: Record<string, string> = {
      high_school: 'school',
      vocational: 'build',
      university: 'account_balance',
      master: 'workspace_premium',
      doctorate: 'biotech',
    };
    return icons[level] || 'card_membership';
  }

  /**
   * Formatea una fecha
   */
  private formatDate(date: string): string {
    if (!date) return '-';
    const d = new Date(date);
    return d.toLocaleDateString();
  }

  /**
   * Ver detalles de la beca
   */
  viewDetails(scholarship: Scholarship): void {
    this.scholarshipId = scholarship.id;
    this.showDetails = true;
  }

  onRowClick(row: Scholarship): void {
    this.viewDetails(row);
  }

  onActionClick(event: { action: TableAction; row: Scholarship }): void {
    switch (event.action.id) {
      case 'apply':
        this.applyForScholarship(event.row);
        break;
      case 'viewDetails':
        this.viewDetails(event.row);
        break;
    }
  }

  onLoadMore(): void {}

  onSelectionChange(_selectedRows: Scholarship[]): void {}

  onBulkAction(_selectedIds: number[]): void {}

  loadMoreScholarships(_page = 0): void {}

  /**
   * Solicitar una beca
   */
  applyForScholarship(scholarship: Scholarship): void {
    if (!this.isEligible(scholarship)) {
      this.snack.message = this.i18nService.translate(
        'scholarships.notEligible',
      );
      this.snack.title = this.i18nService.translate(
        'scholarships.applicationFailed',
      );
      this.showSaveNotification = true;
      setTimeout(() => {
        this.showSaveNotification = false;
      }, 3000);
      return;
    }

    const characterId = this.userService.user?.persons?.id;

    if (!characterId) {
      this.snack.message = this.i18nService.translate(
        'scholarships.noCharacter',
      );
      this.snack.title = this.i18nService.translate(
        'scholarships.applicationFailed',
      );
      this.showSaveNotification = true;
      setTimeout(() => {
        this.showSaveNotification = false;
      }, 3000);
      return;
    }

    this.isLoading = true;

    // ✅ Usar el endpoint correcto con query params
    const url = `${endpoint}scholarships/apply?scholarshipId=${scholarship.id}&characterId=${characterId}`;

    this.baseService.postItem(url, {}).subscribe(
      (response: any) => {
        console.log('Solicitud enviada', response);

        // ✅ Añadir el ID al Set de solicitadas
        this.appliedScholarshipIds.add(scholarship.id);

        // ✅ Refrescar acciones
        // this.actions = this.generateTableActions();

        this.snack.message = this.i18nService.translate(
          'scholarships.applicationSentFor',
          { title: scholarship.title },
        );
        this.snack.title = this.i18nService.translate(
          'scholarships.applicationSuccess',
        );
        this.userService.reloadData();
        this.showSaveNotification = true;
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
        this.isLoading = false;
      },
      (error) => {
        console.error('Error al solicitar beca', error);
        this.snack.message =
          error.error?.message ||
          this.i18nService.translate('scholarships.applicationError');
        this.snack.title = this.i18nService.translate(
          'scholarships.applicationFailed',
        );
        this.showSaveNotification = true;
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
        this.isLoading = false;
      },
    );
  }

  closeDetails(): void {
    this.showDetails = false;
    this.scholarshipId = null;
  }
}
