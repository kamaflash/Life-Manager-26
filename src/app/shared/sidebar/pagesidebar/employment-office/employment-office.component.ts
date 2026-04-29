import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../core/pipes';
import { UserService } from '../../../../models/services/users/users.service';
import { SearchComponent } from "../../components/search/search.component";

@Component({
  selector: 'app-employment-office',
  standalone: true,
  imports: [CommonModule, TranslatePipe, SearchComponent],
  templateUrl: './employment-office.component.html',
  styleUrl: './employment-office.component.scss'
})
export class EmploymentOfficeComponent implements OnInit {

  activeTab: string = 'search';
  character: any;
  isLoading: boolean = false;

  // Datos de ejemplo para búsqueda de empleo
  jobListings: any[] = [];
  myApplications: any[] = [];
  interviews: any[] = [];

  tabs = [
    { id: 'search', label: 'jobOffice.tabs.search', icon: 'search', disabled: false },
    { id: 'documents', label: 'jobOffice.tabs.documents', icon: 'description', disabled: false },
    { id: 'unemployment', label: 'jobOffice.tabs.unemployment', icon: 'help', disabled: false }
  ];

  // Filtros de búsqueda
  searchFilters = {
    keyword: '',
    location: '',
    contractType: '',
    workModality: '',
    minSalary: null as number | null
  };

  contractTypes = [
    { value: 'PERMANENT', label: 'jobOffice.contractTypes.permanent' },
    { value: 'TEMPORARY', label: 'jobOffice.contractTypes.temporary' },
    { value: 'PART_TIME', label: 'jobOffice.contractTypes.partTime' },
    { value: 'INTERNSHIP', label: 'jobOffice.contractTypes.internship' },
    { value: 'FREELANCE', label: 'jobOffice.contractTypes.freelance' }
  ];

  workModalities = [
    { value: 'ONSITE', label: 'jobOffice.workModalities.onsite' },
    { value: 'REMOTE', label: 'jobOffice.workModalities.remote' },
    { value: 'HYBRID', label: 'jobOffice.workModalities.hybrid' }
  ];

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.character = this.userService.user?.persons;
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
  }

  getActiveTabLabel(): string {
    const tab = this.tabs.find(t => t.id === this.activeTab);
    return tab ? tab.label : '';
  }

  // Cargar ofertas de empleo
  loadJobListings(): void {
    this.isLoading = true;
    // Aquí llamarías a tu servicio para obtener ofertas de empleo
    // this.jobService.getJobs(this.searchFilters).subscribe(...)

    // Datos de ejemplo
    setTimeout(() => {
      this.jobListings = [
        {
          id: 1,
          title: 'Desarrollador Full Stack',
          company: 'Tech Solutions S.L.',
          location: 'Madrid',
          contractType: 'PERMANENT',
          workModality: 'HYBRID',
          minSalary: 35000,
          maxSalary: 45000,
          description: 'Buscamos desarrollador con experiencia en Angular y Spring Boot',
          requirements: ['Angular', 'Java', 'Spring Boot', 'TypeScript'],
          postedAt: new Date(),
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
        },
        {
          id: 2,
          title: 'Analista de Datos',
          company: 'Data Insights',
          location: 'Barcelona',
          contractType: 'PERMANENT',
          workModality: 'REMOTE',
          minSalary: 38000,
          maxSalary: 50000,
          description: 'Análisis de datos y creación de dashboards',
          requirements: ['Python', 'SQL', 'Power BI', 'Tableau'],
          postedAt: new Date(),
          deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000)
        },
        {
          id: 3,
          title: 'Project Manager',
          company: 'Global Corp',
          location: 'Valencia',
          contractType: 'PERMANENT',
          workModality: 'ONSITE',
          minSalary: 42000,
          maxSalary: 55000,
          description: 'Gestión de proyectos tecnológicos',
          requirements: ['Agile', 'Scrum', 'JIRA', 'Liderazgo'],
          postedAt: new Date(),
          deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)
        }
      ];
      this.isLoading = false;
    }, 500);
  }

  // Cargar mis solicitudes
  loadMyApplications(): void {
    // Aquí cargarías las solicitudes del usuario
    this.myApplications = [
      {
        id: 1,
        jobTitle: 'Desarrollador Full Stack',
        company: 'Tech Solutions S.L.',
        appliedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: 'PENDING',
        statusText: 'jobOffice.status.pending'
      },
      {
        id: 2,
        jobTitle: 'Analista de Datos',
        company: 'Data Insights',
        appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'REVIEWING',
        statusText: 'jobOffice.status.reviewing'
      }
    ];
  }

  // Cargar entrevistas
  loadInterviews(): void {
    this.interviews = [
      {
        id: 1,
        jobTitle: 'Desarrollador Full Stack',
        company: 'Tech Solutions S.L.',
        interviewDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        interviewTime: '10:00',
        modality: 'VIDEO_CALL',
        notes: 'Entrevista técnica con el equipo'
      }
    ];
  }

  // Buscar empleo
  searchJobs(): void {
    this.loadJobListings();
  }

  // Aplicar a una oferta
  applyToJob(job: any): void {
    console.log('Aplicando a:', job.title);
    // Aquí llamarías al servicio para aplicar
    // this.jobService.apply(job.id).subscribe(...)
  }

  // Ver detalles de la oferta
  viewJobDetails(job: any): void {
    console.log('Ver detalles de:', job.title);
    // Navegar a detalles o abrir modal
  }

  // Cancelar solicitud
  cancelApplication(application: any): void {
    console.log('Cancelando solicitud:', application.id);
  }

  // Confirmar asistencia a entrevista
  confirmInterview(interview: any): void {
    console.log('Confirmando entrevista:', interview.id);
  }

  // Reagendar entrevista
  rescheduleInterview(interview: any): void {
    console.log('Reagendando entrevista:', interview.id);
  }

  // Formatear fecha
  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  // Formatear salario
  formatSalary(salary: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0
    }).format(salary);
  }

  // Obtener clase del estado
  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      PENDING: 'theme-status-warning',
      REVIEWING: 'theme-status-info',
      ACCEPTED: 'theme-status-good',
      REJECTED: 'theme-status-bad',
      INTERVIEW_SCHEDULED: 'theme-status-info'
    };
    return classes[status] || 'theme-status-info';
  }

  // Obtener texto del tipo de contrato
  getContractTypeText(type: string): string {
    const types: Record<string, string> = {
      PERMANENT: 'Indefinido',
      TEMPORARY: 'Temporal',
      PART_TIME: 'Jornada parcial',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Freelance'
    };
    return types[type] || type;
  }

  // Obtener texto de modalidad
  getWorkModalityText(modality: string): string {
    const modalities: Record<string, string> = {
      ONSITE: 'Presencial',
      REMOTE: 'Remoto',
      HYBRID: 'Híbrido'
    };
    return modalities[modality] || modality;
  }
}
