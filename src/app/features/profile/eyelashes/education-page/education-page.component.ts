import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { DIFFICULTY_LABEL, TRAINING_STATUS_LABEL, TRAINING_TYPE_LABEL } from '../../../../core/constantes';
import { ModalComponent } from "../../../../shared/modal/modal.component";
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
const endpoint = environment.baseUrlSpring ;

@Component({
  selector: 'app-education-page',
  imports: [CommonModule, ModalComponent],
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

    constructor(private baseService: BaseService) {}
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
    'COURSE': 'Curso',
    'DEGREE': 'Grado',
    'MASTER': 'Máster',
    'CERTIFICATION': 'Certificación',
    'WORKSHOP': 'Taller',
    'VOCATIONAL_TRAINING': 'Formación Profesional',
    'HIGH_SCHOOL': 'Bachillerato'
  };
  return map[type] || type; // Si no está mapeado, devuelve el valor original
}

getFormationTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'VOCATIONAL_TRAINING': 'Formación Profesional',
    'UNIVERSITY_DEGREE': 'Grado Universitario',
    'BOOTCAMP': 'Bootcamp',
    'COURSE': 'Curso',
    'WORKSHOP': 'Taller',
    'CERTIFICATION': 'Certificación'
  };
  return map[type] || type;
}

getDifficultyLabel(difficulty: string): string {
  const map: Record<string, string> = {
    'BASIC': 'Básico',
    'INTERMEDIATE': 'Intermedio',
    'ADVANCED': 'Avanzado',
    'EXPERT': 'Experto'
  };
  return map[difficulty] || difficulty;
}

getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    'AVAILABLE': 'Disponible',
    'IN_PROGRESS': 'En progreso',
    'COMPLETED': 'Completado',
    'FAILED': 'Fallido'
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
    'MONDAY': 'L',
    'TUESDAY': 'M',
    'WEDNESDAY': 'X',
    'THURSDAY': 'J',
    'FRIDAY': 'V',
    'SATURDAY': 'S',
    'SUNDAY': 'D'
  };
  return days.map(day => map[day] || day).join(', ');
}
}
