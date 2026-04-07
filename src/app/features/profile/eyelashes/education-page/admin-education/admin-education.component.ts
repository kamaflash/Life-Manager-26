import { UserService } from './../../../../../models/services/users/users.service';
import { BaseService } from './../../../../../models/services/base/base-service.service';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../../../../enviroments/environment';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../../shared/modal/modal.component';
import { Subject, takeUntil } from 'rxjs';
import { SnackbarComponent } from "../../../../../shared/snackbar/snackbar.component";

const endpoint = environment.baseUrlSpring;
@Component({
  selector: 'app-admin-education',
  imports: [CommonModule, ModalComponent, SnackbarComponent],
  templateUrl: './admin-education.component.html',
  styleUrl: './admin-education.component.scss',
})
export class AdminEducationComponent {
  @Input() trainingId: number | null = null;
  @Output() back = new EventEmitter<boolean>();

  training: any;
  formation: any;
  exams: any[] = [];
  showExamResultModal = false;
  examResult: any = null;
  isTakingExam = false;
  isLoading = false;
  isLoadingStudy = false;
  pa:number | null = null;
showSaveNotification = false;
    isProcessable = true;
character: any = null;
  snack: any = {
    message: '',
    title: '',}
    private destroy$ = new Subject<void>();


  constructor(
    private route: ActivatedRoute,
    private baseService: BaseService,
    private userService: UserService,
  ) {}

  ngOnInit() {
    // this.trainingId = Number(this.route.snapshot.paramMap.get('trainingId'));
    this.loadData();
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user) => {
        this.character = user?.persons ?? null;
        if (
          this.character.stats.energy < 20 ||
          this.character.stats.stress > 80
        ) {
          this.isProcessable = false;
        } else {
          this.isProcessable = true;
        }
      });
    this.userService.paChange.pipe(takeUntil(this.destroy$)).subscribe((pa) => {
          this.pa = pa ?? 5;
    this.loadData();

        });
  }

  getExam(formationId: number): void {
    const url: string = `${endpoint}trainer/${formationId}/exams`;
    this.baseService.getItems(url).subscribe(
      (response: any) => {
        console.log('Exámenes obtenidos:', response);
        this.exams = response;
      },
      (error) => {
        console.error('Error al obtener exámenes:', error);
      },
    );
  }

  getStatusClass(status: string): string {
    switch (status) {
      case 'IN_PROGRESS':
        return 'bg-blue-500/20 text-blue-400';
      case 'COMPLETED':
        return 'bg-green-500/20 text-green-400';
      case 'NOT_STARTED':
        return 'bg-gray-500/20 text-gray-400';
      default:
        return 'bg-gray-500/20 text-gray-400';
    }
  }

  formatTrainingType(type: string): string {
    const types: Record<string, string> = {
      VOCATIONAL_TRAINING: 'Formación Profesional',
      UNIVERSITY: 'Universitaria',
      COURSE: 'Curso',
      WORKSHOP: 'Taller',
    };
    return types[type] || type.replace('_', ' ').toLowerCase();
  }

  formatSkillName(skill: string): string {
    return skill.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase());
  }

  onExams(): void {
    console.log('Abrir exámenes de formación:', this.trainingId);
  }
 loadData() {
 const url: string = `${endpoint}trainer/${this.trainingId}`;
    this.baseService.getItems(url).subscribe(
      (response: any) => {
        console.log('Detalles de la formación:', response);
        this.training = response.trainning;
        this.formation = response.formationDto;
        this.getExam(this.formation.id);
      },
      (error) => {
        console.error('Error al obtener detalles de la formación:', error);
      },
    );
}
  asistir(training: any): void {
    this.isLoading = true; // Puedes usar esta variable para mostrar un spinner o deshabilitar el botón mientras se procesa la solicitud
    this.baseService
      .putItem(`${endpoint}trainer/assist/${training.id}`, { ...training })
      .subscribe(
        (response) => {
          console.log('Asistencia registrada', response);
          this.training = response; // Actualizar training con la respuesta del backend
          this.snack.message = 'Clase online: ' + this.formation.name;
          this.snack.title = 'Has asistido a clase';
          this.userService.reloadData();
          this.showSaveNotification = true;
          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
          this.isLoading = false; // Volver a habilitar el botón o ocultar el spinner después de procesar la respuesta
        },
        (error) => {
          console.error('Error al registrar asistencia', error);
        },
      );
  }

  onStudy(): void {
    console.log('Estudiar formación:', this.trainingId);
    if (this.trainingId) {
      this.isLoadingStudy = true;
      const url = `${endpoint}trainer/${this.trainingId}/study`;
      this.baseService.putItem(url, {}).subscribe(
        (response: any) => {
          console.log('Estudio registrado', response);
          this.training = response; // Actualizar training
          this.snack.message = 'Has estudiado la formación: ' + this.formation.name;
          this.snack.title = 'Has estudiado 2 horas';
          this.userService.reloadData();
          this.isLoadingStudy = false;
          this.showSaveNotification = true;
          setTimeout(() => {
            this.showSaveNotification = false;
          }, 3000);
        },
        (error) => {
          console.error('Error al estudiar', error);
        },
      );
    }
  }

  onStartTraining(): void {
    console.log('Iniciar formación:', this.trainingId);
  }

  onGoBack(): void {
    this.back.emit(false);
  }

  getAvailableExams() {
    return this.exams.filter(
      (exam) => this.training.investedHours >= exam.requiredHours && this.training.grade < exam.minPassingScore,
    );
  }
  getFinnishExams() {
    return this.exams.filter(
      (exam) => this.training.grade >= exam.minPassingScore,
    );
  }

  takeExam(exam: any): void {
    if (this.trainingId) {
      this.isTakingExam = true;
      const url = `${endpoint}trainer/take-exam`;
      const payload = {
        characterId: this.training.characterId,
        trainingId: this.trainingId,
      };
      this.baseService.postItem(url, payload).subscribe(
        (response: any) => {
          console.log('Examen tomado', response);
          this.examResult = response;
          this.showExamResultModal = true;
          this.isTakingExam = false;
          this.userService.reloadData();
          // Recargar exámenes o training
          this.ngOnInit();
        },
        (error) => {
          console.error('Error al tomar examen', error);
          this.isTakingExam = false;
          alert(
            'Error al tomar examen: ' + error.error?.message || error.message,
          );
        },
      );
    }
  }

  closeExamResultModal(): void {
    this.showExamResultModal = false;
    this.examResult = null;
  }
}
