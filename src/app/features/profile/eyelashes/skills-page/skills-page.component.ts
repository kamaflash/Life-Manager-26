import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';

@Component({
  selector: 'app-skills-page',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './skills-page.component.html',
  styleUrl: './skills-page.component.scss'
})
export class SkillsPageComponent {
  @Input() character!: Character;

  constructor(private i18nService: I18nService) {}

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
      math_logic: this.i18nService.translate('profile.mathLogic'),
      creativity: this.i18nService.translate('profile.creativity'),
      responsibility: this.i18nService.translate('profile.responsibility'),
      basic_computer: this.i18nService.translate('profile.basicComputer'),
      basic_programming: this.i18nService.translate('profile.basicProgramming'),
      verbal_communication: this.i18nService.translate('profile.verbalCommunication'),
      teamwork: this.i18nService.translate('profile.teamwork'),
      adaptability: this.i18nService.translate('profile.adaptability'),
      leadership: this.i18nService.translate('profile.leadership'),
      problem_solving: this.i18nService.translate('profile.problemSolving'),
      office: this.i18nService.translate('profile.office'),
      graphic_design: this.i18nService.translate('profile.graphicDesign'),
      mechanics: this.i18nService.translate('profile.mechanics'),
      electricity: this.i18nService.translate('profile.electricity'),
      cooking: this.i18nService.translate('profile.cooking'),
      languages: this.i18nService.translate('profile.languages'),
    };

    return labels[skillKey] || skillKey.replace(/_/g, ' ').toUpperCase();
  }
}
