import { UserService } from './../../../../../models/services/users/users.service';
import { BaseService } from './../../../../../models/services/base/base-service.service';
import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { environment } from '../../../../../../enviroments/environment';
import { CommonModule } from '@angular/common';

const endpoint = environment.baseUrlSpring ;


@Component({
  selector: 'app-admin-education',
  imports: [CommonModule],
  templateUrl: './admin-education.component.html',
  styleUrl: './admin-education.component.scss',
})
export class AdminEducationComponent {
  trainingId: number | null = null;
  training:any ;
  formation:any ;
  exams:any[] = [];
  constructor(
    private route: ActivatedRoute,
    private baseService: BaseService,
    private userService: UserService,
  ) {}

  ngOnInit() {
    this.trainingId = Number(this.route.snapshot.paramMap.get('trainingId'));
    const url: string = `${endpoint}trainer/${this.trainingId}`;
    this.baseService.getItems(url).subscribe(
      (response:any) => {
        console.log('Detalles de la formación:', response);
        this.training = response.trainning;
        this.formation = response.formationDto;
        this.getExam(this.formation.id);
      },
      (error) => {
        console.error('Error al obtener detalles de la formación:', error);
      }
    );

  }

    getStatusClass(status: string): string {
    switch(status) {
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
      'VOCATIONAL_TRAINING': 'Formación Profesional',
      'UNIVERSITY': 'Universitaria',
      'COURSE': 'Curso',
      'WORKSHOP': 'Taller'
    };
    return types[type] || type.replace('_', ' ').toLowerCase();
  }

  formatSkillName(skill: string): string {
    return skill.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
  }

  onExams(): void {
    console.log('Abrir exámenes de formación:', this.trainingId);
  }

  onStudy(): void {
    console.log('Estudiar formación:', this.trainingId);
  }

  onStartTraining(): void {
    console.log('Iniciar formación:', this.trainingId);
  }

  onGoBack(): void {
    window.history.back();
  }

  getExam(formationId: number) {
    const url: string = `${endpoint}exams/formation/${formationId}`;
    this.baseService.getItems(url).subscribe(
      (response:any) => {
        this.exams = response;
        console.log('Detalles del examen:', response);
      },
      (error) => {
        console.error('Error al obtener detalles del examen:', error);
      }
    );
  }
}
