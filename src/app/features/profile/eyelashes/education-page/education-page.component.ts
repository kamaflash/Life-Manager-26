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
        category: this.translateService.translate('education.careerInterests'),
        items: careerInterests,
      });
    }

    if (longTermGoals.length > 0) {
      groups.push({
        category: this.translateService.translate('education.longTermGoals'),
        items: longTermGoals,
      });
    }

    if (shortTermGoals.length > 0) {
      groups.push({
        category: this.translateService.translate('education.shortTermGoals'),
        items: shortTermGoals,
      });
    }

    return groups;
  }
  getInterestLabel(interestKey: string): string {
    const labels: { [key: string]: string } = {
      // Intereses profesionales
      technology: this.translateService.translate('education.technology'),
      health: this.translateService.translate('education.health'),
      construction: this.translateService.translate('education.construction'),
      business: this.translateService.translate('education.business'),
      creative: this.translateService.translate('education.creative'),
      social: this.translateService.translate('education.social'),
      science: this.translateService.translate('education.science'),
      hospitality: this.translateService.translate('education.hospitality'),

      // Metas a largo plazo
      stable_career: this.translateService.translate('education.stableCareer'),
      own_business: this.translateService.translate('education.ownBusiness'),
      travel: this.translateService.translate('education.travel'),
      family: this.translateService.translate('education.family'),
      contribute: this.translateService.translate('education.contribute'),
      recognition: this.translateService.translate('education.recognition'),
      work_life_balance: this.translateService.translate('education.workLifeBalance'),
      financial_independence: this.translateService.translate('education.financialIndependence'),

      // Metas inmediatas
      finish_studies: this.translateService.translate('education.finishStudies'),
      learn_skill: this.translateService.translate('education.learnSkill'),
      first_job: this.translateService.translate('education.firstJob'),
      save_money: this.translateService.translate('education.saveMoney'),
      improve_grades: this.translateService.translate('education.improveGrades'),
      new_friends: this.translateService.translate('education.newFriends'),
      extracurricular: this.translateService.translate('education.extracurricular'),
      future_decisions: this.translateService.translate('education.futureDecisions'),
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
    'COURSE': this.translateService.translate('education.course'),
    'DEGREE': this.translateService.translate('education.degree'),
    'MASTER': this.translateService.translate('education.master'),
    'CERTIFICATION': this.translateService.translate('education.certification'),
    'WORKSHOP': this.translateService.translate('education.workshop'),
    'VOCATIONAL_TRAINING': this.translateService.translate('education.vocationalTraining'),
    'HIGH_SCHOOL': this.translateService.translate('education.highSchool')
  };
  return map[type] || type; // Si no está mapeado, devuelve el valor original
}

getFormationTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'VOCATIONAL_TRAINING': this.translateService.translate('education.vocationalTraining'),
    'UNIVERSITY_DEGREE': this.translateService.translate('education.universityDegree'),
    'BOOTCAMP': this.translateService.translate('education.bootcamp'),
    'COURSE': this.translateService.translate('education.course'),
    'WORKSHOP': this.translateService.translate('education.workshop'),
    'CERTIFICATION': this.translateService.translate('education.certification')
  };
  return map[type] || type;
}

getDifficultyLabel(difficulty: string): string {
  const map: Record<string, string> = {
    'BASIC': this.translateService.translate('education.basic'),
    'INTERMEDIATE': this.translateService.translate('education.intermediate'),
    'ADVANCED': this.translateService.translate('education.advanced'),
    'EXPERT': this.translateService.translate('education.expert')
  };
  return map[difficulty] || difficulty;
}

getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    'AVAILABLE': this.translateService.translate('education.available'),
    'IN_PROGRESS': this.translateService.translate('education.inProgress'),
    'COMPLETED': this.translateService.translate('education.completed'),
    'FAILED': this.translateService.translate('education.failed')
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
    'MONDAY': this.translateService.translate('education.monday'),
    'TUESDAY': this.translateService.translate('education.tuesday'),
    'WEDNESDAY': this.translateService.translate('education.wednesday'),
    'THURSDAY': this.translateService.translate('education.thursday'),
    'FRIDAY': this.translateService.translate('education.friday'),
    'SATURDAY': this.translateService.translate('education.saturday'),
    'SUNDAY': this.translateService.translate('education.sunday')
  };
  return days.map(day => map[day] || day).join(', ');
}
}
