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
      this.refreshData();
    }
  }

  /** Se ejecuta al destruir el componente - limpia suscripciones */
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /** Se ejecuta al inicializar el componente */
  ngOnInit() {
    this.refreshData();
    this.account = this.userService.user?.persons.accounts[0];
  }

  // ==================== MÉTODOS DE CARGA DE DATOS UNIFICADOS ====================

  /** Refresca los datos según el tipo de búsqueda */
  refreshData(page: number = 0): void {
    if (this.typeSearch === 'searchFormations' || this.typeSearch === 'course') {
      this.loadCourses(page);
    } else if (this.typeSearch === 'searchJobs' || this.typeSearch === 'jobs') {
      this.loadJobs(page);
    }
  }

  /** Carga formaciones con paginación, filtros y ordenamiento */
  loadCourses(page: number = 0): void {
  this.loading = true;
  this.pageSelect = page;

  const category = this.userService.user?.persons.interests[0]?.toUpperCase() || '';
  const level = this.userService.user?.persons.educationLevel || '';

  const filters: any = {
    page: page,
    size: this.pageSize,
    sortBy: this.sortBy,
    sortDir: this.sortDir,
  };

  // Filtros del perfil del usuario
  if (category) filters.category = category;
  if (level) filters.level = level;

  // 🔥 Aplicar filtros del componente table (ahora con la estructura correcta)
  if (this.backendFilters) {
    // Búsqueda global
    if (this.searchKeyword) {
      filters.searchTerm = this.searchKeyword;
    } else if (this.backendFilters.searchTerm) {
      filters.searchTerm = this.backendFilters.searchTerm;
    }

    // Categoría
    if (this.backendFilters.categories?.length > 0) {
      filters.category = this.backendFilters.categories[0];
    }

    // Nivel/Dificultad
    if (this.backendFilters.levels?.length > 0) {
      filters.level = this.backendFilters.levels[0];
    }

    // Rango de duración
    if (this.backendFilters.minDuration) {
      filters.minDuration = this.backendFilters.minDuration;
    }
    if (this.backendFilters.maxDuration) {
      filters.maxDuration = this.backendFilters.maxDuration;
    }

    // Rango de precio
    if (this.backendFilters.minPrice) {
      filters.minPrice = this.backendFilters.minPrice;
    }
    if (this.backendFilters.maxPrice) {
      filters.maxPrice = this.backendFilters.maxPrice;
    }

    // Duración directa
    if (this.backendFilters.durationRange?.length > 0) {
      const range = this.backendFilters.durationRange[0];
      const match = range.match(/(\d+)\s*-\s*(\d+)/);
      if (match) {
        filters.minDuration = parseInt(match[1], 10);
        filters.maxDuration = parseInt(match[2], 10);
      }
    }

    // Precio directo
    if (this.backendFilters.priceRange?.length > 0) {
      const range = this.backendFilters.priceRange[0];
      const match = range.match(/(\d+)€?\s*-\s*(\d+)€?/);
      if (match) {
        filters.minPrice = parseInt(match[1], 10);
        filters.maxPrice = parseInt(match[2], 10);
      }
    }
  }

  if (this.searchKeyword && !filters.searchTerm) {
    filters.searchTerm = this.searchKeyword;
  }

  console.log('Filtros enviados al backend para formaciones:', filters);

  const url = `${endpoint}trainer/available/${this.userService.user?.persons.id}/search`;

  this.baseService
      .postItem(url, filters)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (resp: any) => {
          if (resp.courses) {
            const courses = Array.isArray(resp.courses) ? resp.courses : [];
            this.totalItems = resp.totalItems || courses.length;
            this.currentPage = resp.currentPage || page;

            const mappedCourses = courses.map((course: any) => ({
              id: course.id,
              code: course.code,
              name: course.name,
              title: course.name,
              description: course.description,
              category: course.category,
              type: course.type,
              difficulty: course.difficulty,
              minEducationLevel: course.minEducationLevel,
              minAcademicLevel: course.minAcademicLevel,
              minAcademicXp: course.minAcademicXp,
              maxAcademicXp: course.maxAcademicXp,
              allowedCareers: course.allowedCareers,
              durationHours: course.durationHours,
              cost: course.cost,
              effort: course.effort,
              academicXpReward: course.academicXpReward,
              skillsUnlocked: course.skillsUnlocked,
              statRewards: course.statRewards,
              repeatable: course.repeatable,
              active: course.active,
              level: course.level,
              locked: course.locked,
              startTime: course.startTime,
              endTime: course.endTime,
              workingDays: course.workingDays,
              price: course.cost,
              duration: course.durationHours,
            }));

            if (page === 0) {
              this.courses = [];
            }
            this.courses = [...this.courses, ...mappedCourses];

            if (mappedCourses.length > 0) {
              this.columns = this.generateColumnsFromCourseSearch(mappedCourses[0]);
            } else if (this.courses.length === 0) {
              this.columns = this.tableConfig.getCourseColumns();
            }
          } else {
            this.courses = [];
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

  /** Carga vacantes de trabajo con paginación, filtros y ordenamiento */
  loadJobs(page: number = 0): void {
    this.loading = true;
    this.pageSelect = page;

    const category = this.userService.user?.persons.interests[0]?.toUpperCase() || '';

    // 🔥 Verificar si el personaje está estudiando (formaciones con ids 104 o 105)
    const isStudying = this.isCharacterStudying();

    const filters: any = {
      active: true,
      page: page,
      size: this.pageSize,
      sortBy: this.sortBy,
      sortDir: this.sortDir,
      characterId: this.userService.user?.persons.id,
      onlyWeekendJobs: isStudying  // 🔥 Enviar flag al backend
    };

    if (category) filters.categories = [category];

    if (this.backendFilters) {
      if (this.backendFilters.positionTitles?.length > 0) {
        filters.positionTitles = this.backendFilters.positionTitles;
      }
      if (this.backendFilters.companyNames?.length > 0) {
        filters.companyNames = this.backendFilters.companyNames;
      }
      if (this.backendFilters.contractTypes?.length > 0) {
        filters.contractTypes = this.backendFilters.contractTypes;
      }
      if (this.backendFilters.workModalities?.length > 0) {
        filters.workModalities = this.backendFilters.workModalities;
      }
      if (this.backendFilters.weeklyHours?.length > 0) {
        filters.weeklyHours = this.backendFilters.weeklyHours.map((h: any) => parseInt(h, 10));
      }
      if (this.backendFilters.schedule?.length > 0) {
        filters.schedule = this.backendFilters.schedule[0];
      }
      if (this.backendFilters.availableSlots?.length > 0) {
        filters.availableSlots = parseInt(this.backendFilters.availableSlots[0], 10);
      }
      if (this.backendFilters.salaryRange?.length > 0) {
        const range = this.backendFilters.salaryRange[0];
        const match = range.match(/(\d+)€?\s*-\s*(\d+)€?/);
        if (match) {
          filters.minSalary = parseInt(match[1], 10);
          filters.maxSalary = parseInt(match[2], 10);
        }
      }
      if (this.backendFilters.minSalary) {
        filters.minSalary = this.backendFilters.minSalary;
      }
      if (this.backendFilters.maxSalary) {
        filters.maxSalary = this.backendFilters.maxSalary;
      }
    }

    if (this.searchKeyword) {
      filters.keyword = this.searchKeyword;
    }

    console.log('Filtros enviados al backend para trabajos:', filters);
    console.log('Personaje está estudiando (solo fines de semana):', isStudying);

    const url = `${endpoint}job-vacancies/search/character/${this.userService.user?.persons.id}`;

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
              salaryRange: vacancy.minSalary && vacancy.maxSalary
                ? `${vacancy.minSalary}€ - ${vacancy.maxSalary}€`
                : 'Negociable',
              workingDays: vacancy.workingDays, // 🔥 Para depuración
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

  /**
   * 🔥 Método para verificar si el personaje está estudiando
   * Verifica si tiene formaciones activas con ids 104 o 105
   */
  private isCharacterStudying(): boolean {
    const trainings = this.userService.user?.persons?.education || [];
    const studyingIds = [104, 105];

    const isStudying = trainings.some((training:any) =>
      studyingIds.includes(training.trainingId) &&
      training.status === 'IN_PROGRESS'
    );

    console.log('Verificando si el personaje está estudiando:', isStudying);
    console.log('Trainings activas:', trainings.filter((t:any) => t.status === 'IN_PROGRESS'));

    return isStudying;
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

  /** Genera las columnas para la búsqueda de formaciones */
  private generateColumnsFromCourseSearch(course: any): TableColumn[] {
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
      key: 'durationHours',
      label: this.i18nService.translate('search.columns.durationHours'),
      type: 'number',
      sortable: true,
      filterable: true,
      width: '80px',
      align: 'center',
      render: (value) => `${value || 0}h`,
    },
    {
      key: 'cost',
      label: this.i18nService.translate('search.columns.cost'),
      type: 'number',
      sortable: true,
      filterable: true,
      width: '80px',
      align: 'center',
    },
    {
      key: 'academicXpReward',
      label: this.i18nService.translate('search.columns.xpReward'),
      type: 'number',
      sortable: true,
      width: '100px',
      align: 'center',
      render: (value) => `${value || 0} XP`,
    },
    {
      key: 'active',
      label: this.i18nService.translate('search.columns.active'),
      type: 'boolean',
      sortable: true,
      filterable: true,
      width: '80px',
      align: 'center',
    },
  ];
}

  /** Genera las columnas para los cursos del usuario (training en progreso) */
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

  // ==================== MÉTODOS DE FORMATEO ====================

  private formatContractType(contractType: string): string {
    const labels: Record<string, string> = {
      FULL_TIME: 'Jornada Completa',
      PART_TIME: 'Media Jornada',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Freelance',
    };
    return labels[contractType] || contractType;
  }

  private formatWorkModality(workModality: string): string {
    const labels: Record<string, string> = {
      ONSITE: 'Presencial',
      HYBRID: 'Híbrido',
      REMOTE: 'Remoto',
    };
    return labels[workModality] || workModality;
  }

  // ==================== MÉTODOS DE EVENTOS UI ====================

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

  onLoadMore() {
    console.log('Cargando más datos...');
  }

  onSelectionChange(selectedRows: any[]) {
    console.log('Filas seleccionadas:', selectedRows.length);
  }

  onBulkAction(selectedIds: any[]) {
    console.log('Acción masiva en:', selectedIds);
  }

  onPlusData(selectedIds: any) {
    this.refreshData(this.pageSelect + 1);
  }

  editCourse(course: any) {
    console.log('Editando curso:', course);
  }

  deleteCourse(course: any) {
    console.log('Eliminando curso:', course);
  }

  enrollCourse(course: any) {
    console.log('Inscribiendo en curso:', course);
  }

  refreshDataCourse() {
    this.refreshData(0);
  }

  refreshDataJobs() {
    this.refreshData(0);
  }

  setLoanding(event: any) {
    this.loading = event;
  }

  closedModal() {
    this.modalAlert = false;
  }

  // ==================== MÉTODOS DE SUSCRIPCIÓN ====================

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

  subscribeCourse(event: any) {
    const pa: number = this.userService.pa || 0;
    const url = endpoint + 'trainer/subscribe/' + this.userService.user?.persons?.id;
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

  mapToCharacterTraining(characterId: number, training: any): CharacterTrainingDto {
    return {
      id: 0,
      characterId: characterId,
      vacancyId: training.vacancies?.[0]?.id,
      positionId: training.id,
      appliedAt: '',
      status: 'AVAILABLE',
      matchedSkills: [],
      matchScore: 0,
    };
  }

  // ==================== MÉTODOS DE EVENTOS BACKEND ====================

  onBackendSort(event: { sortBy: string; sortDir: string }) {
    this.sortBy = event.sortBy;
    this.sortDir = event.sortDir;
    this.currentPage = 0;
    this.refreshData(0);
  }

  onBackendFilter(event: any) {
  console.log('Filtros recibidos del table:', event);

  const processedFilters: any = {};

  if (this.typeSearch === 'searchJobs' || this.typeSearch === 'jobs') {
    // 🔥 Mapeo para JOBS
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
        const valuesArray = Array.isArray(values) ? values : [values];
        processedFilters[mappedKey] = valuesArray;
      }
    });
  }
  else if (this.typeSearch === 'searchFormations' || this.typeSearch === 'course') {
    // 🔥 Mapeo para TRAININGS (formaciones)
    Object.keys(event).forEach((key) => {
      const values = event[key];
      if (values && values.length > 0) {
        const valuesArray = Array.isArray(values) ? values : [values];

        // Mapear según el campo
        switch (key) {
          case 'name':
            processedFilters.searchTerm = valuesArray[0];
            break;
          case 'category':
            processedFilters.categories = valuesArray;
            break;
          case 'difficulty':
            processedFilters.levels = valuesArray;
            break;
          case 'durationHours':
            // Si es un rango, procesarlo
            const durationValue = valuesArray[0];
            const durationMatch = durationValue.match(/(\d+)\s*-\s*(\d+)/);
            if (durationMatch) {
              processedFilters.minDuration = parseInt(durationMatch[1], 10);
              processedFilters.maxDuration = parseInt(durationMatch[2], 10);
            } else if (durationValue.includes('+')) {
              const minVal = parseInt(durationValue.replace('+', ''), 10);
              processedFilters.minDuration = minVal;
            } else {
              processedFilters.durationRange = valuesArray;
            }
            break;
          case 'cost':
            // Si es un rango de precio
            const priceValue = valuesArray[0];
            const priceMatch = priceValue.match(/(\d+)€?\s*-\s*(\d+)€?/);
            if (priceMatch) {
              processedFilters.minPrice = parseInt(priceMatch[1], 10);
              processedFilters.maxPrice = parseInt(priceMatch[2], 10);
            } else if (priceValue.includes('+')) {
              const minVal = parseInt(priceValue.replace('+', ''), 10);
              processedFilters.minPrice = minVal;
            } else {
              processedFilters.priceRange = valuesArray;
            }
            break;
          case 'active':
            processedFilters.active = valuesArray[0] === 'true';
            break;
          default:
            processedFilters[key] = valuesArray;
        }
      }
    });
  }

  console.log('Filtros procesados para backend:', processedFilters);

  this.backendFilters = processedFilters;
  this.currentPage = 0;
  this.refreshData(0);
}

  onBackendSearch(event: string) {
    this.searchKeyword = event;
    this.currentPage = 0;
    this.refreshData(0);
  }

  onContractTypeChange(): void {
    this.refreshData(0);
  }

  onWorkModalityChange(): void {
    this.refreshData(0);
  }

  onSalaryFilterChange(): void {
    this.refreshData(0);
  }

  resetAllFilters(): void {
    this.selectedContractType = '';
    this.selectedWorkModality = '';
    this.minSalaryFilter = null;
    this.maxSalaryFilter = null;
    this.searchKeyword = '';
    this.sortBy = 'id';
    this.sortDir = 'asc';
    this.backendFilters = {};
    this.refreshData(0);
  }

  private getUserCategory(): string {
    return this.userService.user?.persons.interests[0]?.toUpperCase() || '';
  }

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
}
