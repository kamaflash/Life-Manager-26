import { CommonModule } from '@angular/common';
import { Component, Input, OnInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../core/pipes';
import { environment } from '../../../../../enviroments/environment';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { I18nService } from '../../../../core/services/i18n.service';
import { CharacterJob } from '../../../profile/eyelashes/work-page/work-page.component';
import { InfoExperienceDetailsComponent } from "./components/info-experience-details/info-experience-details.component";
import { EventsExperienceDetailsComponent } from "./components/events-experience-details/events-experience-details.component";
import { MissionsExperienceDetailsComponent } from "./components/missions-experience-details/missions-experience-details.component";
import { PayrollsExperienceDetailsComponent } from "./components/payrolls-experience-details/payrolls-experience-details.component";
import { TaxDashboard, TaxFiling, TaxFilingPeriod, TaxWithholdingHistory } from '../../../../core/interfaces';
import { IrpfExperienceDetailsComponent } from "./components/irpf-experience-details/irpf-experience-details.component";
import { SolicitudesExperienceComponent } from "../contracts-solicited/components/solicitudes-experience/solicitudes-experience.component";
import { ContractExperienceComponent } from "../contracts-solicited/components/contract-experience/contract-experience.component";
const endpoint = environment.baseUrlSpring + 'character-jobs';

// ==================== INTERFACES ====================

export interface JobVacancy {
  id: number;
  positionId: number;
  positionTitle: string;
  companyName: string;
  companyLogo: string;
  minSalary: number;
  maxSalary: number;
  active: boolean;
  openingDate: string;
  closingDate: string | null;
  availableSlots: number;
  contractType: string;
  workModality: string;
  visaSponsorship: boolean;
  weeklyHours: number;
  startTime: string;
  endTime: string;
  description: string;
  workingDays: string[];
  benefits: string[];
  requirements: any[] | null;
  totalApplicants: number | null;
  matchScore: number | null;
}

export interface JobEvent {
  id: number;
  title: string;
  description: string;
  date: string;
  type: 'BONUS' | 'CONFLICT' | 'PROMOTION' | 'PROJECT_SUCCESS' | 'MEETING' | 'TRAINING' | 'OTHER';
  status: 'PENDING' | 'COMPLETED' | 'CANCELLED';
}

export interface JobMission {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string | null;
  status: 'ACTIVE' | 'COMPLETED' | 'PENDING' | 'FAILED';
  reward: number;
  experience: number;
}

export interface ActiveJob {
  id: number;
  characterId: number;
  vacancyId: number | null;
  vacancy: JobVacancy;
  positionTitle: string;
  companyName: string;
  companyLogo: string;
  startDate: string;
  endDate: string | null;
  active: boolean;
  status?: string;
  performance: number | null;
  satisfaction: number | null;
  stressLevel: number | null;
  promotionsReceived: number;
  bonusesReceived: number;
  lastPromotionDate: string | null;
  currentSalary: number;
  events: JobEvent[];
  missions: JobMission[];
  relationships: any[];
}

interface CareerMilestone {
  date: string;
  title: string;
  company: string;
  type: 'job' | 'promotion' | 'education' | 'achievement';
  detail?: string;
}

interface KanbanApplication {
  id: number;
  companyName: string;
  companyLogo: string;
  positionTitle: string;
  appliedDate: string;
  matchScore: number;
  status: string;
  nextAction?: string;
}

interface SkillTag {
  name: string;
  level: number;
}

interface OfferDetail {
  icon: string;
  value: string;
}

interface RecommendedOffer {
  id: number;
  positionTitle: string;
  companyName: string;
  companyLogo: string;
  minSalary: number;
  maxSalary: number;
  contractType: string;
  workModality: string;
  weeklyHours: number;
  workingDays: string[];
  matchScore: number;
  description: string;
  benefits: string[];
}

// ==================== COMPONENT ====================

@Component({
  selector: 'app-workexperience',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe, InfoExperienceDetailsComponent, EventsExperienceDetailsComponent, MissionsExperienceDetailsComponent, PayrollsExperienceDetailsComponent, IrpfExperienceDetailsComponent, SolicitudesExperienceComponent, ContractExperienceComponent],
  templateUrl: './workexperience.component.html',
  styleUrls: ['./workexperience.component.scss'],
})
export class WorkexperienceComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();

  @Input() character!: any;

  // ==================== DATA ====================
  activeJobs: CharacterJob[] = [];
  isLoading = true;

  // ==================== NAVIGATION ====================
  activeSection: string = 'overview';
  sidebarItems = [
    { id: 'overview', label: 'work.overview', icon: 'dashboard', badge: null as number | null },
    { id: 'jobs', label: 'work.myJobs', icon: 'work', badge: null as number | null },
    { id: 'applications', label: 'work.applications', icon: 'description', badge: 3 as number | null },
    { id: 'offers', label: 'work.offers', icon: 'rocket_launch', badge: 12 as number | null },
  ];

  // ==================== SEARCH ====================
  globalSearch = '';

  // ==================== JOB VIEW ====================
  jobViewMode: 'list' = 'list';
  selectedJob: ActiveJob | null = null;
  activeDetailTab = 'info';
  detailTabs = [
    { id: 'info', label: 'work.performance', icon: 'trending_up' },
    { id: 'events', label: 'work.events', icon: 'event' },
    { id: 'missions', label: 'work.missions', icon: 'flag' },
    { id: 'payrolls', label: 'work.payrolls', icon: 'receipt'}
  ];

  // ==================== APPLICATIONS ====================
  activeApplicationFilter = 'all';
  applicationFilters = [
    { value: 'all', label: 'work.all' },
    { value: 'pending', label: 'work.pending' },
    { value: 'interview', label: 'work.interview' },
    { value: 'accepted', label: 'work.accepted' },
  ];
  kanbanColumns = [
    { id: 'applied', label: 'work.applied' },
    { id: 'interview', label: 'work.interview' },
    { id: 'offer', label: 'work.offer' },
    { id: 'accepted', label: 'work.accepted' },
  ];
  applications: KanbanApplication[] = [];

  // ==================== OFFERS ====================
  offerSortBy = 'relevance';
  recommendedOffers: RecommendedOffer[] = [];

  // ==================== COMPUTED ====================
  pendingApplications = 3;
  careerProgress = 45;
  totalExperience = 24;
  totalPromotions = 2;
  totalYearlyIncome = 38000;

  careerMilestones: CareerMilestone[] = [];
  topSkills: SkillTag[] = [];
  performanceGauges: any[] = [];
constructor(
    private userService: UserService,
    private baseService: BaseService,
    private translateService: I18nService,
  ) {}


  // ==================== LIFECYCLE ====================
  ngOnInit(): void {
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: any) => {
        this.character = user?.persons || null;
        if (this.character?.id) {
          this.getCharacterJobs();
        }
      });
  }

  // ==================== DATA LOADING ====================
getCharacterJobs() {
    this.isLoading = true;
    const url = `${endpoint}/character/${this.character.id}`;
    this.baseService.getItems(url).subscribe(
      (response: any) => {
        console.log('Trabajos obtenidos:', response);

        let jobs: CharacterJob[] = [];
        if (Array.isArray(response)) {
          jobs = response;
        } else if (response.jobs && Array.isArray(response.jobs)) {
          jobs = response.jobs;
        } else if (response.content && Array.isArray(response.content)) {
          jobs = response.content;
        } else {
          jobs = [];
        }

        // Ordenar por fecha de inicio (más reciente primero)
        jobs.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

this.activeJobs = jobs;
    this.filteredJobs = [...this.activeJobs]; // ← Inicializar filtrados
    this.applications = this.getMockApplications();
    this.recommendedOffers = this.getMockOffers();
    this.buildCareerData();
    this.isLoading = false;
      },
      (error) => {
        console.error('Error al obtener trabajos:', error);
        this.isLoading = false;
        this.activeJobs = [];
      },
    );
  }
  private getMockData(): ActiveJob[] {
    return [
      {
        id: 1,
        characterId: 1,
        vacancyId: 1,
        vacancy: {
          id: 1,
          positionId: 1,
          positionTitle: 'Ayudante de Reparto',
          companyName: 'Media Jornada Empleo',
          companyLogo: '',
          minSalary: 18000,
          maxSalary: 22000,
          active: true,
          openingDate: '2026-04-14',
          closingDate: null,
          availableSlots: 6,
          contractType: 'PART_TIME',
          workModality: 'ONSITE',
          visaSponsorship: false,
          weeklyHours: 20,
          startTime: '20:00:00',
          endTime: '00:00:00',
          description: 'Fregaplatos para restaurante. No se requiere experiencia. Turno de noche. Comida incluida.',
          workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
          benefits: ['Comida incluida', 'Uniforme', 'Flexibilidad horaria'],
          requirements: null,
          totalApplicants: null,
          matchScore: null,
        },
        positionTitle: 'Ayudante de Reparto',
        companyName: 'Media Jornada Empleo',
        companyLogo: '',
        startDate: '2026-04-14',
        endDate: null,
        active: true,
        performance: 85,
        satisfaction: 90,
        stressLevel: 30,
        promotionsReceived: 1,
        bonusesReceived: 2,
        lastPromotionDate: '2026-05-01',
        currentSalary: 18000,
        events: [
          {
            id: 1,
            title: 'Revisión de desempeño',
            description: 'Revisión trimestral de objetivos',
            date: '2026-06-15',
            type: 'MEETING',
            status: 'PENDING',
          },
          {
            id: 2,
            title: 'Bono por rendimiento',
            description: 'Logro de objetivos mensuales',
            date: '2026-04-30',
            type: 'BONUS',
            status: 'COMPLETED',
          },
        ],
        missions: [
          {
            id: 1,
            title: 'Completar 50 entregas',
            description: 'Realizar 50 entregas exitosas en un mes',
            startDate: '2026-04-14',
            endDate: '2026-05-14',
            status: 'ACTIVE',
            reward: 500,
            experience: 100,
          },
          {
            id: 2,
            title: 'Mejorar puntuación',
            description: 'Alcanzar 4.5 estrellas de valoración media',
            startDate: '2026-04-14',
            endDate: null,
            status: 'ACTIVE',
            reward: 300,
            experience: 50,
          },
        ],
        relationships: [],
      },
      {
        id: 2,
        characterId: 1,
        vacancyId: 2,
        vacancy: {
          id: 2,
          positionId: 2,
          positionTitle: 'Camarero',
          companyName: 'Hostelería Centro',
          companyLogo: '',
          minSalary: 20000,
          maxSalary: 25000,
          active: true,
          openingDate: '2026-03-01',
          closingDate: null,
          availableSlots: 3,
          contractType: 'PART_TIME',
          workModality: 'ONSITE',
          visaSponsorship: false,
          weeklyHours: 25,
          startTime: '18:00:00',
          endTime: '23:00:00',
          description: 'Camarero para restaurante de lujo. Experiencia valorada.',
          workingDays: ['TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'],
          benefits: ['Propinas', 'Comida incluida', 'Seguro médico'],
          requirements: null,
          totalApplicants: null,
          matchScore: null,
        },
        positionTitle: 'Camarero',
        companyName: 'Hostelería Centro',
        companyLogo: '',
        startDate: '2026-03-01',
        endDate: null,
        active: true,
        performance: 75,
        satisfaction: 80,
        stressLevel: 45,
        promotionsReceived: 0,
        bonusesReceived: 1,
        lastPromotionDate: null,
        currentSalary: 20000,
        events: [
          {
            id: 3,
            title: 'Curso de atención al cliente',
            description: 'Formación obligatoria para mejora de servicio',
            date: '2026-06-01',
            type: 'TRAINING',
            status: 'PENDING',
          },
        ],
        missions: [
          {
            id: 3,
            title: 'Mejorar atención',
            description: 'Obtener 10 reseñas positivas de clientes',
            startDate: '2026-03-01',
            endDate: '2026-06-01',
            status: 'ACTIVE',
            reward: 400,
            experience: 80,
          },
        ],
        relationships: [],
      },
    ];
  }

  private getMockApplications(): KanbanApplication[] {
    return [
      {
        id: 1,
        companyName: 'Tech Solutions',
        companyLogo: '',
        positionTitle: 'Desarrollador Junior',
        appliedDate: '2026-04-20',
        matchScore: 85,
        status: 'applied',
        nextAction: 'Seguimiento',
      },
      {
        id: 2,
        companyName: 'DataCorp',
        companyLogo: '',
        positionTitle: 'Analista de Datos',
        appliedDate: '2026-04-18',
        matchScore: 72,
        status: 'interview',
        nextAction: 'Preparar entrevista',
      },
      {
        id: 3,
        companyName: 'StartupXYZ',
        companyLogo: '',
        positionTitle: 'Full Stack Developer',
        appliedDate: '2026-04-15',
        matchScore: 90,
        status: 'offer',
        nextAction: 'Revisar oferta',
      },
    ];
  }

  private getMockOffers(): RecommendedOffer[] {
    return [
      {
        id: 1,
        positionTitle: 'Desarrollador Full Stack',
        companyName: 'TechCorp Solutions',
        companyLogo: '',
        minSalary: 28000,
        maxSalary: 35000,
        contractType: 'FULL_TIME',
        workModality: 'HYBRID',
        weeklyHours: 40,
        workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
        matchScore: 92,
        description: 'Desarrollo de aplicaciones web con React y Spring Boot.',
        benefits: ['Seguro médico', 'Gimnasio', 'Horario flexible'],
      },
      {
        id: 2,
        positionTitle: 'Data Scientist',
        companyName: 'DataMind Analytics',
        companyLogo: '',
        minSalary: 40000,
        maxSalary: 55000,
        contractType: 'FULL_TIME',
        workModality: 'REMOTE',
        weeklyHours: 40,
        workingDays: ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY'],
        matchScore: 78,
        description: 'Análisis de datos y modelos predictivos con Python.',
        benefits: ['100% Remoto', 'Stock options', 'Formación pagada'],
      },
      {
        id: 3,
        positionTitle: 'Diseñador Gráfico',
        companyName: 'Creativos Asociados',
        companyLogo: '',
        minSalary: 26000,
        maxSalary: 34000,
        contractType: 'PART_TIME',
        workModality: 'HYBRID',
        weeklyHours: 30,
        workingDays: ['MONDAY', 'WEDNESDAY', 'FRIDAY'],
        matchScore: 65,
        description: 'Diseño de materiales visuales y branding digital.',
        benefits: ['Horario reducido', 'Equipo Mac', 'Eventos de equipo'],
      },
    ];
  }

  private buildCareerData(): void {
    // Calcular totales
    this.totalPromotions = this.activeJobs.reduce((sum, j) => sum + (j.promotionsReceived || 0), 0);
    this.totalYearlyIncome = this.activeJobs
      .filter((j) => j.active)
      .reduce((sum, j) => sum + (j.currentSalary || 0), 0);
    this.careerProgress = Math.min(
      100,
      Math.round(
        (this.totalPromotions * 10 + this.activeJobs.length * 15 + this.totalExperience * 1.5)
      )
    );
    this.pendingApplications = this.applications.filter(
      (a) => a.status === 'applied' || a.status === 'interview'
    ).length;

    // Construir milestones
    this.careerMilestones = this.activeJobs.map((job) => ({
      date: job.startDate,
      title: job.positionTitle,
      company: job.companyName,
      type: 'job' as const,
    }));
    if (this.activeJobs.some((j) => j.lastPromotionDate)) {
      const promoted = this.activeJobs.find((j) => j.lastPromotionDate);
      if (promoted) {
        this.careerMilestones.push({
          date: promoted.lastPromotionDate!,
          title: 'Promoción en ' + promoted.positionTitle,
          company: promoted.companyName,
          type: 'promotion' as const,
        });
      }
    }
    this.careerMilestones.sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );

    // Skills
    this.topSkills = [
      { name: 'Atención al cliente', level: 85 },
      { name: 'Trabajo en equipo', level: 80 },
      { name: 'Gestión de tiempo', level: 75 },
      { name: 'Resolución de problemas', level: 70 },
      { name: 'Comunicación', level: 65 },
    ];

    // Performance gauges
    if (this.activeJobs.length > 0) {
      const job = this.activeJobs[0];
      this.performanceGauges = [
        {
          value: job.performance || 0,
          label: 'work.performance',
          color: 'var(--status-info)',
        },
        {
          value: job.satisfaction || 0,
          label: 'work.satisfaction',
          color: 'var(--status-good)',
        },
        {
          value: 100 - (job.stressLevel || 0),
          label: 'work.wellbeing',
          color: 'var(--status-excellent)',
        },
      ];
    }
  }

  // ==================== NAVIGATION ====================
  setActiveSection(section: string): void {
    this.activeSection = section;
    this.selectedJob = null;
  }

  // ==================== SEARCH ====================
  onGlobalSearch(): void {
    // Implementar búsqueda global
    console.log('Buscando:', this.globalSearch);
  }

  // ==================== JOB ACTIONS ====================
  openJobDetail(job: ActiveJob): void {
    this.selectedJob = job;
    this.activeSection = 'job-detail';
    this.activeDetailTab = 'performance';
    this.buildPerformanceGauges(job);
  }

  private buildPerformanceGauges(job: ActiveJob): void {
    this.performanceGauges = [
      {
        value: job.performance || 0,
        label: 'work.performance',
        color: 'var(--status-info)',
      },
      {
        value: job.satisfaction || 0,
        label: 'work.satisfaction',
        color: 'var(--status-good)',
      },
      {
        value: 100 - (job.stressLevel || 0),
        label: 'work.wellbeing',
        color: 'var(--status-excellent)',
      },
    ];
  }

  // ==================== APPLICATIONS ====================
  getApplicationsByStatus(status: string): KanbanApplication[] {
    return this.applications.filter((a) => a.status === status);
  }

  getApplicationCount(status: string): number {
    return this.getApplicationsByStatus(status).length;
  }

  openApplicationDetail(app: KanbanApplication): void {
    console.log('Ver solicitud:', app.id);
  }

  // ==================== OFFERS ====================
  getOfferDetails(offer: RecommendedOffer): OfferDetail[] {
    return [
      { icon: 'schedule', value: offer.weeklyHours + 'h/sem' },
      { icon: 'business', value: this.formatContractType(offer.contractType) },
      { icon: 'place', value: this.formatWorkModality(offer.workModality) },
    ];
  }

  saveOffer(offer: RecommendedOffer): void {
    console.log('Guardar oferta:', offer.id);
  }

  applyToOffer(offer: RecommendedOffer): void {
    console.log('Aplicar a oferta:', offer.id);
  }

  // ==================== MOCK ACTIONS ====================
  openJobSearch(): void {
    this.setActiveSection('offers');
  }

  openApplications(): void {
    this.setActiveSection('applications');
  }

  openCareerAdvice(): void {
    console.log('Abrir consejos de carrera');
  }

  // ==================== HELPERS ====================
  getCurrentRole(): string {
    if (this.activeJobs.length > 0) {
      return this.activeJobs[0].positionTitle;
    }
    return '';
  }

  getMissionProgress(mission: JobMission): number {
    if (mission.status === 'COMPLETED') return 100;
    if (mission.status === 'FAILED') return 0;
    // Calcular basado en fechas
    if (mission.startDate && mission.endDate) {
      const start = new Date(mission.startDate).getTime();
      const end = new Date(mission.endDate).getTime();
      const now = Date.now();
      if (now >= end) return 100;
      return Math.round(((now - start) / (end - start)) * 100);
    }
    return 50; // Default para misiones sin fecha fin
  }

  // ==================== FORMATTERS ====================
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      useGrouping: true,
    }).format(amount);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  }

  formatTimelineDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
    });
  }

  formatContractType(type: string): string {
    const labels: Record<string, string> = {
      FULL_TIME: 'Jornada completa',
      PART_TIME: 'Media jornada',
      CONTRACT: 'Por contrato',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Autónomo',
    };
    return labels[type] || type?.replace('_', ' ')?.toLowerCase() || '-';
  }

  formatWorkModality(modality: string): string {
    const labels: Record<string, string> = {
      REMOTE: 'Remoto',
      HYBRID: 'Híbrido',
      ONSITE: 'Presencial',
    };
    return labels[modality] || modality || '-';
  }

  getDayName(day: string): string {
    const labels: Record<string, string> = {
      MONDAY: 'Lun',
      TUESDAY: 'Mar',
      WEDNESDAY: 'Mié',
      THURSDAY: 'Jue',
      FRIDAY: 'Vie',
      SATURDAY: 'Sáb',
      SUNDAY: 'Dom',
    };
    return labels[day] || day;
  }

  getEventTypeIcon(type: string): string {
    const icons: Record<string, string> = {
      BONUS: 'card_giftcard',
      CONFLICT: 'warning',
      PROMOTION: 'trending_up',
      PROJECT_SUCCESS: 'celebration',
      MEETING: 'groups',
      TRAINING: 'school',
    };
    return icons[type] || 'event';
  }

  getEventColor(type: string): string {
    const colors: Record<string, string> = {
      BONUS: 'var(--status-good)',
      CONFLICT: 'var(--status-bad)',
      PROMOTION: 'var(--status-info)',
      PROJECT_SUCCESS: 'var(--status-excellent)',
      MEETING: 'var(--muted)',
      TRAINING: 'var(--status-warning)',
    };
    return colors[type] || 'var(--muted)';
  }

  getMissionStatusColor(status: string): string {
    const colors: Record<string, string> = {
      COMPLETED: 'var(--status-good)',
      ACTIVE: 'var(--status-info)',
      PENDING: 'var(--status-warning)',
      FAILED: 'var(--status-bad)',
    };
    return colors[status] || 'var(--muted)';
  }

  getPerformanceColor(performance: number): string {
    if (!performance) return 'var(--text)';
    if (performance >= 80) return 'var(--status-good)';
    if (performance >= 50) return 'var(--status-warning)';
    return 'var(--status-bad)';
  }

  getPerformanceColorHex(performance: number): string {
    if (!performance) return 'var(--text)';
    if (performance >= 80) return '#22c55e';
    if (performance >= 50) return '#eab308';
    return '#ef4444';
  }

  getStressColor(stress: number): string {
    if (!stress) return 'var(--text)';
    if (stress <= 30) return 'var(--status-good)';
    if (stress <= 60) return 'var(--status-warning)';
    return 'var(--status-bad)';
  }

  salaryMonth(job: CharacterJob): number {
    if (!job?.currentSalary) return 0;
    return Math.round(job.currentSalary / 12);
  }

  // ==================== LIFECYCLE ====================
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ==================== TABS ====================
activeWorkTab: string = 'myJobs';
workTabs = [
  { id: 'myJobs', label: 'work.myJobs', icon: 'work', disabled: false, badge: null as number | null },
  { id: 'applications', label: 'work.applications', icon: 'description', disabled: false, badge: 3 as number | null },
  { id: 'offers', label: 'work.offers', icon: 'rocket_launch', disabled: false, badge: 12 as number | null },
  { id: 'irpf', label: 'IRPF', icon: 'request_quote', disabled: false, badge: null }, // ← NUEVA PESTAÑA

];

// ==================== SEARCH & FILTER ====================
jobSearch = '';
offerSearch = '';
filteredJobs: CharacterJob[] = [];

// ==================== NAVIGATION ====================
setActiveWorkTab(tabId: string): void {
  this.activeWorkTab = tabId;
  if (tabId !== 'jobDetail') {
    this.selectedJob = null;
  }
}

selectJob(job: ActiveJob): void {
  this.selectedJob = job;
  this.activeDetailTab = 'info';
  this.activeWorkTab = 'jobDetail';
  // Habilitar la pestaña de detalle
  const detailTab = this.workTabs.find(t => t.id === 'jobDetail');
  if (detailTab) detailTab.disabled = false;
}

getActiveWorkTabLabel(): string {
  const tab = this.workTabs.find(t => t.id === this.activeWorkTab);
  return tab ? tab.label : '';
}

filterJobs(): void {
  if (!this.jobSearch.trim()) {
    this.filteredJobs = [...this.activeJobs];
    return;
  }
  const search = this.jobSearch.toLowerCase();
  this.filteredJobs = this.activeJobs.filter(job =>
    job.positionTitle.toLowerCase().includes(search) ||
    job.companyName.toLowerCase().includes(search)
  );
}

getCareerStartDate(): string {
  if (this.activeJobs.length === 0) return '-';
  const dates = this.activeJobs.map(j => new Date(j.startDate).getTime());
  const earliest = new Date(Math.min(...dates));
  return this.formatDate(earliest.toISOString());
}

getStressColorHex(stress: number): string {
  if (!stress || stress <= 30) return 'var(--status-good)';
  if (stress <= 60) return 'var(--status-warning)';
  return 'var(--status-bad)';
}
// Variables para el acordeón
expandedJobId: number | null = 1;
activeJobDetailTab = 'info'; // info, events, missions

// Métodos para el acordeón
toggleJobAccordion(jobId: number): void {
  if (this.expandedJobId === jobId) {
    this.expandedJobId = null;
  } else {
    this.expandedJobId = jobId;
    // Resetear la pestaña activa cuando se abre un nuevo trabajo
    this.activeJobDetailTab = 'info';
  }
}

isJobAccordionOpen(jobId: number): boolean {
  return this.expandedJobId === jobId;
}
// Variables para nóminas
payrolls: any[] = [];
filteredPayrolls: any[] = [];
isLoadingPayrolls = false;
payrollFilter = 'all'; // all, pending, paid
payrollSearch = '';
payrollSortBy = 'date'; // date, amount, company
selectedPayroll: any | null = null;
showPayrollDetail = false;

// Resúmenes de nóminas
get totalPayrolls(): number {
  return this.payrolls.length;
}

get totalPaidPayrolls(): number {
  return this.payrolls.filter(p => p.status === 'PAID').length;
}

get totalPendingPayrolls(): number {
  return this.payrolls.filter(p => p.status === 'PENDING').length;
}

get totalPayrollAmount(): number {
  return this.payrolls.reduce((sum, p) => sum + (p.netSalary || 0), 0);
}



filterPayrolls(): void {
  let filtered = [...this.payrolls];

  // Filtrar por estado
  if (this.payrollFilter !== 'all') {
    filtered = filtered.filter(p => p.status === this.payrollFilter.toUpperCase());
  }

  // Filtrar por búsqueda
  if (this.payrollSearch) {
    const search = this.payrollSearch.toLowerCase();
    filtered = filtered.filter(p =>
      p.companyName?.toLowerCase().includes(search) ||
      p.jobTitle?.toLowerCase().includes(search)
    );
  }

  // Ordenar
  switch (this.payrollSortBy) {
    case 'amount':
      filtered.sort((a, b) => (b.netSalary || 0) - (a.netSalary || 0));
      break;
    case 'company':
      filtered.sort((a, b) => (a.companyName || '').localeCompare(b.companyName || ''));
      break;
    default: // date
      filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  this.filteredPayrolls = filtered;
}

viewPayrollDetail(payroll: any): void {
  this.selectedPayroll = payroll;
  this.showPayrollDetail = true;
}

closePayrollDetail(): void {
  this.showPayrollDetail = false;
  this.selectedPayroll = null;
}

getPayrollStatusColor(status: string): string {
  switch (status) {
    case 'PAID': return '#4caf50';
    case 'PENDING': return '#ff9800';
    case 'CANCELLED': return '#f44336';
    default: return '#9e9e9e';
  }
}

getPayrollStatusText(status: string): string {
  switch (status) {
    case 'PAID': return 'Pagada';
    case 'PENDING': return 'Pendiente';
    case 'CANCELLED': return 'Cancelada';
    default: return status;
  }
}

formatPeriod(periodStart: string, periodEnd: string): string {
  const start = new Date(periodStart);
  const end = new Date(periodEnd);
  return `${start.toLocaleDateString('es-ES', { month: 'long', year: 'numeric' })}`;
}

// Añade a las propiedades del component

// ==================== IRPF ====================
irpfLoading = false;
irpfDashboard: TaxDashboard | null = null;
taxFilings: TaxFiling[] = [];
currentFiling: TaxFiling | null = null;
activePeriod: TaxFilingPeriod | null = null;
selectedYear: number = new Date().getFullYear() - 1; // Año anterior por defecto
withholdingHistory: TaxWithholdingHistory | null = null;
showFilingModal = false;
filingToSubmit: TaxFiling | null = null;
isSubmitting = false;

}
