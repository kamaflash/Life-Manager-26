import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { DIFFICULTY_LABEL, TRAINING_STATUS_LABEL, TRAINING_TYPE_LABEL } from '../../../../core/constantes';

@Component({
  selector: 'app-education-page',
  imports: [CommonModule],
  templateUrl: './education-page.component.html',
  styleUrl: './education-page.component.scss'
})
export class EducationPageComponent {
  @Input() character!: Character;
    TRAINING_TYPE_LABEL = TRAINING_TYPE_LABEL;
    DIFFICULTY_LABEL = DIFFICULTY_LABEL;
    TRAINING_STATUS_LABEL = TRAINING_STATUS_LABEL;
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
        category: 'Intereses Profesionales',
        items: careerInterests,
      });
    }

    if (longTermGoals.length > 0) {
      groups.push({
        category: 'Metas a Largo Plazo',
        items: longTermGoals,
      });
    }

    if (shortTermGoals.length > 0) {
      groups.push({
        category: 'Metas Inmediatas',
        items: shortTermGoals,
      });
    }

    return groups;
  }
  getInterestLabel(interestKey: string): string {
    const labels: { [key: string]: string } = {
      // Intereses profesionales
      technology: 'Tecnología',
      health: 'Salud',
      construction: 'Construcción',
      business: 'Negocios',
      creative: 'Creativo',
      social: 'Social',
      science: 'Ciencia',
      hospitality: 'Hostelería',

      // Metas a largo plazo
      stable_career: 'Carrera estable',
      own_business: 'Negocio propio',
      travel: 'Viajar',
      family: 'Formar familia',
      contribute: 'Contribuir a sociedad',
      recognition: 'Reconocimiento profesional',
      work_life_balance: 'Equilibrio vida-trabajo',
      financial_independence: 'Independencia financiera',

      // Metas inmediatas
      finish_studies: 'Terminar estudios',
      learn_skill: 'Aprender habilidad',
      first_job: 'Primer trabajo',
      save_money: 'Ahorrar dinero',
      improve_grades: 'Mejorar notas',
      new_friends: 'Nuevos amigos',
      extracurricular: 'Actividades extra',
      future_decisions: 'Decisiones futuras',
    };
    return labels[interestKey] || interestKey.replace('_', ' ');
  }
}
