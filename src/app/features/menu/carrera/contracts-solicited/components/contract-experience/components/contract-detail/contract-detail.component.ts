import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslatePipe } from '../../../../../../../../core/pipes';
import { I18nService } from '../../../../../../../../core/services/i18n.service';

interface ContractDetail {
  contractId: number;
  contractNumber: string;
  issuedAt: string;
  validUntil: string;
  status: string;
  contractUrl: string;
  characterId: number;
  characterName: string;
  characterEmail: string | null;
  characterPhone: string | null;
  characterAddress: string | null;
  characterDni: string | null;
  characterAge: number;
  characterBirthDate: string;
  companyId: number;
  companyName: string;
  companyTaxId: string | null;
  companyAddress: string;
  companyPhone: string;
  companyEmail: string;
  companyWebsite: string;
  positionId: number;
  positionTitle: string;
  positionLevel: string;
  positionCategory: string;
  positionDescription: string;
  baseSalary: number;
  monthlySalary: number;
  extraPayments: number;
  salaryCurrency: string;
  variableBonus: number | null;
  salaryPeriod: string;
  matchScore: number;
  minSalaryRange: number;
  maxSalaryRange: number;
  salaryCalculationNote: string | null;
  contractType: string;
  workModality: string;
  weeklyHours: number;
  startTime: string;
  endTime: string;
  workingDays: string[];
  scheduleNote: string | null;
  vacationDays: number;
  benefits: string[];
  visaSponsorship: boolean;
  trainingPlan: string | null;
  startDate: string;
  endDate: string | null;
  probationPeriod: string;
  terminationNotice: string;
  confidentialityClause: string | null;
  exclusivityClause: string | null;
  intellectualProperty: string | null;
  specialConditions: string[] | null;
  applicationId: number;
  interviewDate: string;
  contractGeneratedAt: string;
}

@Component({
  selector: 'app-contract-detail',
  imports: [CommonModule],
  templateUrl: './contract-detail.component.html',
  styleUrls: ['./contract-detail.component.scss']
})
export class ContractDetailComponent implements OnInit {
  @Input() contract!: any;
  @Output() back = new EventEmitter<boolean>();
  @Output() accept = new EventEmitter<ContractDetail>();
  @Output() reject = new EventEmitter<ContractDetail>();

  constructor(private i18nService: I18nService) {}

  ngOnInit(): void {}

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'PENDING': 'theme-status-warning',
      'ACCEPTED': 'theme-status-good',
      'REJECTED': 'theme-status-bad',
      'SIGNED': 'theme-status-good'
    };
    return classes[status] || 'theme-muted';
  }

  getStatusText(status: string): string {
    const texts: Record<string, string> = {
      'PENDING': 'Pendiente',
      'ACCEPTED': 'Aceptado',
      'REJECTED': 'Rechazado',
      'SIGNED': 'Firmado'
    };
    return texts[status] || status;
  }

  getMatchScoreClass(score: number): string {
    if (score >= 70) return 'theme-status-good';
    if (score >= 40) return 'theme-status-warning';
    return 'theme-status-bad';
  }

  getMatchScoreText(score: number): string {
    if (score >= 70) return 'Excelente';
    if (score >= 40) return 'Bueno';
    return 'Bajo';
  }

  getContractTypeText(contractType: string): string {
    const types: Record<string, string> = {
      'FULL_TIME': 'Jornada completa',
      'PART_TIME': 'Media jornada',
      'INTERNSHIP': 'Prácticas',
      'FREELANCE': 'Freelance'
    };
    return types[contractType] || contractType;
  }

  getWorkModalityText(workModality: string): string {
    const modalities: Record<string, string> = {
      'ONSITE': 'Presencial',
      'HYBRID': 'Híbrido',
      'REMOTE': 'Remoto'
    };
    return modalities[workModality] || workModality;
  }

  formatDate(date: string | null): string {
    if (!date) return 'No especificada';
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatDateTime(date: string | null): string {
    if (!date) return 'No especificada';
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  formatSalary(salary: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(salary);
  }

  getBenefitsList(benefits: string[]): string[] {
    return benefits || [];
  }

  getWorkingDaysList(workingDays: string[]): string {
    if (!workingDays || workingDays.length === 0) return 'No especificados';

    const daysMap: Record<string, string> = {
      'MONDAY': 'Lunes',
      'TUESDAY': 'Martes',
      'WEDNESDAY': 'Miércoles',
      'THURSDAY': 'Jueves',
      'FRIDAY': 'Viernes',
      'SATURDAY': 'Sábado',
      'SUNDAY': 'Domingo'
    };

    return workingDays.map(day => daysMap[day] || day).join(', ');
  }

  getSpecialConditionsList(conditions: string[] | null): string[] {
    return conditions || [];
  }

  onGoBack(): void {
    this.back.emit(true);
  }

  onAccept(): void {
    if (confirm(`¿Aceptar el contrato para el puesto de ${this.contract.positionTitle} en ${this.contract.companyName}?`)) {
      this.accept.emit(this.contract);
    }
  }

  onReject(): void {
    if (confirm(`¿Rechazar el contrato para el puesto de ${this.contract.positionTitle} en ${this.contract.companyName}?`)) {
      this.reject.emit(this.contract);
    }
  }
}
