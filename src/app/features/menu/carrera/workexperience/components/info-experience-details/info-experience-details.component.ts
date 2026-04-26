import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { TranslatePipe } from '../../../../../../core/pipes';

export interface JobVacancy {
  id?: number;
  positionId?: number;
  positionTitle?: string;
  companyName?: string;
  companyLogo?: string;
  minSalary?: number;
  maxSalary?: number;
  active?: boolean;
  openingDate?: string;
  closingDate?: string | null;
  availableSlots?: number;
  contractType: string;
  workModality: string;
  visaSponsorship?: boolean;
  weeklyHours: number;
  startTime: string;
  endTime: string;
  description?: string;
  workingDays?: string[];
  benefits?: string[];
  requirements?: any[] | null;
  totalApplicants?: number | null;
  matchScore?: number | null;
}

export interface ActiveJob {
  id: number;
  characterId?: number;
  vacancyId?: number | null;
  vacancy?: JobVacancy;
  positionTitle: string;
  companyName: string;
  companyLogo: string;
  startDate: string;
  endDate?: string | null;
  active: boolean;
  status?: string;
  performance: number | null;
  satisfaction: number | null;
  stressLevel: number | null;
  promotionsReceived: number;
  bonusesReceived: number;
  lastPromotionDate: string | null;
  currentSalary: number;
  events?: any[];
  missions?: any[];
  relationships?: any[];
  activeMissions?: any[] | null;
}

@Component({
  selector: 'app-info-experience-details',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  templateUrl: './info-experience-details.component.html'
})
export class InfoExperienceDetailsComponent {
  @Input() job!: ActiveJob;

  salaryMonth(job: ActiveJob): number {
    return Math.round((job.currentSalary || 0) / 12);
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  }

  getPerformanceColorHex(performance: number | null): string {
    const value = performance || 0;
    if (value >= 80) return '#22c55e';
    if (value >= 50) return '#eab308';
    return '#ef4444';
  }

  getStressColorHex(stress: number | null): string {
    const value = stress || 0;
    if (value <= 30) return '#22c55e';
    if (value <= 60) return '#eab308';
    return '#ef4444';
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

  // Método para obtener los días laborables como string
  getWorkingDaysString(workingDays: string[] | undefined): string {
    if (!workingDays || workingDays.length === 0) return '-';
    return workingDays.map(day => this.getDayName(day)).join(', ');
  }

  // Método para obtener la descripción o mensaje por defecto
  getDescription(description: string | undefined): string {
    return description || 'No hay descripción disponible';
  }

  // Método para obtener los beneficios
  getBenefits(benefits: string[] | undefined): string[] {
    return benefits || [];
  }

  // Verificar si tiene beneficios
  hasBenefits(benefits: string[] | undefined): boolean {
  return benefits !== undefined && benefits.length > 0;
}

  // Verificar si tiene descripción
  hasDescription(description: string | undefined): boolean {
    return !!description;
  }
}
