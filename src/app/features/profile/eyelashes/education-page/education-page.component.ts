import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { DIFFICULTY_LABEL, TRAINING_STATUS_LABEL, TRAINING_TYPE_LABEL } from '../../../../core/constantes';
import { ModalComponent } from "../../../../shared/modal/modal.component";
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
import { UserService } from '../../../../models/services/users/users.service';
import { SnackbarComponent } from "../../../../shared/snackbar/snackbar.component";
const endpoint = environment.baseUrlSpring ;

@Component({
  selector: 'app-education-page',
  imports: [CommonModule, ModalComponent, TranslatePipe, SnackbarComponent],
  templateUrl: './education-page.component.html',
  styleUrl: './education-page.component.scss'
})
export class EducationPageComponent {
  @Input() character!: Character;
    TRAINING_TYPE_LABEL = TRAINING_TYPE_LABEL;
    DIFFICULTY_LABEL = DIFFICULTY_LABEL;
    TRAINING_STATUS_LABEL = TRAINING_STATUS_LABEL;

    showSaveNotification = false;
    showErrorNotification = false;
    showModal = false;
    selectedTraining: any = null;
    selectedFormation: any = null;
isLoading: boolean = false;
    constructor(private baseService: BaseService, private userService: UserService, private i18nService: I18nService) {}
  getInterestGroups() {
    const careerInterests = this.character.interests.filter((interest) =>
      [
        'technology',
        'health',
        'construction',
        'business',
        'creative',
        'social',
        'science',
        'hospitality',
      ].includes(interest),
    );

    const longTermGoals = this.character.interests.filter((interest) =>
      [
        'stable_career',
        'own_business',
        'travel',
        'family',
        'contribute',
        'recognition',
        'work_life_balance',
        'financial_independence',
      ].includes(interest),
    );

    const shortTermGoals = this.character.interests.filter((interest) =>
      [
        'finish_studies',
        'learn_skill',
        'first_job',
        'save_money',
        'improve_grades',
        'new_friends',
        'extracurricular',
        'future_decisions',
      ].includes(interest),
    );

    const groups = [];

    if (careerInterests.length > 0) {
      groups.push({
        category: this.i18nService.translate('profile.careerInterests'),
        items: careerInterests,
      });
    }

    if (longTermGoals.length > 0) {
      groups.push({
        category: this.i18nService.translate('profile.longTermGoals'),
        items: longTermGoals,
      });
    }

    if (shortTermGoals.length > 0) {
      groups.push({
        category: this.i18nService.translate('profile.shortTermGoals'),
        items: shortTermGoals,
      });
    }

    return groups;
  }
  getInterestLabel(interestKey: string): string {
    const labels: { [key: string]: string } = {
      // Intereses profesionales
      technology: this.i18nService.translate('education.technology'),
      health: this.i18nService.translate('education.health'),
      construction: this.i18nService.translate('education.construction'),
      business: this.i18nService.translate('education.business'),
      creative: this.i18nService.translate('education.creative'),
      social: this.i18nService.translate('education.social'),
      science: this.i18nService.translate('education.science'),
      hospitality: this.i18nService.translate('education.hospitality'),

      // Metas a largo plazo
      stable_career: this.i18nService.translate('education.stableCareer'),
      own_business: this.i18nService.translate('education.ownBusiness'),
      travel: this.i18nService.translate('education.travel'),
      family: this.i18nService.translate('education.family'),
      contribute: this.i18nService.translate('education.contribute'),
      recognition: this.i18nService.translate('education.recognition'),
      work_life_balance: this.i18nService.translate('education.workLifeBalance'),
      financial_independence: this.i18nService.translate('education.financialIndependence'),

      // Metas inmediatas
      finish_studies: this.i18nService.translate('education.finishStudies'),
      learn_skill: this.i18nService.translate('education.learnSkill'),
      first_job: this.i18nService.translate('education.firstJob'),
      save_money: this.i18nService.translate('education.saveMoney'),
      improve_grades: this.i18nService.translate('education.improveGrades'),
      new_friends: this.i18nService.translate('education.newFriends'),
      extracurricular: this.i18nService.translate('education.extracurricular'),
      future_decisions: this.i18nService.translate('education.futureDecisions'),
    };
    return labels[interestKey] || interestKey.replace('_', ' ');
  }

  setCourseSelected(event:any) {

    const url:string = `${endpoint}formations/${event.trainingId}`;

    this.baseService.getItems(url).subscribe(
      (response) => {
        this.selectedFormation = response;
        this.showModal = true;
        this.selectedTraining = event;
      },
      (error) => {
        console.error('Error al obtener la formación:', error);
      }
    );
  }

  startTraining(training: any): void {
  // Lógica para iniciar el entrenamiento
  console.log('Iniciar entrenamiento', training);
  this.showModal = false;
}

continueTraining(training: any): void {
  // Lógica para continuar
  console.log('Continuar entrenamiento', training);
  this.showModal = false;
}

getTrainingTypeIcon(type: string): string {
  const icons: { [key: string]: string } = {
    'VOCATIONAL_TRAINING': 'build',
    'UNIVERSITY_DEGREE': 'school',
    'BOOTCAMP': 'computer',
    'COURSE': 'menu_book',
    'WORKSHOP': 'handyman'
  };
  return icons[type] || 'school';
}
getTrainingTypeLabel(type: string): string {
  const map: { [key: string]: string } = {
    'COURSE': this.i18nService.translate('education.course'),
    'DEGREE': this.i18nService.translate('education.degree'),
    'MASTER': this.i18nService.translate('education.master'),
    'CERTIFICATION': this.i18nService.translate('education.certification'),
    'WORKSHOP': this.i18nService.translate('education.workshop'),
    'VOCATIONAL_TRAINING': this.i18nService.translate('education.vocationalTraining'),
    'HIGH_SCHOOL': this.i18nService.translate('education.highSchool')
  };
  return map[type] || type; // Si no está mapeado, devuelve el valor original
}

getFormationTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'VOCATIONAL_TRAINING': this.i18nService.translate('education.vocationalTraining'),
    'UNIVERSITY_DEGREE': this.i18nService.translate('education.universityDegree'),
    'BOOTCAMP': this.i18nService.translate('education.bootcamp'),
    'COURSE': this.i18nService.translate('education.course'),
    'WORKSHOP': this.i18nService.translate('education.workshop'),
    'CERTIFICATION': this.i18nService.translate('education.certification')
  };
  return map[type] || type;
}

getDifficultyLabel(difficulty: string): string {
  const map: Record<string, string> = {
    'BASIC': this.i18nService.translate('education.basic'),
    'INTERMEDIATE': this.i18nService.translate('education.intermediate'),
    'ADVANCED': this.i18nService.translate('education.advanced'),
    'EXPERT': this.i18nService.translate('education.expert')
  };
  return map[difficulty] || difficulty;
}

getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    'AVAILABLE': this.i18nService.translate('education.available'),
    'IN_PROGRESS': this.i18nService.translate('education.inProgress'),
    'COMPLETED': this.i18nService.translate('education.completed'),
    'FAILED': this.i18nService.translate('education.failed')
  };
  return map[status] || status;
}

getFormationIcon(type: string): string {
  const icons: Record<string, string> = {
    'VOCATIONAL_TRAINING': 'build',
    'UNIVERSITY_DEGREE': 'school',
    'BOOTCAMP': 'computer',
    'COURSE': 'menu_book',
    'WORKSHOP': 'handyman',
    'CERTIFICATION': 'verified'
  };
  return icons[type] || 'school';
}

formatWorkingDays(days: string[]): string {
  const map: Record<string, string> = {
    'MONDAY': this.i18nService.translate('education.monday'),
    'TUESDAY': this.i18nService.translate('education.tuesday'),
    'WEDNESDAY': this.i18nService.translate('education.wednesday'),
    'THURSDAY': this.i18nService.translate('education.thursday'),
    'FRIDAY': this.i18nService.translate('education.friday'),
    'SATURDAY': this.i18nService.translate('education.saturday'),
    'SUNDAY': this.i18nService.translate('education.sunday')
  };
  return days.map(day => map[day] || day).join(', ');
}

asistir(training: any): void {

  if(training.progress > 100 || this.userService.system.pa < 2 ){
this.showSaveNotification = true;
this.showErrorNotification = true;
setTimeout(() => {
  this.showSaveNotification = false;
  this.showErrorNotification = false;
}, 3000);
    return; // Si el progreso es mayor a 100, no se puede asistir
  }
  // Lógica para asistir al entrenamiento
  console.log('Asistir al entrenamiento', training);
  this.isLoading = true; // Puedes usar esta variable para mostrar un spinner o deshabilitar el botón mientras se procesa la solicitud
  this.baseService.putItem(`${endpoint}trainer/assist/${training.id}`, {...training}).subscribe(
    (response) => {
      this.showErrorNotification = false;
      console.log('Asistencia registrada', response);
      this.showSaveNotification = true; // Mostrar notificación de guardado exitoso
      this.userService.reloadData(); // Recargar datos del usuario para reflejar cambios en el entrenamiento
      // Aquí podrías actualizar el estado del entrenamiento o recargar los datos del personaje
      this.isLoading = false; // Volver a habilitar el botón o ocultar el spinner después de procesar la respuesta
    },
    (error) => {
      console.error('Error al registrar asistencia', error);
    }
  );
}

openTrainingDetails (training: any): void {
  this.setCourseSelected(training);
}

}
