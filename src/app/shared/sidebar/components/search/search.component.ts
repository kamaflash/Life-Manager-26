import { Vacancy } from './../info-modal/job-offer-card/job-offer-card.component';
import {
  Component,
  Input,
  OnChanges,
  OnInit,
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
import { finalize } from 'rxjs';
import {
  CATEGORY_LABELS,
  EDUCATION_LABELS,
  SKILL_LABELS,
} from '../../../../core/constantes';
import { ModalComponent } from "../../../modal/modal.component";
import { CommonModule } from '@angular/common';

const endpoint = environment.baseUrlSpring;

@Component({
  selector: 'app-search',
  imports: [
    TableComponent,
    CourseCardComponent,
    SnackbarComponent,
    JobOfferCardComponent,
    ModalComponent,
    CommonModule
],
  templateUrl: './search.component.html',
  styleUrl: './search.component.scss',
})
export class SearchComponent implements OnInit, OnChanges {
  @Input() typeSearch: string = 'modal';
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

  modalAlert:boolean = false
  eventAler:any
  text_notification:string = "";
  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private tableConfig: TableConfigService,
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
      endpoint +
      'trainer/character/' +
      this.userService.user?.persons.id +
      '/available';
    if (this.typeSearch === 'course') {
      url =
        endpoint +
        'trainer/character/' +
        this.userService.user?.persons.id +
        '/trainings';
    }

    this.baseService.getItems(url).subscribe({
      next: (resp: any) => {
        this.courses = resp.formations || resp;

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
      error: (error) => {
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

    const category =
      this.userService.user?.persons.interests[0]?.toUpperCase() || '';
      const userXpAcademy =
      this.userService.user?.persons.xpAcademy || 0;
      const userXpJobs =
      this.userService.user?.persons.xpJobs || 0;
    const city = this.userService.user?.persons.city || '';
    const minMatch = 50;
    const skillsObj = this.userService.user?.persons.skills || {};
    const skills: string[] = Object.values(skillsObj).map(
      (skill: any) => skill.keyValue,
    );

    // Ahora sí puedes crear los parámetros
    const skillParams = skills
      .map((skill) => `skills=${encodeURIComponent(skill)}`)
      .join('&');

    let url = `${endpoint}jobs/positions/category/${category}/${this.userService.user?.persons.id}?minMatch=${minMatch}&page=${page}&size=10${skillParams ? '&' + skillParams : ''}`;

    if (this.typeSearch === 'course') {
      url =
        endpoint +
        'trainer/character/' +
        this.userService.user?.persons.id +
        '/trainings';
    }

    this.baseService.getItems(url).subscribe({
      next: (resp: any) => {
        if(resp) {
          this.totalItems = resp.totalItems ?? 0;

        const mappedJobs = (resp.jobs || []).map((job: any) => ({
          ...job,
          skillsLabels:
            job.requiredSkills?.map((skill: any) => SKILL_LABELS[skill]) || [],
          categoryLabel: CATEGORY_LABELS[job.category],
          educationLabel:
            EDUCATION_LABELS[
              this.normalizeEducationLevel(job.requiredEducationLevel)
            ],
          contractLabel:
            CONTRACT_LABELS[this.normalizeContractType(job.contractType)],
          workModalityLabel:
            WORK_MODALITY_LABELS[this.normalizeWorkModality(job.workModality)],
            vacancy: job.vacancies?.length > 0 ? job.vacancies[0] : null,
        }));

        // Si es primera página → resetea
        if (page === 0) {
          this.courses = [];
        }

        // Añadir datos nuevos (inmutabilidad)
        this.courses = [...this.courses, ...mappedJobs];



        // Generar columnas correctamente
        if (this.courses.length > 0) {
          if (this.typeSearch === 'searchJobs') {
            // 👇 PASA SOLO UN OBJETO, no el array entero
            this.columns = this.generateColumnsFromJob(this.courses[0]);
          } else {
            this.columns = this.generateColumnsFromCourse(this.courses[0]);
          }
        } else {
          this.columns = this.tableConfig.getCourseColumns();
        }
        }


        this.loading = false;
      },

      error: (error) => {
        console.error('Error loading courses:', error);
        this.loading = false;
        this.courses = [];
        this.columns = this.tableConfig.getCourseColumns();
      },
    });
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
        label: 'Nombre',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'trainingType',
        label: 'Tipo',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
        render: (value) => {
          const types: { [key: string]: string } = {
            COURSE: 'Curso',
            DEGREE: 'Grado',
            MASTER: 'Máster',
            CERTIFICATION: 'Certificación',
            WORKSHOP: 'Taller',
          };
          return {
            label: types[value] || value,
            type: 'primary',
          };
        },
      },
      {
        key: 'trainingDifficulty',
        label: 'Dificultad',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
        render: (value) => {
          const colors: { [key: string]: string } = {
            BASIC: 'success',
            INTERMEDIATE: 'warning',
            ADVANCED: 'danger',
            EXPERT: 'danger',
          };
          return {
            label: value
              ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
              : 'N/A',
            type: colors[value] || 'default',
          };
        },
      },
      {
        key: 'status',
        label: 'Estado',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
        render: (value) => {
          const statusColors: { [key: string]: string } = {
            AVAILABLE: 'info',
            IN_PROGRESS: 'warning',
            COMPLETED: 'success',
            FAILED: 'danger',
          };
          return {
            label: value.replace('_', ' '),
            type: statusColors[value] || 'default',
          };
        },
      },
      {
        key: 'progress',
        label: 'Progreso (%)',
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
        render: (value) => `${value || 0}%`,
      },
      {
        key: 'investedHours',
        label: 'Horas Invertidas',
        type: 'number',
        sortable: true,
        width: '120px',
        align: 'center',
      },
      {
        key: 'startedAt',
        label: 'Inicio',
        type: 'date',
        sortable: true,
        width: '160px',
        align: 'center',
        render: (value) =>
          value ? new Date(value).toLocaleString() : 'Sin iniciar',
      },
      {
        key: 'finishedAt',
        label: 'Fin',
        type: 'date',
        sortable: true,
        width: '160px',
        align: 'center',
        render: (value) =>
          value ? new Date(value).toLocaleString() : 'No finalizado',
      },
      {
        key: 'applied',
        label: 'Aplicado',
        type: 'boolean',
        sortable: true,
        width: '100px',
        align: 'center',
      },
      {
        key: 'cost',
        label: 'Costo (€)',
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
        render: (value) =>
          value ? `$${parseFloat(value).toFixed(2)}` : 'Gratis',
      },
    ];
  }
  private generateColumnsFromCourseSearch(course: any): TableColumn[] {
    // Devuelve EXACTAMENTE estas columnas, sin filtrar por propiedades del objeto
    return [
      {
        key: 'name',
        label: 'Nombre',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'description',
        label: 'Descripción',
        type: 'text',
        width: '300px',
        hideInCardView: true,
        align: 'left',
      },
      {
        key: 'category',
        label: 'Categoría',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '120px',
        align: 'left',
      },
      {
        key: 'difficulty',
        label: 'Dificultad',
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
              : 'N/A',
            type: colors[value] || 'default',
          };
        },
      },
      {
        key: 'durationHours',
        label: 'Duración (h)',
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
      },
      {
        key: 'cost',
        label: 'Costo (€)',
        type: 'number',
        sortable: true,
        width: '100px',
        align: 'center',
        render: (value) =>
          value ? `$${parseFloat(value).toFixed(2)}` : 'Gratis',
      },
      {
        key: 'active',
        label: 'Activo',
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
        label: 'Título',
        type: 'text',
        sortable: true,
        filterable: true,
        width: '200px',
        align: 'left',
      },
      {
        key: 'description',
        label: 'Descripción',
        type: 'text',
        width: '300px',
        hideInCardView: true,
        align: 'left',
      },
      {
        key: 'categoryLabel',
        label: 'Categoría',
        type: 'badge',
        sortable: true,
        filterable: true,
        width: '130px',
        align: 'left',
      },
      {
        key: 'educationLabel',
        label: 'Educación',
        type: 'text',
        sortable: true,
        width: '150px',
        align: 'left',
        render: (value) => value?.replace(/_/g, ' '),
      },
      {
        key: 'contractLabel',
        label: 'Contrato',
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
        label: 'Modalidad',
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
        label: 'Salario',
        type: 'text',
        width: '150px',
        align: 'center',
        render: (_, row) => `${row.salaryMin}€ - ${row.salaryMax}€`,
      },
      {
        key: 'location',
        label: 'Ubicación',
        type: 'text',
        width: '180px',
        align: 'left',
      },
      {
        key: 'remoteFriendly',
        label: 'Remoto',
        type: 'boolean',
        width: '100px',
        align: 'center',
      },
      {
        key: 'visaSponsorship',
        label: 'Visa',
        type: 'boolean',
        width: '100px',
        hideInCardView: true,
        align: 'center',
      },
      {
        key: 'perks',
        label: 'Beneficios',
        type: 'text',
        width: '250px',
        hideInCardView: true,
        align: 'left',
      },
      {
        key: 'skillsLabels',
        label: 'Habilidades',
        type: 'badge',
        width: '250px',
        hideInCardView: true,
        align: 'left',
        render: (skills: string[]) =>
          skills?.map((s) => s.replace(/_/g, ' ')).join(', '),
      },
      {
        key: 'vacancies',
        label: 'Vacantes',
        type: 'text',
        width: '180px',
        align: 'center',
        hideInCardView: true,
        render: (vacancies: any[]) => {
          if (!vacancies?.length) return '0';
          return `${vacancies.length} abierta(s)`;
        },
      },
      {
        key: 'active',
        label: 'Activo',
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
      this.row = row;
      this.showModal = true;
    } else if (this.typeSearch === 'searchJobs') {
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
    const pa:number = this.userService.pa || 5;

    const url = endpoint + 'jobs/applications';
    if(this.userService.user?.persons?.jobs.length > 0 && !this.modalAlert) {
      this.modalAlert = true;
      this.eventAler = event
      return
    }
    const entity: CharacterTrainingDto = this.mapToCharacterTraining(
      this.userService.user?.persons?.id,
      event,
    );
        this.showSaveNotification =false

    this.isLoading = true;
    this.baseService.postItem(url, entity).subscribe((resp: any) => {
      this.userService.pa = pa - 2;
      this.refreshDataJobs();
      setTimeout(() => {
        this.showSaveNotification =true
        this.userService.reloadData();
        this.isLoading = false;
        this.showSaveNotification = true;
        this.showModal = false;
        this.modalAlert = false;
this.text_notification = "¡Inscripción exitosa! Has aplicado a la oferta de trabajo.";
      }, 3000);
    });
  }

  subscribeCourse(event: any) {
    const pa:number = this.userService.pa || 5;

    const url = endpoint + 'trainer/subscribe/' + this.userService.user?.persons?.id;

        this.showSaveNotification =false

    this.isLoading = true;
    const payload = this.mapEventToTrainingProgress(event, this.userService.user?.persons?.id);
    this.baseService.postItem(url, payload).subscribe((resp: any) => {
      this.userService.pa = pa - 2;
      this.refreshDataCourse();
      setTimeout(() => {
        this.showSaveNotification =true
        this.userService.reloadData();
        this.isLoading = false;
        this.showSaveNotification = true;
        this.showModal = false;
        this.modalAlert = false;
        this.text_notification = "¡Inscripción exitosa! Te has subscrito a la formación.";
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
    applied: false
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
      appliedAt: "",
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
    const pa:number = JSON.parse(sessionStorage.getItem("pa")!);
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
        error: (error) => {
          console.error(error);
        },
      });
  }
  closedModal() {
    this.modalAlert = false;
  }
}
