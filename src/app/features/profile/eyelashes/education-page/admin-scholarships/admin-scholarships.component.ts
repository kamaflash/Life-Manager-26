import {
  Component,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { environment } from '../../../../../../enviroments/environment';
import { BaseService } from '../../../../../models/services/base/base-service.service';
import { UserService } from '../../../../../models/services/users/users.service';
import { Subject, takeUntil } from 'rxjs';
import { SnackbarComponent } from '../../../../../shared/snackbar/snackbar.component';
import { I18nService } from '../../../../../core/services/i18n.service';
import { TranslatePipe } from '../../../../../core/pipes/translate.pipe';

const endpoint = environment.baseUrlSpring;

interface Scholarship {
  id: number;
  title: string;
  description: string;
  amount: number;
  active: boolean;
  minXpRequired: number;
  startDate: string;
  endDate: string;
  createdAt: string | null;
  updatedAt: string | null;
  resolutionDate: string;
  educationLevel: string;
  minGrade: number;
  requiresMerit: boolean;
  maxFamilyIncome: number | null;
  requiresEconomicProof: boolean;
}

@Component({
  selector: 'app-admin-scholarships',
  imports: [CommonModule, SnackbarComponent, TranslatePipe],
  templateUrl: './admin-scholarships.component.html',
  styleUrl: './admin-scholarships.component.scss',
})
export class AdminScholarshipsComponent implements OnInit, OnDestroy {
  @Input() scholarshipId: number | null = null;
  @Output() back = new EventEmitter<boolean>();

  scholarship: Scholarship | null = null;
  isLoading = false;
  showSaveNotification = false;
  hasAppliedFlag = false;
  character: any = null;
  private destroy$ = new Subject<void>();

  snack: any = {
    message: '',
    title: '',
  };

  constructor(
    private baseService: BaseService,
    private userService: UserService,
    private translateService: I18nService,
  ) {}

  ngOnInit(): void {
    this.loadScholarship();
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons ?? null;
        this.checkIfApplied();
      });

    // Suscribirse a cambios de idioma
    this.translateService
      .getCurrentLanguage$()
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        if (this.showSaveNotification) {
          this.updateSnackMessages();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private updateSnackMessages(): void {
    if (this.snack.message?.includes('Solicitud enviada para')) {
      this.snack.message = this.translateService.translate(
        'scholarships.applicationSentFor',
        { title: this.scholarship?.title },
      );
      this.snack.title = this.translateService.translate(
        'scholarships.applicationSuccess',
      );
    } else if (
      this.snack.message === 'No cumples los requisitos para esta beca'
    ) {
      this.snack.message = this.translateService.translate(
        'scholarships.notEligible',
      );
      this.snack.title = this.translateService.translate(
        'scholarships.applicationFailed',
      );
    }
  }

  loadScholarship(): void {
    if (!this.scholarshipId) return;

    const url = `${endpoint}scholarships/${this.scholarshipId}`;
    this.baseService.getItems(url).subscribe(
      (response: Scholarship) => {
        this.scholarship = response;
        this.checkIfApplied();
      },
      (error) => {
        console.error('Error al cargar la beca:', error);
      },
    );
  }

  checkIfApplied(): void {
    if (!this.scholarship || !this.character) return;

    // Obtener el characterId
    const characterId = this.userService.user?.persons?.id;

    if (!characterId) {
      console.error('No se encontró el characterId');
      this.hasAppliedFlag = false;
      return;
    }

    // Construir URL con ambos parámetros
    const url = `${endpoint}scholarships/check-application?scholarshipId=${this.scholarshipId}&characterId=${characterId}`;

    this.baseService.getItems(url).subscribe(
      (response: any) => {
        this.hasAppliedFlag = response.applied || false;
      },
      (error) => {
        console.error('Error al verificar solicitud:', error);
        this.hasAppliedFlag = false;
      },
    );
  }

  hasApplied(): boolean {
    return this.hasAppliedFlag;
  }

  isExpired(): boolean {
    if (!this.scholarship) return true;
    const today = new Date();
    const endDate = new Date(this.scholarship.endDate);
    return endDate < today;
  }

  isAvailable(): boolean {
    return (
      this.scholarship?.active === true &&
      !this.isExpired() &&
      !this.hasApplied()
    );
  }

  meetsGradeRequirement(): boolean {
    if (!this.character) return false;
    return (
      (this.character.stats?.grade || 0) >= (this.scholarship?.minGrade || 0)
    );
  }

  meetsXpRequirement(): boolean {
    if (!this.character) return false;
    return (
      (this.character.stats?.xp || 0) >= (this.scholarship?.minXpRequired || 0)
    );
  }

  meetsEducationLevelRequirement(): boolean {
    if (!this.character || !this.scholarship) return false;

    const educationLevels: Record<string, number> = {
      high_school: 1,
      vocational: 2,
      university: 3,
      master: 4,
      doctorate: 5,
    };

    const characterLevel =
      educationLevels[this.character.educationLevel?.toLowerCase()] || 0;
    const requiredLevel = educationLevels[this.scholarship.educationLevel] || 0;

    return characterLevel >= requiredLevel;
  }

  meetsMeritRequirement(): boolean {
    if (!this.scholarship?.requiresMerit) return true;
    return this.character?.hasAcademicMerit === true;
  }

  meetsIncomeRequirement(): boolean {
    if (!this.scholarship?.maxFamilyIncome) return true;
    return (
      (this.character?.familyIncome || 0) <= this.scholarship.maxFamilyIncome
    );
  }

  meetsAllRequirements(): boolean {
    return (
      this.meetsGradeRequirement() &&
      this.meetsXpRequirement() &&
      this.meetsEducationLevelRequirement() &&
      this.meetsMeritRequirement() &&
      this.meetsIncomeRequirement()
    );
  }

  getEligibilityClass(): string {
    if (!this.meetsAllRequirements()) {
      return 'bg-red-500/20 border border-red-500/30';
    }
    if (this.isAvailable()) {
      return 'bg-green-500/20 border border-green-500/30';
    }
    return 'bg-yellow-500/20 border border-yellow-500/30';
  }

  getEligibilityIcon(): string {
    if (!this.meetsAllRequirements()) {
      return 'error';
    }
    if (this.isAvailable()) {
      return 'check_circle';
    }
    if (this.hasApplied()) {
      return 'pending';
    }
    if (this.isExpired()) {
      return 'event_busy';
    }
    return 'info';
  }

  getEligibilityMessage(): string {
    if (!this.meetsAllRequirements()) {
      return 'scholarships.notEligible';
    }
    if (this.hasApplied()) {
      return 'scholarships.alreadyApplied';
    }
    if (this.isExpired()) {
      return 'scholarships.deadlineExpired';
    }
    if (this.isAvailable()) {
      return 'scholarships.eligible';
    }
    return 'scholarships.notAvailable';
  }

  getEducationLevelLabel(level: string): string {
    const map: Record<string, string> = {
      high_school: 'scholarships.highSchool',
      vocational: 'scholarships.vocational',
      university: 'scholarships.university',
      master: 'scholarships.master',
      doctorate: 'scholarships.doctorate',
    };
    return map[level] || level;
  }

  getStatusClass(): string {
    if (this.isAvailable()) {
      return 'bg-green-500/20 text-green-400';
    }
    if (this.hasApplied()) {
      return 'bg-blue-500/20 text-blue-400';
    }
    if (this.isExpired()) {
      return 'bg-red-500/20 text-red-400';
    }
    return 'bg-gray-500/20 text-gray-400';
  }

  applyForScholarship(): void {
    if (!this.isAvailable() || !this.meetsAllRequirements()) {
      this.snack.message = this.translateService.translate(
        'scholarships.notEligible',
      );
      this.snack.title = this.translateService.translate(
        'scholarships.applicationFailed',
      );
      this.showSaveNotification = true;
      setTimeout(() => {
        this.showSaveNotification = false;
      }, 3000);
      return;
    }

    this.isLoading = true;

    // Obtener el characterId del usuario actual
    const characterId = this.userService.user?.persons?.id;

    if (!characterId) {
      this.snack.message = this.translateService.translate(
        'scholarships.noCharacter',
      );
      this.snack.title = this.translateService.translate(
        'scholarships.applicationFailed',
      );
      this.showSaveNotification = true;
      this.isLoading = false;
      setTimeout(() => {
        this.showSaveNotification = false;
      }, 3000);
      return;
    }

    // Construir URL con query parameters
    const url = `${endpoint}scholarships/apply?scholarshipId=${this.scholarshipId}&characterId=${characterId}`;

    this.baseService.postItem(url, {}).subscribe(
      (response: any) => {
        this.snack.message = this.translateService.translate(
          'scholarships.applicationSentFor',
          { title: this.scholarship?.title },
        );
        this.snack.title = this.translateService.translate(
          'scholarships.applicationSuccess',
        );
        this.hasAppliedFlag = true;
        this.userService.reloadData();
        this.showSaveNotification = true;
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
        this.isLoading = false;
      },
      (error) => {
        console.error('Error al solicitar beca:', error);
        this.snack.message =
          error.error?.message ||
          this.translateService.translate('scholarships.applicationError');
        this.snack.title = this.translateService.translate(
          'scholarships.applicationFailed',
        );
        this.showSaveNotification = true;
        setTimeout(() => {
          this.showSaveNotification = false;
        }, 3000);
        this.isLoading = false;
      },
    );
  }

  onGoBack(): void {
    this.back.emit(false);
  }
}
