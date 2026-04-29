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

const endpoint = environment.baseUrlSpring;

@Component({
  selector: 'app-formationid',
  imports: [CommonModule, SnackbarComponent, TranslatePipe],
  templateUrl: './formationid.component.html',
  styleUrl: './formationid.component.scss',
})
export class FormationidComponent implements OnInit, OnDestroy {
  formation: any;
  isBalance = false;
  isEnrolled = false;
  isLoading = false;
  showSaveNotification = false;
  private destroy$ = new Subject<void>();

  snack: any = {
    message: '',
    title: '',
  };

  constructor(
    private route: ActivatedRoute,
    private baseService: BaseService,
    private userService: UserService,
    private translateService: I18nService,
  ) {}

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const character = this.userService.user?.persons;
    const url = `${endpoint}formations/${id}/${character?.id}`;

    this.baseService.getItems(url).subscribe(
      (response: any) => {
        console.log('Detalles de la formación:', response);
        this.formation = response.formation;
        this.isEnrolled = response.isEnrolled;
        if (response.formation.cost > character?.accounts[0]?.balance) {
          this.isBalance = true;
        }
      },
      (error) => {
        console.error('Error al obtener detalles de la formación:', error);
      },
    );

    // Suscribirse a cambios de idioma para actualizar el snack si está visible
    this.translateService
      .getCurrentLanguage$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.showSaveNotification) {
          // Actualizar mensajes del snack si es necesario
          this.snack.message = this.translateService.translate(
            'search.notifications.courseSubscriptionSuccess',
            { name: this.formation?.name },
          );
          this.snack.title = this.translateService.translate('common.success');
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  subscribeCourse(event: any): void {
    const url =
      endpoint + 'trainer/subscribe/' + this.userService.user?.persons?.id;
    this.isLoading = true;
    const payload = this.mapEventToTrainingProgress(
      event,
      this.userService.user?.persons?.id,
    );

    this.baseService.postItem(url, payload).subscribe(
      (resp: any) => {
        setTimeout(() => {
          this.isEnrolled = true;
          this.userService.reloadData();
          this.snack.message = this.translateService.translate(
            'search.notifications.courseSubscriptionSuccess',
            { name: this.formation.name },
          );
          this.snack.title = this.translateService.translate('common.success');
          this.isLoading = false;
          this.showSaveNotification = true;

          // Ocultar notificación después de 3 segundos
          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
        }, 3000);
      },
      (error) => {
        this.isLoading = false;
        this.snack.message = this.translateService.translate(
          'errors.subscriptionFailed',
        );
        this.snack.title = this.translateService.translate('common.error');
        this.showSaveNotification = true;
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
      },
    );
  }

  mapEventToTrainingProgress(event: any, characterId: number): any {
    return {
      characterId: characterId,
      trainingId: event.id,
      trainingName: event.name,
      trainingType: event.type,
      trainingDifficulty: event.difficulty,
      status: 'AVAILABLE',
      progress: 0,
      investedHours: 0,
      startedAt: null,
      finishedAt: null,
      academicXpGained: 0,
      applied: false,
    };
  }

  goBack(): void {
    window.history.back();
  }
  isDisabled() {
    let balance = this.userService.user?.persons?.accounts[0]?.balance || 0;
    return this.isBalance || this.isEnrolled || this.isLoading || this.formation?.cost < balance;
  }
}
