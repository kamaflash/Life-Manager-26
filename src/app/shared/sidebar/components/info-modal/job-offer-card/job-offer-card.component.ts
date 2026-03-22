import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

// ------------------------------------------------------------
// INTERFACES ACTUALIZADAS (según el nuevo objeto)
// ------------------------------------------------------------

export interface ExperienceRequired {
  id: number;
  category: string;
  minYears: number;
  minLevel: number;
  minXp: number;
  requiredSkills: string[];
  optionalSkills: string[];
}

export interface Vacancy {
  id: number;
  salary: number;
  payNumber: number;
  active: boolean;
  openingDate?: string;       // ISO date
  closingDate?: string;       // ISO date
  availableSlots?: number;
  location?: string;
  contractType?: string;
  perks?: string;
  remoteFriendly?: boolean;
  visaSponsorship?: boolean;
  positionId: number | null;
  positionTitle?: string | null;

  // Horario y días de trabajo
  weeklyHours?: number;
  startTime?: string | null; // formato "HH:mm"
  endTime?: string | null;   // formato "HH:mm"
  workingDays?: Array<'MONDAY' | 'TUESDAY' | 'WEDNESDAY' | 'THURSDAY' | 'FRIDAY' | 'SATURDAY' | 'SUNDAY'>;
}

export interface JobOffer {
  id: number;
  title: string;
  description: string;
  category: string;
  requiredEducationLevel: string;
  minXp: number;
  active: boolean;
  contractType: string;          // NUEVO
  workModality: string;          // NUEVO
  salaryMin: number;            // NUEVO
  salaryMax: number;            // NUEVO
  location: string;            // NUEVO
  remoteFriendly: boolean;     // NUEVO
  visaSponsorship: boolean;    // NUEVO
  perks: string;              // NUEVO
  requiredSkills: string[];
  companyId: number;
  companyName: string | null;
  experienceRequired: ExperienceRequired | null;  // Ahora puede ser null
  vacancies: Vacancy[];
}

@Component({
  selector: 'app-job-offer-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './job-offer-card.component.html',
  styleUrls: ['./job-offer-card.component.scss']
})
export class JobOfferCardComponent {
  @Input() jobOffer?: JobOffer;
  @Input() isLoading: boolean = false;

  @Output() apply = new EventEmitter<number>();
  @Output() backDetails = new EventEmitter<void>();
  @Output() subscribe = new EventEmitter<any>();
  // ------------------------------------------------------------
  // MAPEOS PARA CATEGORÍAS, EDUCACIÓN, SKILLS (ya existentes)
  // ------------------------------------------------------------
  categoryLabels: Record<string, string> = {
    TECHNOLOGY: 'Tecnología',
    HEALTH: 'Salud',
    EDUCATION: 'Educación',
    FINANCE: 'Finanzas',
    RETAIL: 'Comercio',
    HOSPITALITY: 'Hostelería',
    MANUFACTURING: 'Manufactura',
    OTHER: 'Otros'
  };

  educationLevelLabels: Record<string, string> = {
    NONE: 'Sin estudios',
    HIGH_SCHOOL: 'Bachillerato',
    ASSOCIATE: 'Técnico / FP',
    BACHELOR: 'Grado',
    MASTER: 'Máster',
    DOCTORATE: 'Doctorado'
  };

  skillLabels: Record<string, string> = {
    basic_programming: 'Prog. básica',
    git: 'Git',
    problem_solving: 'Resolución',
    teamwork: 'Equipo',
    communication: 'Comunicación',
    typing: 'Mecanografía',
    customer_service: 'Atención al cliente'
    // puedes agregar más según tu catálogo
  };

  // ------------------------------------------------------------
  // NUEVOS MAPEOS PARA CONTRATO Y MODALIDAD
  // ------------------------------------------------------------
  contractTypeLabels: Record<string, string> = {
    FULL_TIME: 'Jornada completa',
    PART_TIME: 'Media jornada',
    TEMPORARY: 'Temporal',
    INTERNSHIP: 'Prácticas',
    FREELANCE: 'Freelance'
  };

  workModalityLabels: Record<string, string> = {
    REMOTE: 'Remoto',
    ONSITE: 'Presencial',
    HYBRID: 'Híbrido'
  };

  // ------------------------------------------------------------
  // MÉTODOS EXISTENTES (GET LABELS)
  // ------------------------------------------------------------
  getCategoryLabel(category: string): string {
    return this.categoryLabels[category] || category;
  }

  getEducationLevelLabel(level: string): string {
    return this.educationLevelLabels[level] || level;
  }

  getSkillLabel(skill: string): string {
    return this.skillLabels[skill] || skill.replace(/_/g, ' ');
  }

  // ------------------------------------------------------------
  // NUEVOS MÉTODOS PARA CONTRATO Y MODALIDAD
  // ------------------------------------------------------------
  getContractTypeLabel(contractType: string): string {
    return this.contractTypeLabels[contractType] || contractType;
  }

  getWorkModalityLabel(modality: string): string {
    return this.workModalityLabels[modality] || modality;
  }

  // ------------------------------------------------------------
  // MÉTODO PARA FORMATEAR FECHAS (ISO -> dd/MM/yy)
  // ------------------------------------------------------------
  formatDate(isoDate: string | undefined): string {
    if (!isoDate) return '';
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    }).format(date);
  }

  // ------------------------------------------------------------
  // MÉTODO PARA OBTENER LAS ETIQUETAS DE SKILLS OPCIONALES (ahora seguro)
  // ------------------------------------------------------------
  getOptionalSkillsLabels(optionalSkills: string[] | undefined): string {
    if (!optionalSkills || optionalSkills.length === 0) return '';
    return optionalSkills
      .map(skill => this.getSkillLabel(skill))
      .join(', ');
  }

  // ------------------------------------------------------------
  // FORMATEO DE MONEDA Y SALARIO ANUAL
  // ------------------------------------------------------------
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0
    }).format(amount);
  }

  getAnnualSalary(salary: number, payNumber: number): number {
    return salary * payNumber;
  }

  // ------------------------------------------------------------
  // EMISORES DE EVENTOS
  // ------------------------------------------------------------
  applyToVacancy(vacancyId: number) {
    this.apply.emit(vacancyId);
  }

  saveJobOffer() {
    this.backDetails.emit();
  }

  shareJobOffer() {
    this.subscribe.emit(this.jobOffer);
  }
  // Cuenta total de plazas disponibles sumando las de cada vacante activa
getAvailableSlotsCount(): number {
  if (!this.jobOffer?.vacancies?.length) {
    return 0;
  }
  return this.jobOffer.vacancies.reduce(
    (acc, v) => acc + (v.active ? (v.availableSlots ?? 1) : 0),
    0,
  );
}

// Para mostrar las skills obligatorias en tooltip cuando hay muchas
getRequiredSkillsLabels(skills: string[] = []): string {
  return skills.map((s) => this.getSkillLabel(s)).join(', ');
}
}

