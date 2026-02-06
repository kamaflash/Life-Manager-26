import { CommonModule } from '@angular/common';
import { Component, Input, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../models/services/users/users.service';
interface Character {
  id: string;
  name: string;
  age: number;
  gender: string;
  stats: {
    intelligence: number;
    charisma: number;
    creativity: number;
    resilience: number;
    health: number;
    energy: number;
    happiness: number;
    stress: number;
    finances: number;
  };
  skills: {
    [keyValue: string]: {
      keyValue: string;
      level: number;
      xp: number;
      locked: boolean;
    };
  };
  interests: string[];
  education: Array<{
    id: string;
    institution: string;
    courseName: string;
    type: string;
    level: string;
    performance: number;
    startDate: string;
    completed: boolean;
  }>;
  createdAt: string;
  updatedAt: string;
}
@Component({
  selector: 'app-profile',
  imports: [CommonModule],
  templateUrl: './profile.component.html',
  styleUrl: './profile.component.scss'
})
export class ProfileComponent implements OnInit {
  @Input() character!: Character;

  constructor(private router: Router, private userService:UserService) {}

  ngOnInit(): void {
    // Si no hay character de entrada, cargar desde localStorage o servicio
    if (!this.character) {
      this.loadCharacter();
    }
  }

  // Métodos de utilidad para datos
  getCharacterEmoji(character: Character): string {
    const emojiMap: { [key: string]: string } = {
      male: '👨',
      female: '👩',
      nonbinary: '🧑',
      unspecified: '😊'
    };
    return emojiMap[character.gender] || '👤';
  }

  getGenderLabel(gender: string): string {
    const labels: { [key: string]: string } = {
      male: 'Hombre',
      female: 'Mujer',
      nonbinary: 'No binario',
      unspecified: 'Prefiero no decirlo'
    };
    return labels[gender] || gender;
  }

  getMainStats() {
    const { intelligence, charisma, creativity, resilience, health } = this.character.stats;
    return [
      { label: 'Inteligencia', value: intelligence },
      { label: 'Carisma', value: charisma },
      { label: 'Creatividad', value: creativity },
      { label: 'Resiliencia', value: resilience },
      { label: 'Salud', value: health }
    ];
  }

  getSecondaryStats() {
    const { energy, happiness, stress, finances } = this.character.stats;
    return [
      { label: 'Energía', value: energy },
      { label: 'Felicidad', value: happiness },
      { label: 'Estrés', value: stress },
      { label: 'Finanzas', value: finances }
    ];
  }

  getStatColorClass(value: number): string {
    if (value >= 70) return 'theme-status-good-text';
    if (value >= 40) return 'theme-status-warning-text';
    return 'theme-status-bad-text';
  }

  getSkillsArray() {
    return Object.values(this.character.skills);
  }

  getSkillLabel(skillKey: string | null | undefined): string {
  if (!skillKey) {
    return '—'; // o 'SIN DEFINIR', o ''
  }

  const labels: { [key: string]: string } = {
    math_logic: 'Matemáticas y Lógica',
    creativity: 'Creatividad',
    responsibility: 'Responsabilidad',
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
    skillKey.replace(/_/g, ' ').toUpperCase()
  );
}


  getSkillIcon(skillKey: string): string {
    const icons: { [key: string]: string } = {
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
      languages: 'translate'
    };
    return icons[skillKey] || 'psychology';
  }

  getInterestGroups() {
    const careerInterests = this.character.interests.filter(interest =>
      ['technology', 'health', 'construction', 'business', 'creative',
       'social', 'science', 'hospitality'].includes(interest)
    );

    const longTermGoals = this.character.interests.filter(interest =>
      ['stable_career', 'own_business', 'travel', 'family',
       'contribute', 'recognition', 'work_life_balance', 'financial_independence'].includes(interest)
    );

    const shortTermGoals = this.character.interests.filter(interest =>
      ['finish_studies', 'learn_skill', 'first_job', 'save_money',
       'improve_grades', 'new_friends', 'extracurricular', 'future_decisions'].includes(interest)
    );

    const groups = [];

    if (careerInterests.length > 0) {
      groups.push({
        category: 'Intereses Profesionales',
        items: careerInterests
      });
    }

    if (longTermGoals.length > 0) {
      groups.push({
        category: 'Metas a Largo Plazo',
        items: longTermGoals
      });
    }

    if (shortTermGoals.length > 0) {
      groups.push({
        category: 'Metas Inmediatas',
        items: shortTermGoals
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
      future_decisions: 'Decisiones futuras'
    };
    return labels[interestKey] || interestKey.replace('_', ' ');
  }

  getEducationTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      high_school: 'Secundaria',
      vocational_training: 'Formación Profesional',
      not_studying: 'Sin estudiar',
      university: 'Universidad'
    };
    return labels[type] || type;
  }

  // Métodos de cálculo
  getTotalSkills(): number {
    return Object.keys(this.character.skills).length;
  }

  getUnlockedSkills(): number {
    return Object.values(this.character.skills).filter(skill => !skill.locked).length;
  }

  getAverageSkillLevel(): number {
    const skills = Object.values(this.character.skills);
    if (skills.length === 0) return 0;
    const total = skills.reduce((sum, skill) => sum + skill.level, 0);
    return Math.round(total / skills.length);
  }

  getTotalXP(): number {
    return Object.values(this.character.skills).reduce((sum, skill) => sum + skill.xp, 0);
  }

  calculateEducationalPotential(): number {
    // Basado en educación actual y estadísticas de inteligencia
    const educationScore = this.character.education.length > 0 ? 2 : 1;
    const intelligenceScore = Math.floor(this.character.stats.intelligence / 33);
    return Math.min(educationScore + intelligenceScore, 3);
  }

  calculateFinancialCapacity(): number {
    // Basado en finanzas y habilidades relevantes
    const financeScore = Math.floor(this.character.stats.finances / 33);
    const hasBusinessSkills = Object.keys(this.character.skills).some(skill =>
      ['math_logic', 'responsibility'].includes(skill)
    );
    const skillBonus = hasBusinessSkills ? 1 : 0;
    return Math.min(financeScore + skillBonus, 3);
  }

  calculateCareerCompatibility(): number {
    // Puntuación de 1-10 basada en alineación de habilidades, educación e intereses
    let score = 5; // Puntuación base

    // Bonus por habilidades relevantes
    const relevantSkills = Object.keys(this.character.skills).filter(skill =>
      !['basic_computer', 'basic_programming'].includes(skill)
    ).length;
    score += Math.min(relevantSkills, 3);

    // Bonus por educación en curso
    if (this.character.education.length > 0) score += 2;

    // Penalización si no hay intereses profesionales definidos
    const hasCareerInterests = this.character.interests.some(interest =>
      ['technology', 'health', 'construction', 'business', 'creative',
       'social', 'science', 'hospitality'].includes(interest)
    );
    if (!hasCareerInterests) score -= 2;

    return Math.min(Math.max(score, 1), 10);
  }

  // Métodos de utilidad
  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  }

  // Métodos de navegación y acciones
  goBack(): void {
    this.router.navigate(['/characters']);
  }

  editCharacter(): void {
    this.router.navigate(['/character/edit', this.character.id]);
  }

  startGame(): void {
    this.router.navigate(['/game/start'], {
      queryParams: { characterId: this.character.id }
    });
  }

  viewChallenges(): void {
    this.router.navigate(['/challenges'], {
      queryParams: { characterId: this.character.id }
    });
  }

  shareCharacter(): void {
    // Lógica para compartir personaje
    console.log('Compartiendo personaje:', this.character.id);
    // Implementar lógica real aquí
  }

  saveCharacter(): void {
    // Lógica para guardar/exportar personaje
    console.log('Guardando personaje:', this.character.id);
    // Implementar lógica real aquí
  }

  loadCharacter(): void {
    // Cargar character desde localStorage o servicio
    this.character = this.userService.user?.persons || null;
  }
}
