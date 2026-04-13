import { Vacancy } from './../info-modal/job-offer-card/job-offer-card.component';
import {
  Component,
  Input,
  OnChanges,
  OnInit,
  OnDestroy,
  SimpleChanges,
} from '@angular/core';
import {
  TableAction,
  TableColumn,
  TableConfig,
  TableComponent,
} from '../../../table/table.component';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { environment } from '../../../../../enviroments/environment';
import { TableConfigService } from '../../../../models/services/table-config.service';
import { CourseCardComponent } from '../info-modal/course-card/course-card.component';
import {
  CharacterTrainingDto,
  CONTRACT_LABELS,
  Course,
  WORK_MODALITY_LABELS,
} from '../../../../core/interfaces';
import { SnackbarComponent } from '../../../snackbar/snackbar.component';
import { JobOfferCardComponent } from '../info-modal/job-offer-card/job-offer-card.component';
import { Subject, takeUntil } from 'rxjs';
import { finalize } from 'rxjs';
import {
  CATEGORY_LABELS,
  EDUCATION_LABELS,
  SKILL_LABELS,
} from '../../../../core/constantes';
import { ModalComponent } from '../../../modal/modal.component';
import { CommonModule } from '@angular/common';
import { I18nService } from '../../../../core/services/i18n.service';
import { Router } from '@angular/router';

const endpoint = environment.baseUrlSpring;

@Component({
  selector: 'app-search',
  imports: [
    TableComponent,
    CourseCardComponent,
    SnackbarComponent,
    JobOfferCardComponent,
    ModalComponent,
    CommonModule,
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit, OnChanges, OnDestroy {
  // ==================== INPUTS ====================
  @Input() typeSearch = 'modal';

  // ==================== VARIABLES DE ESTADO ====================
  private destroy$ = new Subject<void>();
  columns: TableColumn[] = [];
  courses: any[] = [];
  actions: TableAction[] = [];
  config: TableConfig;
  loading = false;
  isLoading = false;
  showModal = false;
  showSaveNotification = false;
  row: any = {};
  account!: any;
  totalItems = 0;
  pageSelect = 0;
  modalAlert = false;
  eventAler: any;
  text_notification = '';
  page = 0;

  // ==================== VARIABLES DE BACKEND ====================
  currentPage = 0;
  pageSize = 10;
  sortBy = '';
  sortDir = 'asc';
  searchKeyword = '';
  backendFilters: any = {};
  selectedContractType = '';
  selectedWorkModality = '';
  minSalaryFilter: number | null = null;
  maxSalaryFilter: number | null = null;

  // ==================== CONSTRUCTOR ====================
  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private tableConfig: TableConfigService,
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

  // ==================== CICLO DE VIDA ====================

  /** Se ejecuta cuando cambian las propiedades de entrada */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['typeSearch']) {
      this.typeSearch = changes['typeSearch'].currentValue;
    }
  }

  /** Se ejecuta al destruir el componente - limpia suscripciones */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /** Se ejecuta al inicializar el componente */
  ngOnInit() {
    switch (this.typeSearch) {
      case 'searchFormations':
      case 'course':
        this.loadCoursesCourse();
        break;
      case 'searchJobs':
      case 'jobs':
        this.loadCoursesJobs();
        break;
      default:
        break;
    }
    this.account = this.userService.user?.persons.accounts[0];
  }

  // ==================== MÉTODOS DE CARGA DE DATOS ====================

  /** Carga los cursos o formaciones según el tipo de búsqueda */
  loadCoursesCourse() {
    this.loading = true;
    let url =
      endpoint + 'trainer/available/' + this.userService.user?.persons.id;
    if (this.typeSearch === 'course') {
      url =
        endpoint +
        'trainer/character/' +
        this.userService.user?.persons.id +
        '/full/trainings';
    }

    this.baseService
      .getItems(url)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          this.courses = resp.courses || resp;
          if (this.courses.length > 0) {
            if (this.typeSearch === 'searchFormations') {
              this.columns = this.generateColumnsFromCourseSearch(
                this.courses[0],
              );
            } else if (this.typeSearch === 'course') {
              this.columns = this.generateColumnsFromCourse(this.courses[0]);
            }
          } else {
            this.columns = this.tableConfig.getCourseColumns();
          }
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading courses:', error);
          this.loading = false;
          this.courses = [];
          this.columns = this.tableConfig.getCourseColumns();
        },
      });
  }

  /** Carga las vacantes de trabajo con paginación y filtros desde backend */
  loadCoursesJobs(page = 0): void {
    this.loading = true;
    this.pageSelect = page;

    const category =
      this.userService.user?.persons.interests[0]?.toUpperCase() || '';

    const filters: any = {
      active: true,
      page: page,
      size: 10,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
    };

    // Filtros del perfil del usuario - también como array
    if (category) filters.categories = [category];

    // 🔥 Aplicar filtros del componente table - todos como arrays
    if (this.backendFilters) {
      // positionTitles - array
      if (this.backendFilters.positionTitles?.length > 0) {
        filters.positionTitles = this.backendFilters.positionTitles;
      }

      // companyNames - array
      if (this.backendFilters.companyNames?.length > 0) {
        filters.companyNames = this.backendFilters.companyNames;
      }

      // contractTypes - array
      if (this.backendFilters.contractTypes?.length > 0) {
        filters.contractTypes = this.backendFilters.contractTypes;
      }

      // workModalities - array
      if (this.backendFilters.workModalities?.length > 0) {
        filters.workModalities = this.backendFilters.workModalities;
      }

      // weeklyHours - array de números
      if (this.backendFilters.weeklyHours?.length > 0) {
        filters.weeklyHours = this.backendFilters.weeklyHours.map((h: any) =>
          parseInt(h, 10),
        );
      }

      // schedule - array (tomar el primer valor)
      if (this.backendFilters.schedule?.length > 0) {
        filters.schedule = this.backendFilters.schedule[0];
      }

      // availableSlots - array (tomar el primer valor como número)
      if (this.backendFilters.availableSlots?.length > 0) {
        filters.availableSlots = parseInt(
          this.backendFilters.availableSlots[0],
          10,
        );
      }

      // salaryRange - convertir a minSalary y maxSalary
      if (this.backendFilters.salaryRange?.length > 0) {
        const range = this.backendFilters.salaryRange[0];
        const match = range.match(/(\d+)€?\s*-\s*(\d+)€?/);
        if (match) {
          filters.minSalary = parseInt(match[1], 10);
          filters.maxSalary = parseInt(match[2], 10);
        }
      }

      // minSalary y maxSalary (si vienen directamente)
      if (this.backendFilters.minSalary) {
        filters.minSalary = this.backendFilters.minSalary;
      }
      if (this.backendFilters.maxSalary) {
        filters.maxSalary = this.backendFilters.maxSalary;
      }
    }

    // Búsqueda global
    if (this.searchKeyword) {
      filters.keyword = this.searchKeyword;
    }

    console.log('Filtros enviados al backend:', filters);

    const url = `${endpoint}job-vacancies/search`;

    this.baseService
      .postItem(url, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          if (resp.jobs) {
            const vacancies = Array.isArray(resp.jobs) ? resp.jobs : [];
            this.totalItems = resp.totalItems || vacancies.length;

            const mappedJobs = vacancies.map((vacancy: any) => ({
              id: vacancy.id,
              positionTitle: vacancy.positionTitle,
              companyName: vacancy.companyName,
              minSalary: vacancy.minSalary,
              maxSalary: vacancy.maxSalary,
              contractType: vacancy.contractType,
              workModality: vacancy.workModality,
              availableSlots: vacancy.availableSlots,
              matchScore: vacancy.matchScore,
              weeklyHours: vacancy.weeklyHours,
              startTime: vacancy.startTime,
              endTime: vacancy.endTime,
              salaryRange:
                vacancy.minSalary && vacancy.maxSalary
                  ? `${vacancy.minSalary}€ - ${vacancy.maxSalary}€`
                  : 'Negociable',
            }));

            if (page === 0) this.courses = [];
            this.courses = [...this.courses, ...mappedJobs];
            this.columns = this.generateColumnsFromVacancy();
          }
          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading job vacancies:', error);
          this.loading = false;
          this.courses = [];
        },
      });
  }

  // ==================== MÉTODOS DE GENERACIÓN DE COLUMNAS ====================

  /** Genera las columnas para la tabla de vacantes */
  private generateColumnsFromVacancy(): TableColumn[] {
    return [
      {
        key: 'positionTitle',
        label: this.i18nService.translate('search.columns.title'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '220px',
        align: 'left',
      },
      {
        key: 'companyName',
        label: this.i18nService.translate('search.columns.company'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '180px',
        align: 'left',
      },
      {
        key: 'contractType',
        label: this.i18nService.translate('search.columns.contract'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '130px',
        align: 'center',
        render: (value) => this.formatContractType(value),
      },
      {
        key: 'workModality',
        label: this.i18nService.translate('search.columns.workModality'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'center',
        render: (value) => this.formatWorkModality(value),
      },
      {
        key: 'weeklyHours',
        label: this.i18nService.translate('search.columns.weeklyHours'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
        render: (value) => `${value || 40}h`,
      },
      {
        key: 'schedule',
        label: this.i18nService.translate('search.columns.schedule'),
        type: 'text',
        sortable: true,
        width: '140px',
        align: 'center',
        render: (_, row) =>
          row.startTime && row.endTime
            ? `${row.startTime.substring(0, 5)} - ${row.endTime.substring(0, 5)}`
            : 'Flexible',
      },
      {
        key: 'salaryRange',
        label: this.i18nService.translate('search.columns.salary'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '150px',
        align: 'center',
      },
      {
        key: 'availableSlots',
        label: this.i18nService.translate('search.columns.vacancies'),
        type: 'number',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
      },
    ];
  }

  /** Genera las columnas para los cursos del usuario */
  private generateColumnsFromCourse(course: any): TableColumn[] {
    return [
      {
        key: 'trainingName',
        label: this.i18nService.translate('search.columns.trainingName'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'progress',
        label: this.i18nService.translate('search.columns.progress'),
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
        render: (value) => `${value || 0}%`,
      },
      {
        key: 'investedHours',
        label: this.i18nService.translate('search.columns.investedHours'),
        type: 'number',
        sortable: true,
        width: '120px',
        align: 'center',
      },
      {
        key: 'startedAt',
        label: this.i18nService.translate('search.columns.startedAt'),
        type: 'date',
        sortable: true,
        width: '160px',
        align: 'center',
        render: (value) =>
          value
            ? new Date(value).toLocaleString()
            : this.i18nService.translate('search.labels.notStarted'),
      },
      {
        key: 'finishedAt',
        label: this.i18nService.translate('search.columns.finishedAt'),
        type: 'date',
        sortable: true,
        width: '160px',
        align: 'center',
        render: (value) =>
          value
            ? new Date(value).toLocaleString()
            : this.i18nService.translate('search.labels.notFinished'),
      },
    ];
  }

  /** Genera las columnas para la búsqueda de formaciones */
  private generateColumnsFromCourseSearch(course: any): TableColumn[] {
    // Devuelve EXACTAMENTE estas columnas, sin filtrar por propiedades del objeto
    return [
      {
        key: 'name',
        label: this.i18nService.translate('search.columns.name'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'description',
        label: this.i18nService.translate('search.columns.description'),
        type: 'text',
        width: '300px',
        hideInCardView: true,
        align: 'left',
      },
      {
        key: 'category',
        label: this.i18nService.translate('search.columns.category'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
      },
      {
        key: 'difficulty',
        label: this.i18nService.translate('search.columns.difficulty'),
        type: 'badge',
        sortable: true,
        align: 'left',
        width: '120px',
        render: (value) => {
          const colors: Record<string, string> = {
            BASIC: 'success',
            INTERMEDIATE: 'warning',
            ADVANCED: 'danger',
          };
          return {
            label: value
              ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
              : this.i18nService.translate('search.labels.notAvailable'),
            type: colors[value] || 'default',
          };
        },
      },
      {
        key: 'durationHours',
        label: this.i18nService.translate('search.columns.durationHours'),
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
      },
      {
        key: 'cost',
        label: this.i18nService.translate('search.columns.cost'),
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
        render: (value) =>
          value
            ? `$${parseFloat(value).toFixed(2)}`
            : this.i18nService.translate('search.labels.free'),
      },
      {
        key: 'active',
        label: this.i18nService.translate('search.columns.active'),
        type: 'boolean',
        sortable: true,
        filterable: true,
        width: '100px',
        align: 'center',
      },
    ];
  }

  /** Genera columnas para trabajos (obsoleto, mantener por compatibilidad) */
  private generateColumnsFromJob(job: any): TableColumn[] {
    return [
      {
        key: 'title',
        label: this.i18nService.translate('search.columns.title'),
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'description',
        label: this.i18nService.translate('search.columns.description'),
        type: 'text',
        width: '300px',
        hideInCardView: true,
        align: 'left',
      },
      {
        key: 'categoryLabel',
        label: this.i18nService.translate('search.columns.category'),
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '130px',
        align: 'left',
      },
      {
        key: 'educationLabel',
        label: this.i18nService.translate('search.columns.education'),
        type: 'text',
        sortable: true,
        width: '150px',
        align: 'left',
        render: (value) => value?.replace(/_/g, ' '),
      },
      {
        key: 'contractLabel',
        label: this.i18nService.translate('search.columns.contract'),
        type: 'badge',
        width: '120px',
        align: 'center',
        hideInCardView: true,
        render: (value) => ({ label: value?.replace('_', ' '), type: 'info' }),
      },
      {
        key: 'workModalityLabel',
        label: this.i18nService.translate('search.columns.workModality'),
        type: 'badge',
        width: '120px',
        align: 'center',
        hideInCardView: true,
        render: (value) => ({
          label: value?.replace('_', ' '),
          type: 'secondary',
        }),
      },
      {
        key: 'salaryRange',
        label: this.i18nService.translate('search.columns.salary'),
        type: 'text',
        width: '150px',
        align: 'center',
        render: (_, row) => `${row.salaryMin}€ - ${row.salaryMax}€`,
      },
      {
        key: 'location',
        label: this.i18nService.translate('search.columns.location'),
        type: 'text',
        width: '180px',
        align: 'left',
      },
      {
        key: 'remoteFriendly',
        label: this.i18nService.translate('search.columns.remote'),
        type: 'boolean',
        width: '100px',
        align: 'center',
      },
      {
        key: 'visaSponsorship',
        label: this.i18nService.translate('search.columns.visa'),
        type: 'boolean',
        width: '100px',
        hideInCardView: true,
        align: 'center',
      },
      {
        key: 'perks',
        label: this.i18nService.translate('search.columns.benefits'),
        type: 'text',
        width: '250px',
        hideInCardView: true,
        align: 'left',
      },
      {
        key: 'skillsLabels',
        label: this.i18nService.translate('search.columns.skills'),
        type: 'badge',
        width: '250px',
        hideInCardView: true,
        align: 'left',
        render: (skills: string[]) =>
          skills?.map((s) => s.replace(/_/g, ' ')).join(', '),
      },
      {
        key: 'vacancies',
        label: this.i18nService.translate('search.columns.vacancies'),
        type: 'text',
        width: '180px',
        align: 'center',
        hideInCardView: true,
        render: (vacancies: any[]) =>
          vacancies?.length
            ? `${vacancies.length} ${this.i18nService.translate('search.labels.open')}`
            : '0',
      },
      {
        key: 'active',
        label: this.i18nService.translate('search.columns.active'),
        type: 'boolean',
        sortable: true,
        width: '100px',
        align: 'center',
        hideInCardView: true,
      },
    ];
  }

  // ==================== MÉTODOS DE FORMATEO ====================

  /** Formatea el tipo de contrato para mostrar */
  private formatContractType(contractType: string): string {
    const labels: Record<string, string> = {
      FULL_TIME: 'Jornada Completa',
      PART_TIME: 'Media Jornada',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Freelance',
    };
    return labels[contractType] || contractType;
  }

  /** Formatea la modalidad de trabajo para mostrar */
  private formatWorkModality(workModality: string): string {
    const labels: Record<string, string> = {
      ONSITE: 'Presencial',
      HYBRID: 'Híbrido',
      REMOTE: 'Remoto',
    };
    return labels[workModality] || workModality;
  }

  /** Normaliza el tipo de contrato para usar en traducciones */
  normalizeContractType = (type: string): string => {
    switch (type) {
      case 'FULL_TIME':
        return 'full_time';
      case 'PART_TIME':
        return 'part_time';
      case 'TEMPORARY':
        return 'temporary';
      case 'FREELANCE':
        return 'freelance';
      default:
        return 'full_time';
    }
  };

  /** Normaliza la modalidad de trabajo para usar en traducciones */
  normalizeWorkModality = (modality: string): string => {
    switch (modality) {
      case 'ONSITE':
        return 'onsite';
      case 'HYBRID':
        return 'hybrid';
      case 'REMOTE':
        return 'remote';
      default:
        return 'onsite';
    }
  };

  /** Normaliza el nivel educativo para usar en traducciones */
  normalizeEducationLevel = (level: string): string => {
    switch (level) {
      case 'NONE':
        return 'none';
      case 'BASIC':
        return 'basic';
      case 'SECONDARY':
        return 'secondary';
      case 'VOCATIONAL':
        return 'vocational';
      case 'TECHNICAL':
        return 'technical';
      case 'HIGH_SCHOOL':
        return 'highschool';
      case 'UNIVERSITY':
        return 'university';
      default:
        return 'none';
    }
  };

  /** Calcula el match entre un trabajo y un personaje */
  calculateMatch(job: any, character: any): number {
    const characterXp = (character.xpAcademy ?? 0) + (character.xpJobs ?? 0);
    const requiredXp = Math.max(
      job.minXp ?? 0,
      job.experienceRequired?.minXp ?? 0,
    );
    if (characterXp < requiredXp) return 0;
    return 100;
  }

  // ==================== MÉTODOS DE EVENTOS UI ====================

  /** Maneja el clic en una fila de la tabla */
  onRowClick(row: any) {
    if (this.typeSearch === 'searchFormations') {
      this.router.navigate(['/formationsearch', row.id]);
    } else if (this.typeSearch === 'searchJobs') {
      this.router.navigate(['/jobsearch', row.id]);
      this.row = row;
      this.showModal = true;
    } else {
      const url: string = endpoint + 'formations/' + row.trainingId;
      this.baseService.getItems(url).subscribe((resp: any) => {
        this.row = resp;
        this.showModal = true;
      });
    }
  }

  /** Maneja el clic en una acción de la tabla */
  onActionClick(event: { action: TableAction; row: any }) {
    switch (event.action.id) {
      case 'edit':
        this.editCourse(event.row);
        break;
      case 'delete':
        this.deleteCourse(event.row);
        break;
      case 'enroll':
        this.enrollCourse(event.row);
        break;
    }
  }

  /** Maneja la carga de más datos (scroll infinito) */
  onLoadMore() {
    console.log('Cargando más datos...');
  }

  /** Maneja el cambio de selección en la tabla */
  onSelectionChange(selectedRows: any[]) {
    console.log('Filas seleccionadas:', selectedRows.length);
  }

  /** Maneja la acción masiva en la tabla */
  onBulkAction(selectedIds: any[]) {
    console.log('Acción masiva en:', selectedIds);
  }

  /** Maneja el clic en "ver más" - carga siguiente página */
  onPlusData(selectedIds: any) {
    this.loadCoursesJobs(this.pageSelect + 1);
  }

  /** Edita un curso */
  editCourse(course: any) {
    console.log('Editando curso:', course);
  }

  /** Elimina un curso */
  deleteCourse(course: any) {
    console.log('Eliminando curso:', course);
  }

  /** Inscribe en un curso */
  enrollCourse(course: any) {
    console.log('Inscribiendo en curso:', course);
  }

  /** Recarga los datos de cursos */
  refreshDataCourse() {
    this.loadCoursesCourse();
  }

  /** Recarga los datos de trabajos */
  refreshDataJobs() {
    this.loadCoursesJobs();
  }

  /** Establece el estado de carga */
  setLoanding(event: any) {
    this.loading = event;
  }

  /** Cierra el modal de alerta */
  closedModal() {
    this.modalAlert = false;
  }

  // ==================== MÉTODOS DE SUSCRIPCIÓN ====================

  /** Suscribe a un trabajo */
  subscribe(event: any) {
    const pa: number = this.userService.pa || 0;
    const url = endpoint + 'jobs/applications';
    if (this.userService.user?.persons?.jobs.length > 0 && !this.modalAlert) {
      this.modalAlert = true;
      this.eventAler = event;
      return;
    }
    const entity: CharacterTrainingDto = this.mapToCharacterTraining(
      this.userService.user?.persons?.id,
      event,
    );
    this.showSaveNotification = false;
    this.isLoading = true;
    this.baseService.postItem(url, entity).subscribe((resp: any) => {
      this.userService.pa = pa - 2;
      this.refreshDataJobs();
      setTimeout(() => {
        this.showSaveNotification = true;
        this.userService.reloadData();
        this.isLoading = false;
        this.showSaveNotification = true;
        this.showModal = false;
        this.modalAlert = false;
        this.text_notification = this.i18nService.translate(
          'search.notifications.jobApplicationSuccess',
        );
      }, 3000);
    });
  }

  /** Suscribe a un curso */
  subscribeCourse(event: any) {
    const pa: number = this.userService.pa || 0;
    const url =
      endpoint + 'trainer/subscribe/' + this.userService.user?.persons?.id;
    this.showSaveNotification = false;
    this.isLoading = true;
    const payload = this.mapEventToTrainingProgress(
      event,
      this.userService.user?.persons?.id,
    );
    this.baseService.postItem(url, payload).subscribe((resp: any) => {
      this.userService.pa = pa - 2;
      this.refreshDataCourse();
      setTimeout(() => {
        this.showSaveNotification = true;
        this.userService.reloadData();
        this.isLoading = false;
        this.showSaveNotification = true;
        this.showModal = false;
        this.modalAlert = false;
        this.text_notification = this.i18nService.translate(
          'search.notifications.courseSubscriptionSuccess',
        );
      }, 3000);
    });
  }

  /** Mapea un evento a TrainingProgress */
  mapEventToTrainingProgress(event: any, characterId: number) {
    return {
      characterId: characterId,
      trainingId: event.id,
      trainingName: event.name,
      trainingType: event.type,
      trainingDifficulty: event.difficulty,
      status: 'AVAILABLE',
      progress: 0,
      investedHours: 0,
      startedAt: null,
      finishedAt: null,
      academicXpGained: 0,
      applied: false,
    };
  }

  /** Mapea a CharacterTrainingDto */
  mapToCharacterTraining(
    characterId: number,
    training: any,
  ): CharacterTrainingDto {
    return {
      id: 0,
      characterId: characterId,
      vacancyId: training.vacancies[0].id,
      positionId: training.id,
      appliedAt: '',
      status: 'AVAILABLE',
      matchedSkills: [],
      matchScore: 0,
    };
  }

  // ==================== MÉTODOS OBSOLETOS ====================

  /** Método obsoleto - usar subscribe() en su lugar */
  sharedJobs(vacancie: any) {
    const pa: number = JSON.parse(sessionStorage.getItem('pa')!);
    const url: string = endpoint + '/vacancies/subscribe';
    this.isLoading = true;
    let application: any;
    application.characterId = this.userService.user?.persons.id;
    application.vacancyId = vacancie.id;
    application.appliedAt = new Date();
    application.status = true;
    application.matchedSkills = 0;
    application.matchScore = 0;
    this.baseService
      .postItem(url, application)
      .pipe(finalize(() => (this.isLoading = false)))
      .subscribe({
        next: (resp: any) => console.log(resp),
        error: (error: any) => console.error(error),
      });
  }

  // ==================== MÉTODOS DE EVENTOS BACKEND ====================

  /** Maneja el ordenamiento desde el componente table - llama al backend */
  onBackendSort(event: { sortBy: string; sortDir: string }) {
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.currentPage = 0;
    this.loadCoursesJobs(0);
  }

  // 🔥 Manejar filtros desde el componente table (con múltiples valores)
  onBackendFilter(event: any) {
    console.log('Filtros recibidos del table:', event);

    const processedFilters: any = {};

    const fieldMapping: Record<string, string> = {
      positionTitle: 'positionTitles',
      companyName: 'companyNames',
      contractType: 'contractTypes',
      workModality: 'workModalities',
      weeklyHours: 'weeklyHours',
      schedule: 'schedule',
      salaryRange: 'salaryRange',
      availableSlots: 'availableSlots',
    };

    Object.keys(event).forEach((key) => {
      const values = event[key];

      if (values && values.length > 0) {
        const mappedKey = fieldMapping[key] || key;

        // 🔥 FORZAR que siempre sea un array
        // Si values ya es un array, lo usamos; si no, lo envolvemos en un array
        const valuesArray = Array.isArray(values) ? values : [values];

        processedFilters[mappedKey] = valuesArray;
      }
    });

    console.log(
      'Filtros procesados para backend (siempre arrays):',
      processedFilters,
    );

    this.backendFilters = processedFilters;
    this.currentPage = 0;
    this.loadCoursesJobs(0);
  }

  /** Maneja la búsqueda global desde el componente table - llama al backend */
  onBackendSearch(event: string) {
    console.log('Búsqueda global recibida:', event);

    // 🔥 Si el usuario escribe varias palabras separadas por espacios
    if (event && event.includes(' ')) {
      // Opción 1: Enviar como está (el backend hará LIKE con toda la frase)
      this.searchKeyword = event;

      // Opción 2: Dividir en palabras y enviar como array
      // const keywords = event.split(' ').filter(k => k.trim().length > 0);
      // this.searchKeyword = keywords;
    } else {
      this.searchKeyword = event;
    }

    this.currentPage = 0;
    this.loadCoursesJobs(0);
  }

  // 🔥 Método para cuando cambia el filtro de contrato
  onContractTypeChange(): void {
    this.loadCoursesJobs(0);
  }

  // 🔥 Método para cuando cambia el filtro de modalidad
  onWorkModalityChange(): void {
    this.loadCoursesJobs(0);
  }

  // 🔥 Método para aplicar filtros de salario
  onSalaryFilterChange(): void {
    this.loadCoursesJobs(0);
  }

  // 🔥 Resetear todos los filtros
  resetAllFilters(): void {
    this.selectedContractType = '';
    this.selectedWorkModality = '';
    this.minSalaryFilter = null;
    this.maxSalaryFilter = null;
    this.searchKeyword = '';
    this.sortBy = 'id';
    this.sortDir = 'asc';
    this.loadCoursesJobs(0);
  }

  /** Obtiene la categoría del usuario */
  private getUserCategory(): string {
    return this.userService.user?.persons.interests[0]?.toUpperCase() || '';
  }
}
