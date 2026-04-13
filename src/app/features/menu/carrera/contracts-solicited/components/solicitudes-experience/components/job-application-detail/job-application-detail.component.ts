import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { TranslatePipe } from '../../../../../../../../core/pipes';
import { I18nService } from '../../../../../../../../core/services/i18n.service';

interface JobApplicationDetail {
  id: number;
  characterId: number;
  characterName: string | null;
  vacancyId: number | null;
  positionTitle: string;
  companyName: string;
  appliedAt: string;
  status: string;
  stage: string;
  matchScore: number;
  interviewDate: string | null;
  interviewNotes: string | null;
  matchedSkills: string[] | null;
  missingSkills: string[] | null;
  exceededSkills: string[] | null;
}

@Component({
  selector: 'app-job-application-detail',
  imports: [CommonModule],
  templateUrl: './job-application-detail.component.html',
  styleUrls: ['./job-application-detail.component.scss']
})
export class JobApplicationDetailComponent implements OnInit {
  @Input() application!: JobApplicationDetail;
  @Output() back = new EventEmitter<boolean>();

  constructor(private i18nService: I18nService) {}

  ngOnInit(): void {}

  getStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      'PENDING': 'schedule',
      'REVIEWING': 'visibility',
      'INTERVIEW_SCHEDULED': 'event',
      'OFFERED': 'description',
      'HIRED': 'celebration',
      'REJECTED': 'cancel',
      'WITHDRAWN': 'block'
    };
    return icons[status] || 'info';
  }

  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      'PENDING': 'theme-status-warning',
      'REVIEWING': 'theme-status-info',
      'INTERVIEW_SCHEDULED': 'theme-status-info',
      'OFFERED': 'theme-status-success',
      'HIRED': 'theme-status-success',
      'REJECTED': 'theme-status-bad',
      'WITHDRAWN': 'theme-muted'
    };
    return classes[status] || 'theme-muted';
  }

  getStatusText(status: string): string {
    const texts: Record<string, string> = {
      'PENDING': 'Pendiente',
      'REVIEWING': 'En revisión',
      'INTERVIEW_SCHEDULED': 'Entrevista programada',
      'OFFERED': 'Oferta recibida',
      'HIRED': 'Contratado',
      'REJECTED': 'Rechazado',
      'WITHDRAWN': 'Retirado'
    };
    return texts[status] || status;
  }

  getStageText(stage: string): string {
    const texts: Record<string, string> = {
      'APPLICATION': 'Aplicación enviada',
      'CV_REVIEW': 'Revisión de CV',
      'PHONE_SCREEN': 'Entrevista telefónica',
      'TECHNICAL': 'Prueba técnica',
      'HR_INTERVIEW': 'Entrevista RRHH',
      'OFFER': 'Oferta',
      'HIRED': 'Contratado'
    };
    return texts[stage] || stage || 'Inicio';
  }

  getStageIcon(stage: string): string {
    const icons: Record<string, string> = {
      'APPLICATION': 'send',
      'CV_REVIEW': 'description',
      'PHONE_SCREEN': 'call',
      'TECHNICAL': 'code',
      'HR_INTERVIEW': 'people',
      'OFFER': 'description',
      'HIRED': 'celebration'
    };
    return icons[stage] || 'timeline';
  }

  formatDate(date: string | null): string {
    if (!date) return 'No programada';
    return new Date(date).toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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

  onGoBack(): void {
    this.back.emit(false);
  }

  getSkillList(skills: string[] | null): string[] {
    return skills || [];
  }

  getSkillLabel(skillKey: string): string {
    const labels: { [key: string]: string } = {
      basic_programming: this.i18nService.translate('profile.skills.basic_programming'),
      logic_thinking: this.i18nService.translate('profile.skills.logic_thinking'),
      data_analysis: this.i18nService.translate('profile.skills.data_analysis'),
      statistics: this.i18nService.translate('profile.skills.statistics'),
      teamwork: this.i18nService.translate('profile.teamwork'),
      leadership: this.i18nService.translate('profile.leadership'),
      communication: this.i18nService.translate('profile.verbalCommunication'),
      problem_solving: this.i18nService.translate('profile.problemSolving'),
    };
    return labels[skillKey] || skillKey.replace(/_/g, ' ');
  }
}
