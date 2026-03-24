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

    constructor(private baseService: BaseService, private translateService: I18nService) {}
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
        category: this.translateService.translate('profile.careerInterests'),
        items: careerInterests,
      });
    }

    if (longTermGoals.length > 0) {
      groups.push({
        category: this.translateService.translate('profile.longTermGoals'),
        items: longTermGoals,
      });
    }

    if (shortTermGoals.length > 0) {
      groups.push({
        category: this.translateService.translate('profile.shortTermGoals'),
        items: shortTermGoals,
      });
    }

    return groups;
  }
  getInterestLabel(interestKey: string): string {
    const labels: { [key: string]: string } = {
      // Intereses profesionales
      technology: this.translateService.translate('profile.technology'),
      health: this.translateService.translate('profile.health'),
      construction: this.translateService.translate('profile.construction'),
      business: this.translateService.translate('profile.business'),
      creative: this.translateService.translate('profile.creative'),
      social: this.translateService.translate('profile.social'),
      science: this.translateService.translate('profile.science'),
      hospitality: this.translateService.translate('profile.hospitality'),

      // Metas a largo plazo
      stable_career: this.translateService.translate('profile.stableCareer'),
      own_business: this.translateService.translate('profile.ownBusiness'),
      travel: this.translateService.translate('profile.travel'),
      family: this.translateService.translate('profile.family'),
      contribute: this.translateService.translate('profile.contribute'),
      recognition: this.translateService.translate('profile.recognition'),
      work_life_balance: this.translateService.translate('profile.workLifeBalance'),
      financial_independence: this.translateService.translate('profile.financialIndependence'),

      // Metas inmediatas
      finish_studies: this.translateService.translate('profile.finishStudies'),
      learn_skill: this.translateService.translate('profile.learnSkill'),
      first_job: this.translateService.translate('profile.firstJob'),
      save_money: this.translateService.translate('profile.saveMoney'),
      improve_grades: this.translateService.translate('profile.improveGrades'),
      new_friends: this.translateService.translate('profile.newFriends'),
      extracurricular: this.translateService.translate('profile.extracurricular'),
      future_decisions: this.translateService.translate('profile.futureDecisions'),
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
    'COURSE': this.translateService.translate('profile.course'),
    'DEGREE': this.translateService.translate('profile.degree'),
    'MASTER': this.translateService.translate('profile.master'),
    'CERTIFICATION': this.translateService.translate('profile.certification'),
    'WORKSHOP': this.translateService.translate('profile.workshop'),
    'VOCATIONAL_TRAINING': this.translateService.translate('profile.vocationalTraining'),
    'HIGH_SCHOOL': this.translateService.translate('profile.highSchool')
  };
  return map[type] || type; // Si no está mapeado, devuelve el valor original
}

getFormationTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'VOCATIONAL_TRAINING': this.translateService.translate('profile.vocationalTraining'),
    'UNIVERSITY_DEGREE': this.translateService.translate('profile.universityDegree'),
    'BOOTCAMP': this.translateService.translate('profile.bootcamp'),
    'COURSE': this.translateService.translate('profile.course'),
    'WORKSHOP': this.translateService.translate('profile.workshop'),
    'CERTIFICATION': this.translateService.translate('profile.certification')
  };
  return map[type] || type;
}

getDifficultyLabel(difficulty: string): string {
  const map: Record<string, string> = {
    'BASIC': this.translateService.translate('profile.basic'),
    'INTERMEDIATE': this.translateService.translate('profile.intermediate'),
    'ADVANCED': this.translateService.translate('profile.advanced'),
    'EXPERT': this.translateService.translate('profile.expert')
  };
  return map[difficulty] || difficulty;
}

getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    'AVAILABLE': this.translateService.translate('profile.available'),
    'IN_PROGRESS': this.translateService.translate('profile.inProgress'),
    'COMPLETED': this.translateService.translate('profile.completed'),
    'FAILED': this.translateService.translate('profile.failed')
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
    'MONDAY': this.translateService.translate('profile.monday'),
    'TUESDAY': this.translateService.translate('profile.tuesday'),
    'WEDNESDAY': this.translateService.translate('profile.wednesday'),
    'THURSDAY': this.translateService.translate('profile.thursday'),
    'FRIDAY': this.translateService.translate('profile.friday'),
    'SATURDAY': this.translateService.translate('profile.saturday'),
    'SUNDAY': this.translateService.translate('profile.sunday')
  };
  return days.map(day => map[day] || day).join(', ');
}
}
