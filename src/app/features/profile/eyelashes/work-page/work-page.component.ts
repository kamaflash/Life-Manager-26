import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { Subject, takeUntil } from 'rxjs';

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
  imports: [CommonModule],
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
    const map: { [key: string]: string } = {
      FULL_TIME: 'Jornada completa',
      PART_TIME: 'Media jornada',
      CONTRACT: 'Contrato',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Freelance',
    };
    return map[type] || type.replace('_', ' ').toLowerCase();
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
    const map: { [key: string]: string } = {
      REMOTE: 'Remoto',
      HYBRID: 'Híbrido',
      ONSITE: 'Presencial',
    };
    return map[modality] || modality;
  }

  formatEducationLevel(level: string): string {
    const map: { [key: string]: string } = {
      HIGH_SCHOOL: 'Secundaria',
      BACHELOR: 'Grado',
      MASTER: 'Máster',
      PHD: 'Doctorado',
      NONE: 'Sin requerimiento',
    };
    return map[level] || level;
  }

  // Nuevo formateador para días laborables
  formatWorkingDays(days: string[]): string {
    const map: { [key: string]: string } = {
      MONDAY: 'Lun',
      TUESDAY: 'Mar',
      WEDNESDAY: 'Mié',
      THURSDAY: 'Jue',
      FRIDAY: 'Vie',
      SATURDAY: 'Sáb',
      SUNDAY: 'Dom',
    };
    return days.map(day => map[day] || day).join(', ');
  }

  getDayInitial(day: string): string {
  const map: { [key: string]: string } = {
    'MONDAY': 'L',
    'TUESDAY': 'M',
    'WEDNESDAY': 'X',
    'THURSDAY': 'J',
    'FRIDAY': 'V',
    'SATURDAY': 'S',
    'SUNDAY': 'D'
  };
  return map[day] || day.substring(0, 1);
}
}
