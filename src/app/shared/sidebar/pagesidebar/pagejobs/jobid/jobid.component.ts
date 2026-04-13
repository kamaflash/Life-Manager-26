import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { BaseService } from '../../../../../models/services/base/base-service.service';
import { UserService } from '../../../../../models/services/users/users.service';
import { environment } from '../../../../../../enviroments/environment';
import { CommonModule } from '@angular/common';
import { SnackbarComponent } from '../../../../snackbar/snackbar.component';
import { I18nService } from '../../../../../core/services/i18n.service';
import { Subject, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';
import { CATEGORY_LABELS } from '../../../../../core/constantes';
import {
  CONTRACT_LABELS,
  WORK_MODALITY_LABELS,
} from '../../../../../core/interfaces';

const endpoint = environment.baseUrlSpring;

@Component({
  selector: 'app-jobid',
  imports: [CommonModule, SnackbarComponent, TranslatePipe],
  templateUrl: './jobid.component.html',
  styleUrl: './jobid.component.scss',
})
export class JobidComponent implements OnInit, OnDestroy {
  vacancy: any;
  isBalance = false;
  isApplied = false;
  isLoading = false;
  showSaveNotification = false;
  private destroy$ = new Subject<void>();

  snack: any = {
    message: '',
    title: '',
  };

  // Constantes para usar en el template
  CONTRACT_LABELS = CONTRACT_LABELS;
  WORK_MODALITY_LABELS = WORK_MODALITY_LABELS;
  CATEGORY_LABELS = CATEGORY_LABELS;
  pa = 0;
  constructor(
    private route: ActivatedRoute,
    private baseService: BaseService,
    private userService: UserService,
    private translateService: I18nService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const characterId = this.userService.user?.persons?.id;
    const url = `${endpoint}job-vacancies/${id}`;

    this.baseService.getItems(url).subscribe(
      (response: any) => {
        console.log('Detalles de la vacante:', response);
        this.vacancy = response;
        this.checkIfApplied(id, characterId);
      },
      (error) => {
        console.error('Error al obtener detalles de la vacante:', error);
      },
    );
    this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
      this.pa = pa ?? 5;
    });
    // Suscribirse a cambios de idioma
    this.translateService
      .getCurrentLanguage$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.showSaveNotification) {
          this.snack.message = this.translateService.translate(
            'job.notifications.applicationSuccess',
            { name: this.vacancy?.positionTitle },
          );
          this.snack.title = this.translateService.translate('common.success');
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Verificar si ya ha aplicado a esta vacante
  checkIfApplied(vacancyId: number, characterId: number): void {
    const url = `${endpoint}job-applications/check?characterId=${characterId}&vacancyId=${vacancyId}`;

    this.baseService.getItems(url).subscribe(
      (applied: boolean) => {
        this.isApplied = applied;
      },
      (error) => {
        console.error('Error checking application status:', error);
        this.isApplied = false;
      },
    );
  }

  // Postularse a la vacante
  applyToJob(): void {
    const characterId = this.userService.user?.persons?.id;

    // Verificar si tiene saldo suficiente (cuesta 2 PA)
    if (this.pa < 2) {
      this.snack.message = this.translateService.translate(
        'job.notifications.insufficientPA',
      );
      this.snack.title = this.translateService.translate('common.error');
      this.showSaveNotification = true;
      setTimeout(() => {
        this.showSaveNotification = false;
      }, 3000);
      return;
    }

    const applicationRequest = {
      characterId: characterId,
      vacancyId: this.vacancy.id,
    };

    const url = `${endpoint}job-applications/apply`;

    this.isLoading = true;

    this.baseService.postItem(url, applicationRequest).subscribe({
      next: (resp: any) => {
        setTimeout(() => {
          this.isApplied = true;
          this.userService.reloadData();
          this.snack.message = this.translateService.translate(
            'job.notifications.applicationSuccess',
            { name: this.vacancy.positionTitle },
          );
          this.snack.title = this.translateService.translate('common.success');
          this.isLoading = false;
          this.showSaveNotification = true;

          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
        }, 1500);
      },
      error: (error: any) => {
        console.error('Error applying to job:', error);
        this.isLoading = false;
        this.snack.message = this.translateService.translate(
          'job.notifications.applicationFailed',
        );
        this.snack.title = this.translateService.translate('common.error');
        this.showSaveNotification = true;
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
      },
    });
  }

  // Formatear tipo de contrato
  getContractLabel(contractType: string): string {
    const mapping: Record<string, string> = {
      FULL_TIME: 'full_time',
      PART_TIME: 'part_time',
      INTERNSHIP: 'internship',
      FREELANCE: 'freelance',
    };
    return mapping[contractType] || contractType?.toLowerCase() || '';
  }

  // Formatear modalidad de trabajo
  getWorkModalityLabel(modality: string): string {
    const mapping: Record<string, string> = {
      ONSITE: 'onsite',
      REMOTE: 'remote',
      HYBRID: 'hybrid',
    };
    return mapping[modality] || modality?.toLowerCase() || '';
  }

  goBack(): void {
    window.history.back();
  }

  getSkillLabel(skillKey: string): string {
    const translation = this.translateService.translate(
      `job.skill_${skillKey.toLowerCase()}`,
    );
    // Si la traducción es la misma que la key (no existe), devolver la key original
    return translation === `job.skill_${skillKey.toLowerCase()}`
      ? skillKey
      : translation;
  }
  formatWorkingDays(days: string[]): string {
    const dayLabels: Record<string, string> = {
      MONDAY: 'Lunes',
      TUESDAY: 'Martes',
      WEDNESDAY: 'Miércoles',
      THURSDAY: 'Jueves',
      FRIDAY: 'Viernes',
      SATURDAY: 'Sábado',
      SUNDAY: 'Domingo',
    };

    return days.map((day) => dayLabels[day] || day).join(', ');
  }
}
