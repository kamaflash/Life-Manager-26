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
  @Input() typeSearch: string = 'modal';

  private destroy$ = new Subject<void>();
  columns: TableColumn[] = [];
  courses: any[] = []; // Un solo array para los datos
  actions: TableAction[] = [];
  config: TableConfig;
  loading = false;
  isLoading = false;
  showModal = false;
  showSaveNotification = false;
  row: any = {};
  account!: any;

  totalItems: number = 0;
  pageSelect: number = 0;

  modalAlert: boolean = false;
  eventAler: any;
  text_notification: string = '';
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
  page: number = 0;
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['typeSearch']) {
      this.typeSearch = changes['typeSearch'].currentValue;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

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

          // Configurar columnas basadas en los datos recibidos
          if (this.courses.length > 0) {
            // Generar columnas automáticamente desde el primer objeto
            if (this.typeSearch === 'searchFormations') {
              this.columns = this.generateColumnsFromCourseSearch(
                this.courses[0],
              );
            } else if (this.typeSearch === 'course') {
              this.columns = this.generateColumnsFromCourse(this.courses[0]);
            }
          } else {
            // Usar columnas predefinidas si no hay datos
            this.columns = this.tableConfig.getCourseColumns();
          }

          this.loading = false;
        },
        error: (error: any) => {
          console.error('Error loading courses:', error);
          this.loading = false;
          this.courses = [];
          this.columns = this.tableConfig.getCourseColumns(); // Columnas por defecto
        },
      });
  }

loadCoursesJobs(page: number = 0): void {
    this.loading = true;
    this.pageSelect = page;

    // Obtener la categoría del usuario
    const category = this.userService.user?.persons.interests[0]?.toUpperCase() || '';
    const city = this.userService.user?.persons.city || '';
    const skillsObj = this.userService.user?.persons.skills || {};
    const skills: string[] = Object.values(skillsObj).map(
        (skill: any) => skill.keyValue,
    );

    const filters: any = {
        active: true,
        page: page,
        size: 10
    };

    // 🔥 Agregar filtro de categoría si existe
    if (category) {
        filters.category = category;
    }

    // 🔥 Agregar filtro de ubicación si existe
    if (city) {
        filters.location = city;
    }

    // 🔥 Agregar filtro de habilidades si existen
    if (skills && skills.length > 0) {
        filters.skills = skills;
    }

    const url = `${endpoint}job-vacancies/search`;

    this.baseService.postItem(url, filters)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
            next: (resp: any) => {
                if (resp) {
                    const vacancies = Array.isArray(resp) ? resp : resp.content || resp.items || [];
                    this.totalItems = resp.totalElements || resp.totalItems || vacancies.length;

                    // 🔥 Mapeo completo con todos los campos
                    const mappedJobs = vacancies.map((vacancy: any) => ({
                        id: vacancy.id,
                        positionId: vacancy.positionId,
                        positionTitle: vacancy.positionTitle,
                        companyName: vacancy.companyName,
                        companyLogo: vacancy.companyLogo,
                        minSalary: vacancy.minSalary,
                        maxSalary: vacancy.maxSalary,
                        active: vacancy.active,
                        openingDate: vacancy.openingDate,
                        closingDate: vacancy.closingDate,
                        availableSlots: vacancy.availableSlots,
                        contractType: vacancy.contractType,
                        workModality: vacancy.workModality,
                        visaSponsorship: vacancy.visaSponsorship,
                        weeklyHours: vacancy.weeklyHours,
                        startTime: vacancy.startTime,
                        endTime: vacancy.endTime,
                        description: vacancy.description,
                        workingDays: vacancy.workingDays || [],
                        benefits: vacancy.benefits || [],
                        requirements: vacancy.requirements || [],
                        totalApplicants: vacancy.totalApplicants,
                        matchScore: vacancy.matchScore,
                        // Para mostrar en la tabla
                        salaryRange: vacancy.minSalary && vacancy.maxSalary
                            ? `${vacancy.minSalary}€ - ${vacancy.maxSalary}€`
                            : 'Negociable'
                    }));

                    if (page === 0) {
                        this.courses = [];
                    }

                    this.courses = [...this.courses, ...mappedJobs];

                    if (this.courses.length > 0) {
                        this.columns = this.generateColumnsFromVacancy();
                    } else {
                        this.columns = this.generateColumnsFromVacancy();
                    }
                }
                this.loading = false;
            },
            error: (error: any) => {
                console.error('Error loading job vacancies:', error);
                this.loading = false;
                this.courses = [];
                this.columns = this.generateColumnsFromVacancy();
            }
        });
}

// Generar columnas estáticas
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
            width: '180px',
            align: 'left',
        },
        {
            key: 'contractType',
            label: this.i18nService.translate('search.columns.contract'),
            type: 'text',
            width: '130px',
            align: 'center',
            render: (value) => this.formatContractType(value)
        },
        {
            key: 'workModality',
            label: this.i18nService.translate('search.columns.workModality'),
            type: 'text',
            width: '120px',
            align: 'center',
            render: (value) => this.formatWorkModality(value)
        },
        {
            key: 'weeklyHours',
            label: this.i18nService.translate('search.columns.weeklyHours'),
            type: 'number',
            width: '100px',
            align: 'center',
            render: (value) => `${value || 40}h`
        },
        {
            key: 'schedule',
            label: this.i18nService.translate('search.columns.schedule'),
            type: 'text',
            width: '140px',
            align: 'center',
            render: (_, row) => {
                if (row.startTime && row.endTime) {
                    return `${row.startTime.substring(0, 5)} - ${row.endTime.substring(0, 5)}`;
                }
                return 'Flexible';
            }
        },
        {
            key: 'salaryRange',
            label: this.i18nService.translate('search.columns.salary'),
            type: 'text',
            width: '150px',
            align: 'center',
        },
        {
            key: 'availableSlots',
            label: this.i18nService.translate('search.columns.vacancies'),
            type: 'number',
            width: '100px',
            align: 'center',
        },
    ];
}

// Métodos auxiliares para formatear
private formatContractType(contractType: string): string {
    const labels: { [key: string]: string } = {
        'FULL_TIME': 'Jornada Completa',
        'PART_TIME': 'Media Jornada',
        'INTERNSHIP': 'Prácticas',
        'FREELANCE': 'Freelance'
    };
    return labels[contractType] || contractType;
}

private formatWorkModality(workModality: string): string {
    const labels: { [key: string]: string } = {
        'ONSITE': 'Presencial',
        'HYBRID': 'Híbrido',
        'REMOTE': 'Remoto'
    };
    return labels[workModality] || workModality;
}

// 🔥 Método para obtener la categoría del usuario (si la necesitas en otro lado)
private getUserCategory(): string {
    return this.userService.user?.persons.interests[0]?.toUpperCase() || '';
}

  calculateMatch(job: any, character: any): number {
    const characterXp = (character.xpAcademy ?? 0) + (character.xpJobs ?? 0);

    const requiredXp = Math.max(
      job.minXp ?? 0,
      job.experienceRequired?.minXp ?? 0,
    );

    // 🔥 Si no llega al mínimo requerido → fuera automáticamente
    if (characterXp < requiredXp) {
      return 0;
    }

    return 100; // Si cumple, es apto
  }
  normalizeContractType = (type: string) => {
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
  // Método para generar columnas dinámicamente desde un curso
  private generateColumnsFromCourse(course: any): TableColumn[] {
    // Devuelve EXACTAMENTE estas columnas, sin filtrar por propiedades del objeto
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
          const colors: { [key: string]: string } = {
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
        render: (value) => ({
          label: value?.replace('_', ' '),
          type: 'info',
        }),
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
        render: (vacancies: any[]) => {
          if (!vacancies?.length) return '0';
          return `${vacancies.length} ${this.i18nService.translate('search.labels.open')}`;
        },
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

  // Event handlers
  onRowClick(row: any) {
    if (this.typeSearch === 'searchFormations') {
      this.router.navigate(['/formationsearch', row.id]);
    } else if (this.typeSearch === 'searchJobs') {
      this.router.navigate(['/jobsearch', row.id]);

      this.row = row;
      this.showModal = true;
    } else {
      const url: string = endpoint + 'formations/' + row.trainingId;
      console.log(url);
      this.baseService.getItems(url).subscribe((resp: any) => {
        this.row = resp;
        this.showModal = true;
      });
    }
  }

  onActionClick(event: { action: TableAction; row: any }) {
    console.log('Acción:', event.action.id, 'en fila:', event.row);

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
  normalizeWorkModality = (modality: string) => {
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
  onLoadMore() {
    console.log('Cargando más datos...');
    // Implementar paginación si es necesario
  }

  onSelectionChange(selectedRows: any[]) {
    console.log('Filas seleccionadas:', selectedRows.length);
  }

  onBulkAction(selectedIds: any[]) {
    console.log('Acción masiva en:', selectedIds);
  }
  onPlusData(selectedIds: any) {
    console.log('Acción masiva en:', selectedIds);
  }

  editCourse(course: any) {
    // Lógica para editar curso
    console.log('Editando curso:', course);
  }

  deleteCourse(course: any) {
    // Lógica para eliminar curso
    console.log('Eliminando curso:', course);
  }

  enrollCourse(course: any) {
    // Lógica para inscribir en curso
    console.log('Inscribiendo en curso:', course);
  }

  // Método para recargar datos
  refreshDataCourse() {
    this.loadCoursesCourse();
  }
  refreshDataJobs() {
    this.loadCoursesJobs();
  }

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
  mapEventToTrainingProgress(event: any, characterId: number) {
    return {
      // IDS
      characterId: characterId,
      trainingId: event.id,

      // INFO FRONT
      trainingName: event.name,
      trainingType: event.type,
      trainingDifficulty: event.difficulty,

      // PROGRESO (estado inicial)
      status: 'AVAILABLE',
      progress: 0,
      investedHours: 0,

      // FECHAS
      startedAt: null,
      finishedAt: null,

      // RESULTADO
      academicXpGained: 0,
      applied: false,
    };
  }
  mapToCharacterTraining(
    characterId: number,
    training: any,
  ): CharacterTrainingDto {
    return {
      id: 0, // se genera luego en backend si hace falta
      characterId: characterId,
      vacancyId: training.vacancies[0].id,
      positionId: training.id,
      appliedAt: '',
      status: 'AVAILABLE', // estado inicial
      matchedSkills: [],
      matchScore: 0,
    };
  }
  setLoanding(event: any) {
    this.loading = event;
  }
  normalizeEducationLevel = (level: string) => {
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
        next: (resp: any) => {
          console.log(resp);
        },
        error: (error: any) => {
          console.error(error);
        },
      });
  }
  closedModal() {
    this.modalAlert = false;
  }
}
