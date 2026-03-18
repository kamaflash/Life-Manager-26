import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';

@Component({
  selector: 'app-skills-page',
  imports: [CommonModule],
  templateUrl: './skills-page.component.html',
  styleUrl: './skills-page.component.scss'
})
export class SkillsPageComponent {
  @Input() character!: Character;

  getSkillsArray() {
    return Object.values(this.character.skills);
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
      languages: 'translate',
    };
    return icons[skillKey] || 'psychology';
  }
  getSkillLabel(skillKey: string | null | undefined): string {
    if (!skillKey) {
      return '—';
    }

    const labels: { [key: string]: string } = {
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

    return labels[skillKey] || skillKey.replace(/_/g, ' ').toUpperCase();
  }
}
