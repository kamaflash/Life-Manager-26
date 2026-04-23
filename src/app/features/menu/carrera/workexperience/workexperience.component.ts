import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../core/pipes';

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
  type: 'promotion' | 'bonus' | 'meeting' | 'training' | 'other';
  status: 'pending' | 'completed' | 'cancelled';
}

export interface JobMission {
  id: number;
  title: string;
  description: string;
  startDate: string;
  endDate: string | null;
  status: 'active' | 'completed' | 'failed';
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

@Component({
  selector: 'app-workexperience',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, TranslatePipe],
  templateUrl: './workexperience.component.html',
  styleUrls: ['./workexperience.component.scss'],
})
export class WorkexperienceComponent implements OnInit {
  private destroy$ = new Subject<void>();

  @Input() character!: any;

  activeJobs: ActiveJob[] = [];
  isLoading: boolean = false;

  // Estado del acordeón
  expandedJobId: number | null = null;

  // Tabs activos para cada trabajo
  activeTabs: Map<number, string> = new Map();

  // Configuración de tabs
  jobTabs = [
    { id: 'info', label: 'work.info', icon: 'info', disabled: false },
    { id: 'events', label: 'work.events', icon: 'event', disabled: false },
    { id: 'missions', label: 'work.missions', icon: 'assignment', disabled: false }
  ];

  constructor() {}

  ngOnInit(): void {
    // Simular carga de datos - Reemplazar con tu servicio real
    this.loadActiveJobs();
  }

  loadActiveJobs() {
    this.isLoading = true;

    // TODO: Reemplazar con llamada real a tu API
    // this.baseService.getItems(`${endpoint}/active`).subscribe(...)

    // Datos de ejemplo
    setTimeout(() => {
      this.activeJobs = this.getMockData();

      // Expandir el primer trabajo por defecto
      if (this.activeJobs.length > 0) {
        this.expandedJobId = this.activeJobs[0].id;
        this.activeTabs.set(this.activeJobs[0].id, 'info');
      }

      this.isLoading = false;
    }, 500);
  }

  // Método temporal con datos de ejemplo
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
          companyLogo: 'https://example.com/logos/mediajornada.png',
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
          matchScore: null
        },
        positionTitle: 'Ayudante de Reparto',
        companyName: 'Media Jornada Empleo',
        companyLogo: 'https://example.com/logos/mediajornada.png',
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
          { id: 1, title: 'Revisión de desempeño', description: 'Revisión trimestral', date: '2026-05-15', type: 'meeting', status: 'pending' },
          { id: 2, title: 'Bono por rendimiento', description: 'Logro de objetivos', date: '2026-04-30', type: 'bonus', status: 'completed' }
        ],
        missions: [
          { id: 1, title: 'Completar 50 entregas', description: 'Realizar 50 entregas exitosas', startDate: '2026-04-14', endDate: '2026-05-14', status: 'active', reward: 500, experience: 100 },
          { id: 2, title: 'Mejorar puntuación', description: 'Alcanzar 4.5 estrellas', startDate: '2026-04-14', endDate: null, status: 'active', reward: 300, experience: 50 }
        ],
        relationships: []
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
          companyLogo: 'https://example.com/logos/hosteleria.png',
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
          benefits: ['Propinas', 'Comida incluida'],
          requirements: null,
          totalApplicants: null,
          matchScore: null
        },
        positionTitle: 'Camarero',
        companyName: 'Hostelería Centro',
        companyLogo: 'https://example.com/logos/hosteleria.png',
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
          { id: 3, title: 'Curso de atención al cliente', description: 'Formación obligatoria', date: '2026-06-01', type: 'training', status: 'pending' }
        ],
        missions: [
          { id: 3, title: 'Mejorar atención', description: 'Obtener reseñas positivas', startDate: '2026-03-01', endDate: '2026-06-01', status: 'active', reward: 400, experience: 80 }
        ],
        relationships: []
      }
    ];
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
    return this.activeTabs.get(jobId) || 'info';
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
      FULL_TIME: 'Jornada completa',
      PART_TIME: 'Media jornada',
      CONTRACT: 'Por contrato',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Autónomo',
    };
    return labels[type] || type.replace('_', ' ').toLowerCase();
  }

  formatWorkModality(modality: string): string {
    const labels: Record<string, string> = {
      REMOTE: 'Remoto',
      HYBRID: 'Híbrido',
      ONSITE: 'Presencial',
    };
    return labels[modality] || modality;
  }

  getDayName(day: string): string {
    const labels: Record<string, string> = {
      MONDAY: 'Lunes',
      TUESDAY: 'Martes',
      WEDNESDAY: 'Miércoles',
      THURSDAY: 'Jueves',
      FRIDAY: 'Viernes',
      SATURDAY: 'Sábado',
      SUNDAY: 'Domingo',
    };
    return labels[day] || day;
  }

  getEventTypeIcon(type: string): string {
  const icons: Record<string, string> = {
    'BONUS': 'card_giftcard',
    'CONFLICT': 'warning',
    'PROMOTION': 'trending_up',
    'PROJECT_SUCCESS': 'celebration',
    'default': 'event'
  };
  return icons[type] || icons['default'];
}

  getEventTypeColor(type: string): string {
  const colors: Record<string, string> = {
    'BONUS': 'var(--status-good)',
    'CONFLICT': 'var(--status-bad)',
    'PROMOTION': 'var(--status-info)',
    'PROJECT_SUCCESS': 'var(--status-excellent)',
    'default': 'var(--muted)'
  };
  return colors[type] || colors['default'];
}

  getMissionStatusColor(status: string): string {
  const colors: Record<string, string> = {
    'completed': 'var(--status-good)',
    'active': 'var(--status-info)',
    'pending': 'var(--status-warning)',
    'failed': 'var(--status-bad)',
    'default': 'var(--muted)'
  };
  return colors[status] || colors['default'];
}

  getPerformanceColor(performance: number): string {
  if (!performance) return 'var(--text)';
  if (performance >= 80) return 'var(--status-good)';
  if (performance >= 50) return 'var(--status-warning)';
  return 'var(--status-bad)';
}

  getStressLevelColor(stressLevel: number | null): string {
    if (!stressLevel) return 'bg-gray-200';
    if (stressLevel >= 70) return 'bg-red-500';
    if (stressLevel >= 40) return 'bg-yellow-500';
    return 'bg-green-500';
  }

  salaryMonth(job: ActiveJob): number {
    if (!job) return 0;
    return job.currentSalary / 12;
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Añade estos métodos a tu componente



getStressColor(stress: number): string {
  if (!stress) return 'var(--text)';
  if (stress <= 30) return 'var(--status-good)';
  if (stress <= 60) return 'var(--status-warning)';
  return 'var(--status-bad)';
}






}
