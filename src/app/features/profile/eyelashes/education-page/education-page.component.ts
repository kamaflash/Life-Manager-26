import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { DIFFICULTY_LABEL, TRAINING_STATUS_LABEL, TRAINING_TYPE_LABEL } from '../../../../core/constantes';
import { ModalComponent } from "../../../../shared/modal/modal.component";
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';
const endpoint = environment.baseUrlSpring ;

@Component({
  selector: 'app-education-page',
  imports: [CommonModule, ModalComponent, TranslatePipe],
  templateUrl: './education-page.component.html',
  styleUrl: './education-page.component.scss'
})
export class EducationPageComponent {
  @Input() character!: Character;
    TRAINING_TYPE_LABEL = TRAINING_TYPE_LABEL;
    DIFFICULTY_LABEL = DIFFICULTY_LABEL;
    TRAINING_STATUS_LABEL = TRAINING_STATUS_LABEL;

    showModal = false;
    selectedTraining: any = null;
    selectedFormation: any = null;

    constructor(private baseService: BaseService, private i18nService: I18nService) {}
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
    'COURSE': this.i18nService.translate('profile.course'),
    'DEGREE': this.i18nService.translate('profile.degree'),
    'MASTER': this.i18nService.translate('profile.master'),
    'CERTIFICATION': this.i18nService.translate('profile.certification'),
    'WORKSHOP': this.i18nService.translate('profile.workshop'),
    'VOCATIONAL_TRAINING': this.i18nService.translate('profile.vocationalTraining'),
    'HIGH_SCHOOL': this.i18nService.translate('profile.highSchool')
  };
  return map[type] || type; // Si no está mapeado, devuelve el valor original
}

getFormationTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'VOCATIONAL_TRAINING': this.i18nService.translate('profile.vocationalTraining'),
    'UNIVERSITY_DEGREE': this.i18nService.translate('profile.universityDegree'),
    'BOOTCAMP': this.i18nService.translate('profile.bootcamp'),
    'COURSE': this.i18nService.translate('profile.course'),
    'WORKSHOP': this.i18nService.translate('profile.workshop'),
    'CERTIFICATION': this.i18nService.translate('profile.certification')
  };
  return map[type] || type;
}

getDifficultyLabel(difficulty: string): string {
  const map: Record<string, string> = {
    'BASIC': this.i18nService.translate('profile.basic'),
    'INTERMEDIATE': this.i18nService.translate('profile.intermediate'),
    'ADVANCED': this.i18nService.translate('profile.advanced'),
    'EXPERT': this.i18nService.translate('profile.expert')
  };
  return map[difficulty] || difficulty;
}

getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    'AVAILABLE': this.i18nService.translate('profile.available'),
    'IN_PROGRESS': this.i18nService.translate('profile.inProgress'),
    'COMPLETED': this.i18nService.translate('profile.completed'),
    'FAILED': this.i18nService.translate('profile.failed')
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
    'MONDAY': this.i18nService.translate('profile.monday'),
    'TUESDAY': this.i18nService.translate('profile.tuesday'),
    'WEDNESDAY': this.i18nService.translate('profile.wednesday'),
    'THURSDAY': this.i18nService.translate('profile.thursday'),
    'FRIDAY': this.i18nService.translate('profile.friday'),
    'SATURDAY': this.i18nService.translate('profile.saturday'),
    'SUNDAY': this.i18nService.translate('profile.sunday')
  };
  return days.map(day => map[day] || day).join(', ');
}
}
