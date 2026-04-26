import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { Subject, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
import { environment } from '../../../../../enviroments/environment';

const endpoint = environment.baseUrlSpring + 'character-jobs';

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

export interface CharacterJob {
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
  relationships: any[];
  activeMissions: any[] | null;
}

@Component({
  selector: 'app-work-page',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './work-page.component.html',
  styleUrl: './work-page.component.scss',
})
export class WorkPageComponent implements OnInit {
  private destroy$ = new Subject<void>();

  @Input() character!: Character;

  allJobs: CharacterJob[] = [];
  isLoading: boolean = false;

  // Estado del acordeón: guarda qué trabajos están expandidos
  expandedJobId: number | null = null;

  // Tabs activos para cada trabajo
  activeTabs: Map<number, string> = new Map();

  // Configuración de tabs
  jobTabs = [
    { id: 'metrics', label: 'work.metrics', icon: 'analytics', disabled: false },
    { id: 'company', label: 'work.company', icon: 'business', disabled: false },
    { id: 'history', label: 'work.history', icon: 'history', disabled: false }
  ];

  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private translateService: I18nService,
  ) {}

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

        this.allJobs = jobs;

        // Expandir el primer trabajo (índice 0) por defecto
        if (this.allJobs.length > 0) {
          this.expandedJobId = this.allJobs[0].id;
          this.activeTabs.set(this.allJobs[0].id, 'metrics');
        }

        this.isLoading = false;
      },
      (error) => {
        console.error('Error al obtener trabajos:', error);
        this.isLoading = false;
        this.allJobs = [];
      },
    );
  }

  // Métodos para acordeones
  toggleJobDetails(jobId: number) {
    if (this.expandedJobId === jobId) {
      this.expandedJobId = null;
    } else {
      this.expandedJobId = jobId;
    }
  }

  isJobExpanded(jobId: number): boolean {
    return this.expandedJobId === jobId;
  }

  getActiveTab(jobId: number): string {
    return this.activeTabs.get(jobId) || 'metrics';
  }

  setActiveTab(jobId: number, tabId: string) {
    this.activeTabs.set(jobId, tabId);
  }

  // Formateadores
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
      useGrouping: true,
    }).format(amount);
  }

  formatDate(dateString: string): string {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatContractType(type: string): string {
    const labels: Record<string, string> = {
      FULL_TIME: this.translateService.translate('work.fullTime'),
      PART_TIME: this.translateService.translate('work.partTime'),
      CONTRACT: this.translateService.translate('work.contract'),
      INTERNSHIP: this.translateService.translate('work.internship'),
      FREELANCE: this.translateService.translate('work.freelance'),
    };
    return labels[type] || type.replace('_', ' ').toLowerCase();
  }

  formatWorkModality(modality: string): string {
    const labels: Record<string, string> = {
      REMOTE: this.translateService.translate('work.remote'),
      HYBRID: this.translateService.translate('work.hybrid'),
      ONSITE: this.translateService.translate('work.onsite'),
    };
    return labels[modality] || modality;
  }

  getDayName(day: string): string {
    const labels: Record<string, string> = {
      MONDAY: this.translateService.translate('work.monday'),
      TUESDAY: this.translateService.translate('work.tuesday'),
      WEDNESDAY: this.translateService.translate('work.wednesday'),
      THURSDAY: this.translateService.translate('work.thursday'),
      FRIDAY: this.translateService.translate('work.friday'),
      SATURDAY: this.translateService.translate('work.saturday'),
      SUNDAY: this.translateService.translate('work.sunday'),
    };
    return labels[day] || day;
  }

  getPerformanceColor(performance: number | null): string {
    if (!performance) return 'theme-muted';
    if (performance >= 80) return 'text-green-600';
    if (performance >= 50) return 'text-yellow-600';
    return 'text-red-600';
  }

  getSatisfactionIcon(satisfaction: number | null): string {
    if (!satisfaction) return 'sentiment_neutral';
    if (satisfaction >= 80) return 'sentiment_very_satisfied';
    if (satisfaction >= 50) return 'sentiment_satisfied';
    return 'sentiment_dissatisfied';
  }

  getStressLevelColor(stressLevel: number | null): string {
    if (!stressLevel) return 'bg-gray-200';
    if (stressLevel >= 70) return 'bg-red-500';
    if (stressLevel >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  }

  salaryMonth(job: CharacterJob): number {
    if (!job) return 0;
    return job.currentSalary / 12;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

    get jobsTitle(): string {
    const hasActiveJobs = this.allJobs.some(job => job.active === true);
    return hasActiveJobs ? 'work.activeJobs' : 'work.workHistory';
  }


}
