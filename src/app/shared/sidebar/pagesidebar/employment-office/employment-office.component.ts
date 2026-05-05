import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../../../core/pipes';
import { UserService } from '../../../../models/services/users/users.service';
import { SearchComponent } from '../../components/search/search.component';
import { ActivatedRoute, Router } from '@angular/router';
import { RelocationProgressComponent } from '../../../relocation-progress/relocation-progress.component';
import { Subject, takeUntil } from 'rxjs';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { environment } from '../../../../../enviroments/environment';
const endpoint = environment.baseUrlSpring + 'systems';

@Component({
  selector: 'app-employment-office',
  standalone: true,
  imports: [
    CommonModule,
    TranslatePipe,
    SearchComponent,
    RelocationProgressComponent,
  ],
  templateUrl: './employment-office.component.html',
  styleUrl: './employment-office.component.scss',
})
export class EmploymentOfficeComponent implements OnInit, OnDestroy {
  activeTab: string = 'search';
  character: any;
  isLoading: boolean = false;
  jobListings: any[] = [];
  myApplications: any[] = [];
  interviews: any[] = [];
  loadSendLocation: boolean = false;

  tabs = [
    {
      id: 'search',
      label: 'jobOffice.tabs.search',
      icon: 'search',
      disabled: false,
    },
    {
      id: 'documents',
      label: 'jobOffice.tabs.documents',
      icon: 'description',
      disabled: false,
    },
    {
      id: 'unemployment',
      label: 'jobOffice.tabs.unemployment',
      icon: 'help',
      disabled: false,
    },
  ];

  searchFilters = {
    keyword: '',
    location: '',
    contractType: '',
    workModality: '',
    minSalary: null as number | null,
  };

  contractTypes = [
    { value: 'PERMANENT', label: 'jobOffice.contractTypes.permanent' },
    { value: 'TEMPORARY', label: 'jobOffice.contractTypes.temporary' },
    { value: 'PART_TIME', label: 'jobOffice.contractTypes.partTime' },
    { value: 'INTERNSHIP', label: 'jobOffice.contractTypes.internship' },
    { value: 'FREELANCE', label: 'jobOffice.contractTypes.freelance' },
  ];

  workModalities = [
    { value: 'ONSITE', label: 'jobOffice.workModalities.onsite' },
    { value: 'REMOTE', label: 'jobOffice.workModalities.remote' },
    { value: 'HYBRID', label: 'jobOffice.workModalities.hybrid' },
  ];

  destino: string = 'Oficina de empleo';
  origen: string = 'Oficina de empleo';
  private destroy$ = new Subject<void>();
  showRelocation: boolean = false;
  constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private baseService: BaseService,
  ) {}

  ngOnInit(): void {
    this.character = this.userService.user?.persons;
    if (this.userService.system) {
      this.origen = this.userService.system?.origen || 'Academia';
    }
    // 🔥 ACTUALIZAR EL SISTEMA INMEDIATAMENTE AL ENTRAR AL COMPONENTE
    // this.updateSystemOrigin();

    this.route.params.subscribe((params) => {
      const tabParam = params['tab'];
      if (tabParam && this.isValidTab(tabParam)) {
        this.activeTab = tabParam;
      } else {
        this.activeTab = 'search';
      }
      this.loadDataByTab();
    });

    this.route.queryParams.subscribe((params) => {
      if (params['search']) {
        this.searchFilters.keyword = params['search'];
      }
    });

    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons;
      });

    // También escuchar cambios del sistema por si acaso
    this.userService.systemChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((system) => {
        if (system && system.origen !== this.destino) {
        this.loadSendLocation = true;
          this.updateSystemOriginManual(this.destino);
        }
      });
  }

  // 🔥 NUEVO MÉTODO: Actualiza el origen en el sistema
  // private updateSystemOrigin(): void {
  //   const currentSystem = this.userService.system;

  //   if (currentSystem && currentSystem.origen !== this.destino) {
  //     const updatedSystem = { ...currentSystem, origen: this.destino };
  //     this.userService.system = updatedSystem; // Esto emite el cambio al sidebar
  //     this.loadSendLocation = false;
  //   } else if (!currentSystem) {
  //     // Si no hay sistema, esperar un momento y reintentar
  //     setTimeout(() => {
  //       this.updateSystemOrigin();
  //     }, 500);
  //   }
  // }
  updateSystemOriginManual(destination: string): void {
    const currentSystem = this.userService.system;

    if (!currentSystem || !currentSystem.id) {
      console.error('❌ No se encontró el sistema o el ID');
      //this.loadSendLocation = false;
      return;
    }

    // Fecha/hora actual
    const actualityAt = this.userService.system?.actualityAt
      ? this.userService.system?.actualityAt
      : new Date();

    // 🔥 URL CORRECTA: /{id}/{pa}/{destino}
    const url = `${endpoint}/${currentSystem.id}/${this.userService.system.origen}/${encodeURIComponent(destination)}`;


    this.baseService.putItem(url, actualityAt).subscribe({
      next: (response: any) => {
        const updatedSystem = { ...currentSystem, origen: this.destino };
        // this.userService.system = updatedSystem;
        // Actualizar el sistema localmente
        // const updatedSystem = { ...currentSystem, origen: destination};
        // this.userService.system = updatedSystem;
        this.userService.reloadData(); // Asegura que el sidebar y otros componentes se actualicen

      },
      error: (error: any) => {
        console.error('❌ Error al actualizar sistema:', error);
        this.loadSendLocation = false;
      },
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  startTravel(): void {
    this.showRelocation = true;
  }

  onTravelComplete(): void {
    this.showRelocation = false;
    //this.loadSendLocation = false;
    // Después del viaje, asegurar que el origen está actualizado
    setTimeout(() => {
      this.userService.reloadData();
    }, 500);
  }

  onTravelClose(): void {
    this.showRelocation = false;
  }

  saveDestino(destino: string) {
    this.destino = destino;
    // this.startTravel();
  }

  loadDataByTab(): void {
    switch (this.activeTab) {
      case 'search':
        this.loadJobListings();
        break;
      case 'documents':
        this.loadMyApplications();
        break;
      case 'unemployment':
        this.loadInterviews();
        break;
    }
  }

  isValidTab(tab: string): boolean {
    return this.tabs.some((t) => t.id === tab);
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    this.router.navigate(['/employment-office', tabId]);
  }

  getActiveTabLabel(): string {
    const tab = this.tabs.find((t) => t.id === this.activeTab);
    return tab ? tab.label : '';
  }

  loadJobListings(): void {
    this.isLoading = true;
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
          description:
            'Buscamos desarrollador con experiencia en Angular y Spring Boot',
          requirements: ['Angular', 'Java', 'Spring Boot', 'TypeScript'],
          postedAt: new Date(),
          deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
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
          deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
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
          deadline: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
        },
      ];
      this.isLoading = false;
    }, 500);
  }

  loadMyApplications(): void {
    this.myApplications = [
      {
        id: 1,
        jobTitle: 'Desarrollador Full Stack',
        company: 'Tech Solutions S.L.',
        appliedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        status: 'PENDING',
        statusText: 'jobOffice.status.pending',
      },
      {
        id: 2,
        jobTitle: 'Analista de Datos',
        company: 'Data Insights',
        appliedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        status: 'REVIEWING',
        statusText: 'jobOffice.status.reviewing',
      },
    ];
  }

  loadInterviews(): void {
    this.interviews = [
      {
        id: 1,
        jobTitle: 'Desarrollador Full Stack',
        company: 'Tech Solutions S.L.',
        interviewDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
        interviewTime: '10:00',
        modality: 'VIDEO_CALL',
        notes: 'Entrevista técnica con el equipo',
      },
    ];
  }

  searchJobs(): void {
    this.loadJobListings();
  }

  applyToJob(job: any): void {
  }

  viewJobDetails(job: any): void {
  }

  cancelApplication(application: any): void {
  }

  confirmInterview(interview: any): void {
  }

  rescheduleInterview(interview: any): void {
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }

  formatSalary(salary: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(salary);
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      PENDING: 'theme-status-warning',
      REVIEWING: 'theme-status-info',
      ACCEPTED: 'theme-status-good',
      REJECTED: 'theme-status-bad',
      INTERVIEW_SCHEDULED: 'theme-status-info',
    };
    return classes[status] || 'theme-status-info';
  }

  getContractTypeText(type: string): string {
    const types: Record<string, string> = {
      PERMANENT: 'Indefinido',
      TEMPORARY: 'Temporal',
      PART_TIME: 'Jornada parcial',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Freelance',
    };
    return types[type] || type;
  }

  getWorkModalityText(modality: string): string {
    const modalities: Record<string, string> = {
      ONSITE: 'Presencial',
      REMOTE: 'Remoto',
      HYBRID: 'Híbrido',
    };
    return modalities[modality] || modality;
  }

  loadSendLocationEvent(event: any) {
    setTimeout(() => {
      this.loadSendLocation = false;
    }, 3000);
  }
}
