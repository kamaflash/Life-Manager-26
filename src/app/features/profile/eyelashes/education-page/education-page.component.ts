import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import {
  DIFFICULTY_LABEL,
  TRAINING_STATUS_LABEL,
  TRAINING_TYPE_LABEL,
} from '../../../../core/constantes';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
import { UserService } from '../../../../models/services/users/users.service';
import { SnackbarComponent } from '../../../../shared/snackbar/snackbar.component';
import { Router } from '@angular/router';
import {
  TableAction,
  TableColumn,
  TableComponent,
  TableConfig,
} from '../../../../shared/table/table.component';
import { Subject, takeUntil } from 'rxjs';
import { AdminEducationComponent } from './admin-education/admin-education.component';

const endpoint = environment.baseUrlSpring;

// Interfaz para el progreso del entrenamiento
interface TrainingProgress {
  id: number;
  characterId: number;
  trainingId: number;
  status: 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'AVAILABLE';
  progress: number;
  trainingName: string;
  trainingType: string;
  trainingDifficulty: string;
  investedHours: number;
  studyHours: number;
  startedAt: string;
  finishedAt: string | null;
  academicXpGained: number;
  grade: string | null;
  applied: boolean;
  cost: number;
}

@Component({
  selector: 'app-education-page',
  imports: [
    CommonModule,
    ModalComponent,
    TranslatePipe,
    SnackbarComponent,
    TableComponent,
    AdminEducationComponent,
  ],
  templateUrl: './education-page.component.html',
  styleUrl: './education-page.component.scss',
})
export class EducationPageComponent implements OnInit {
  character!: Character;
  TRAINING_TYPE_LABEL = TRAINING_TYPE_LABEL;
  DIFFICULTY_LABEL = DIFFICULTY_LABEL;
  TRAINING_STATUS_LABEL = TRAINING_STATUS_LABEL;

  columns: TableColumn[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  totalItems: number = 0;
  pageSelect: number = 0;
  trainingId: number | null = null;
  showSaveNotification = false;
  showDetails = false;
  isLoading: boolean = false;
  snack: any = {
    message: '',
    title: '',
  };
  isLoadingStudy = false;
  pa: number = 0;
  isProcessable = true;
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

  ngOnInit(): void {
    this.character = this.userService.user?.persons ?? null;
    this.columns = this.generateTrainingProgressColumns();
    this.actions = this.generateTableActions();
    this.totalItems = this.character?.education.length ?? 0;

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons ?? null;
        if (
          this.character.stats.energy < 20 ||
          this.character.stats.stress > 90
        ) {
          this.isProcessable = false;
        } else {
          this.isProcessable = true;
        }
      });
      this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
      this.pa = pa ?? 5;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  /**
   * Genera las columnas para mostrar el progreso de entrenamientos
   */
  private generateTrainingProgressColumns(): TableColumn[] {
    return [
      {
        key: 'trainingName',
        label: this.i18nService.translate('education.trainingName'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
        render: (value: string, row: TrainingProgress) => {
          const icon = this.getTrainingTypeIcon(row.trainingType);
          return `<span class="material-icons text-color p-2" >${icon}</span>
                  <span>${value}</span>`;
        },
      },
      {
        key: 'trainingType',
        label: this.i18nService.translate('education.trainingType'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '80px',
        align: 'center',
        render: (value: string, row: TrainingProgress) => {
          return {
            text: this.getFormationTypeLabel(value),
            class: this.getFormationTypeBadgeClass(value),
          };
        },
      },
      {
        key: 'investedHours',
        label: this.i18nService.translate('education.investedHours'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '80px',
        align: 'center',
        render: (value: number) => {
          return `${value} h`;
        },
      },
      {
        key: 'status',
        label: this.i18nService.translate('education.status'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value: string, row: TrainingProgress) => {
          return {
            text: this.getStatusLabel(value),
            class: this.getStatusBadgeClass(value),
          };
        },
      },
      {
        key: 'cost',
        label: this.i18nService.translate('education.cost'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '80px',
        align: 'center',
        render: (value: number, row: TrainingProgress) => {
          if (value === 0) {
            return 'Gratuito';
          }
          return `${value.toFixed(2)} €`;
        },
      },
    ];
  }

  /**
   * Genera las acciones disponibles para cada entrenamiento
   */
  private generateTableActions(): TableAction[] {
    return [
      {
        id: 'goClass',
        label: this.i18nService.translate('education.goClass'),
        icon: 'play_circle',
        condition: (row: any) =>
          row.trainingId !== 104 && row.trainingId !== 105,
        disabled: (row: any) =>
          this.isLoading ||
          this.pa! < 2 ||
          row.status === 'COMPLETED' ||
          this.isProcessable === false,
      },
      {
        id: 'study',
        label: this.i18nService.translate('education.study'),
        icon: 'visibility',
        disabled: (row: any) =>
          this.isLoadingStudy ||
          this.pa! < 2 ||
          row.status === 'COMPLETED' ||
          this.isProcessable === false,
      },
    ];
  }

  /**
   * Obtiene la clase CSS para el badge según el tipo de formación
   */
  private getFormationTypeBadgeClass(type: string): string {
    const classes: Record<string, string> = {
      HIGH_SCHOOL: 'badge-secondary',
      VOCATIONAL_TRAINING: 'badge-warning',
      UNIVERSITY_DEGREE: 'badge-success',
      BACHELOR_DEGREE: 'badge-success',
      MASTER_DEGREE: 'badge-info',
      DOCTORATE: 'badge-dark',
      COURSE: 'badge-warning',
      WORKSHOP: 'badge-light',
      CERTIFICATION: 'badge-purple',
      BOOTCAMP: 'badge-danger',
    };
    return classes[type] || 'badge-default';
  }

  /**
   * Obtiene la clase CSS para el badge según el estado
   */
  private getStatusBadgeClass(status: string): string {
    const classes: Record<string, string> = {
      AVAILABLE: 'badge-info',
      IN_PROGRESS: 'text-color',
      COMPLETED: 'badge-secondary',
      FAILED: 'badge-danger',
    };
    return classes[status] || 'badge-default';
  }

  /**
   * Ver detalles del entrenamiento
   */
  viewDetails(training: TrainingProgress): void {
    this.trainingId = training.id;
    this.showDetails = true;
  }

  getTrainingTypeIcon(type: string): string {
    const icons: { [key: string]: string } = {
      HIGH_SCHOOL: 'school',
      VOCATIONAL_TRAINING: 'build',
      UNIVERSITY_DEGREE: 'account_balance',
      BACHELOR_DEGREE: 'school',
      MASTER_DEGREE: 'workspace_premium',
      DOCTORATE: 'biotech',
      COURSE: 'menu_book',
      WORKSHOP: 'handyman',
      CERTIFICATION: 'verified',
      BOOTCAMP: 'computer',
    };
    return icons[type] || 'school';
  }

  getFormationTypeLabel(type: string): string {
    const map: Record<string, string> = {
      HIGH_SCHOOL: this.i18nService.translate('education.highSchool'),
      VOCATIONAL_TRAINING: this.i18nService.translate(
        'education.vocationalTraining',
      ),
      UNIVERSITY_DEGREE: this.i18nService.translate(
        'education.universityDegree',
      ),
      BACHELOR_DEGREE: this.i18nService.translate('education.bachelorDegree'),
      MASTER_DEGREE: this.i18nService.translate('education.masterDegree'),
      DOCTORATE: this.i18nService.translate('education.doctorate'),
      COURSE: this.i18nService.translate('education.course'),
      WORKSHOP: this.i18nService.translate('education.workshop'),
      CERTIFICATION: this.i18nService.translate('education.certification'),
      BOOTCAMP: this.i18nService.translate('education.bootcamp'),
    };
    return map[type] || type;
  }

  getStatusLabel(status: string): string {
    const map: Record<string, string> = {
      AVAILABLE: this.i18nService.translate('education.available'),
      IN_PROGRESS: this.i18nService.translate('education.inProgress'),
      COMPLETED: this.i18nService.translate('education.completed'),
      FAILED: this.i18nService.translate('education.failed'),
    };
    return map[status] || status;
  }

  onRowClick(row: TrainingProgress) {
    this.viewDetails(row);
  }

  onActionClick(event: { action: TableAction; row: TrainingProgress }) {
    switch (event.action.id) {
      case 'goClass':
        this.asistir(event.row);
        break;
      case 'study':
        this.onStudy(event.row);
        break;
    }
  }

  onLoadMore() {}

  onSelectionChange(selectedRows: TrainingProgress[]) {}

  onBulkAction(selectedIds: number[]) {}

  loadCoursesJobs(page: number = 0) {}

  asistir(training: any): void {
    this.isLoading = true;
    this.baseService
      .putItem(`${endpoint}trainer/assist/${training.id}`, { ...training })
      .subscribe(
        (response) => {
          console.log('Asistencia registrada', response);
          this.snack.message = 'Clase online: ' + response.name;
          this.snack.title = 'Has asistido a clase';
          this.userService.reloadData();
          this.showSaveNotification = true;
          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
          this.isLoading = false;
        },
        (error) => {
          console.error('Error al registrar asistencia', error);
          this.isLoading = false;
        },
      );
  }

  onStudy(trainingId: any): void {
    console.log('Estudiar formación:', trainingId.id);
    if (trainingId) {
      this.isLoadingStudy = true;
      const url = `${endpoint}trainer/${trainingId.id}/study`;
      this.baseService.putItem(url, {}).subscribe(
        (response: any) => {
          console.log('Estudio registrado', response);
          this.snack.message = 'Has estudiado la formación: ' + response.name;
          this.snack.title = 'Has estudiado 2 horas';
          this.userService.reloadData();
          this.isLoadingStudy = false;
          this.showSaveNotification = true;
          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
        },
        (error) => {
          console.error('Error al estudiar', error);
          this.isLoadingStudy = false;
        },
      );
    }
  }
}
