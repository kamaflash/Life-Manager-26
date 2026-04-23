import { Component, Input, OnInit } from '@angular/core';
import { Character, FormConfig } from '../../../../core/interfaces';
import { CommonModule } from '@angular/common';
import { ModalComponent } from '../../../../shared/modal/modal.component';
import { FormDynamicComponent } from '../../../../shared/form-dynamic/form-dynamic.component';
import { environment } from '../../../../../enviroments/environment';
import { Router } from '@angular/router';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { I18nService } from '../../../../core/services/i18n.service';
import { TranslatePipe } from '../../../../core/pipes';

const endpoint = environment.baseUrlSpring + 'characters/';

@Component({
  selector: 'app-summary-page',
  imports: [CommonModule, ModalComponent, FormDynamicComponent, TranslatePipe],
  templateUrl: './summary-page.component.html',
  styleUrl: './summary-page.component.scss',
})
export class SummaryPageComponent implements OnInit {
  @Input() character!: Character;
  showModal = false;
  activeTab = 'summary';
  isLoading = false;
  initialData = {};

  characterConfig: FormConfig = {
    sections: [
      {
        fields: [
          {
            name: 'name',
            label: 'Nombre completo',
            type: 'text',
            icon: 'badge',
            placeholder: 'Ej: Carlos Rodríguez Pérez',
            required: true,
            fullWidth: true,
            max: 50,
          },
          {
            name: 'button',
            label: 'Aceptar',
            type: 'submit-button',
          },
        ],
      },
    ],
    columns: 2,
    showProgress: false,
    currentStep: 1,
    totalSteps: 9,
    showSocialLogin: false,
  };

  constructor(
    private router: Router,
    private userService: UserService,
    private baseService: BaseService,
    private translateService: I18nService,
  ) {}

  ngOnInit(): void {}

  getCharacterEmoji(character: Character): string {
    const emojiMap: Record<string, string> = {
      male: '👨',
      female: '👩',
      nonbinary: '🧑',
      unspecified: '😊',
    };
    return emojiMap[character.gender] || '👤';
  }

  getGenderLabel(gender: string): string {
    const labels: Record<string, string> = {
      male: 'Hombre',
      female: 'Mujer',
      nonbinary: 'No binario',
      unspecified: 'Prefiero no decirlo',
    };
    return labels[gender] || gender;
  }

  getStatusBadgeClass(status: string): string {
    switch (status) {
      case 'IN_PROGRESS':
        return 'theme-status-info';
      case 'COMPLETED':
        return 'theme-status-good';
      case 'FAILED':
        return 'theme-status-bad';
      default:
        return 'theme-status-warning';
    }
  }

  getSkillProgress(skill: any): number {
    const xpNeeded = skill.level * 100;
    return (skill.xp / xpNeeded) * 100;
  }

  editCharacter(): void {
    this.showModal = true;
  }

  setActiveTab(tabId: string): void {
    this.activeTab = tabId;
    // Navegar a la ruta correspondiente según la pestaña
    switch (tabId) {
      case 'education':
        this.router.navigate(['/profile/education']);
        break;
      case 'skills':
        this.router.navigate(['/profile/skills']);
        break;
      case 'finances':
        this.router.navigate(['/profile/finances']);
        break;
    }
  }

  goToEducation(): void {
    this.router.navigate(['/profile/education']);
  }

  goToSkills(): void {
    this.router.navigate(['/profile/skills']);
  }

  goToFinances(): void {
    this.router.navigate(['/profile/finances']);
  }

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
    const labels: Record<string, string> = {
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
    return labels[interestKey] || interestKey.replace(/_/g, ' ');
  }

  getSkillsArray() {
    if (!this.character.skills) return [];
    return Object.values(this.character.skills);
  }

  getTopSkills(limit: number): any[] {
    const skills = this.getSkillsArray();
    if (!skills || skills.length === 0) return [];
    return skills
      .filter((s) => !s.locked)
      .sort((a, b) => b.level - a.level)
      .slice(0, limit);
  }

  getSkillIcon(skillKey: string): string {
    const icons: Record<string, string> = {
      math_logic: 'calculate',
      creativity: 'palette',
      responsibility: 'assignment_turned_in',
      basic_computer: 'computer',
      basic_programming: 'code',
      verbal_communication: 'record_voice_over',
      teamwork: 'group',
      adaptability: 'sync',
      leadership: 'star',
      problem_solving: 'psychology',
      office: 'description',
      graphic_design: 'brush',
      mechanics: 'build',
      electricity: 'bolt',
      cooking: 'restaurant',
      languages: 'translate',
    };
    return icons[skillKey] || 'psychology';
  }

  getSkillLabel(skillKey: string | null | undefined): string {
    if (!skillKey) return '—';

    const labels: Record<string, string> = {
      math_logic: 'Matemáticas y Lógica',
      creativity: 'Creatividad',
      responsibility: 'Responsibilidad',
      basic_computer: 'Informática Básica',
      basic_programming: 'Programación Básica',
      verbal_communication: 'Comunicación Verbal',
      teamwork: 'Trabajo en Equipo',
      adaptability: 'Adaptabilidad',
      leadership: 'Liderazgo',
      problem_solving: 'Resolución de Problemas',
      office: 'Ofimática',
      graphic_design: 'Diseño Gráfico',
      mechanics: 'Mecánica',
      electricity: 'Electricidad',
      cooking: 'Cocina',
      languages: 'Idiomas',
    };
    return (
      labels[skillKey] ||
      skillKey.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    );
  }

  onFormSubmit(data: any): void {
    this.isLoading = true;
    const url: string = endpoint + this.userService.user?.persons.id;
    const name = data.name;
    this.baseService.putItem(url, { name }).subscribe((resp: any) => {
      this.character = resp;
      this.userService.reloadData();
      setTimeout(() => {
        this.isLoading = false;
        this.showModal = false;
      }, 3000);
    });
  }

  closedModal() {
    this.userService.reloadData();
    this.showModal = false;
  }


}
