import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { Subject, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';

// Interfaz para las vacantes (puedes ajustarla según tu modelo real)
export interface Vacancy {
  id: number;
  title: string;
  description: string;
  category: string;
  requiredEducationLevel: string;
  minXp: number;
  active: boolean;
  contractType: string;
  workModality: string;
  salaryMin: number;
  salaryMax: number;
  location: string;
  remoteFriendly: boolean;
  visaSponsorship: boolean;
  perks: string;
  requiredSkills: string[];
  companyId: number;
  companyName: string;
  vacancies: VacancyDetail[];
}

export interface VacancyDetail {
  id: number;
  salary: number;
  payNumber: number;
  active: boolean;
  openingDate: string;   // fecha ISO o string
  closingDate: string;
  availableSlots: number;
  location: string;
  contractType: string;
  perks: string;
  remoteFriendly: boolean;
  visaSponsorship: boolean;
  weeklyHours: number;
  startTime: string | null;
  endTime: string | null;
  workingDays: string[]; // ej. ['MONDAY', 'TUESDAY']
  positionId: number | null;
  positionTitle: string | null;
}

@Component({
  selector: 'app-work-page',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './work-page.component.html',
  styleUrl: './work-page.component.scss'
})
export class WorkPageComponent implements OnInit {
  private destroy$ = new Subject<void>();


  @Input() character!: Character;

  // Entrada: array de vacantes
  job: any =  {};

   constructor(
      private userService: UserService,
      private baseService: BaseService,
      private translateService: I18nService
    ) {}
  ngOnInit(): void {
    this.userService.userChange
          .pipe(takeUntil(this.destroy$))
          .subscribe((user: any) => {
            this.character = user?.persons || null;
            this.job = this.character?.jobs[0]|| [];
          });
  }

  // Formateadores (igual que antes)
  formatContractType(type: string): string {
    const labels: { [key: string]: string } = {
      'FULL_TIME': this.translateService.translate('work.fullTime'),
      'PART_TIME': this.translateService.translate('work.partTime'),
      'CONTRACT': this.translateService.translate('work.contract'),
      'INTERNSHIP': this.translateService.translate('work.internship'),
      'FREELANCE': this.translateService.translate('work.freelance'),
    };
    return labels[type] || type.replace('_', ' ').toLowerCase();
  }

  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }

  formatWorkModality(modality: string): string {
    const labels: { [key: string]: string } = {
      'REMOTE': this.translateService.translate('work.remote'),
      'HYBRID': this.translateService.translate('work.hybrid'),
      'ONSITE': this.translateService.translate('work.onsite'),
    };
    return labels[modality] || modality;
  }

  formatEducationLevel(level: string): string {
    const labels: { [key: string]: string } = {
      'HIGH_SCHOOL': this.translateService.translate('work.highSchool'),
      'BACHELOR': this.translateService.translate('work.bachelor'),
      'MASTER': this.translateService.translate('work.master'),
      'PHD': this.translateService.translate('work.phd'),
      'NONE': this.translateService.translate('work.none'),
    };
    return labels[level] || level;
  }

  // Nuevo formateador para días laborables
  formatWorkingDays(days: string[]): string {
    const labels: { [key: string]: string } = {
      'MONDAY': this.translateService.translate('work.monday'),
      'TUESDAY': this.translateService.translate('work.tuesday'),
      'WEDNESDAY': this.translateService.translate('work.wednesday'),
      'THURSDAY': this.translateService.translate('work.thursday'),
      'FRIDAY': this.translateService.translate('work.friday'),
      'SATURDAY': this.translateService.translate('work.saturday'),
      'SUNDAY': this.translateService.translate('work.sunday'),
    };
    return days.map(day => labels[day] || day).join(', ');
  }

  getDayInitial(day: string): string {
    const labels: { [key: string]: string } = {
      'MONDAY': this.translateService.translate('work.mondayInitial'),
      'TUESDAY': this.translateService.translate('work.tuesdayInitial'),
      'WEDNESDAY': this.translateService.translate('work.wednesdayInitial'),
      'THURSDAY': this.translateService.translate('work.thursdayInitial'),
      'FRIDAY': this.translateService.translate('work.fridayInitial'),
      'SATURDAY': this.translateService.translate('work.saturdayInitial'),
      'SUNDAY': this.translateService.translate('work.sundayInitial'),
    };
    return labels[day] || day.substring(0, 1);
  }
}
