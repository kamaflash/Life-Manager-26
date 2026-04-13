import { CommonModule } from '@angular/common';
import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { I18nService } from '../../../../../core/services/i18n.service';
import { TranslatePipe } from '../../../../../core/pipes';

interface Skill {
  keyValue: string;
  level: number;
  xp: number;
  locked: boolean;
}

@Component({
  selector: 'app-skill-detail',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './skill-detail.component.html',
  styleUrl: './skill-detail.component.scss',
})
export class SkillDetailComponent implements OnInit {
  @Input() skill!: Skill;
  @Output() back = new EventEmitter<boolean>();

  constructor(private i18nService: I18nService) {}

  ngOnInit(): void {}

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
      basic_programming: this.i18nService.translate(
        'profile.skills.basic_programming',
      ),
      logic_thinking: this.i18nService.translate(
        'profile.skills.logic_thinking',
      ),
      web_design: this.i18nService.translate('profile.skills.web_design'),
      frontend_development: this.i18nService.translate(
        'profile.skills.frontend_development',
      ),
      data_analysis: this.i18nService.translate('profile.skills.data_analysis'),
      statistics: this.i18nService.translate('profile.skills.statistics'),
      python_basics: this.i18nService.translate('profile.skills.python_basics'),
      cybersecurity_basics: this.i18nService.translate(
        'profile.skills.cybersecurity_basics',
      ),
      network_safety: this.i18nService.translate(
        'profile.skills.network_safety',
      ),
      react: this.i18nService.translate('profile.skills.react'),
      angular: this.i18nService.translate('profile.skills.angular'),
      devops_basics: this.i18nService.translate('profile.skills.devops_basics'),
      ci_cd: this.i18nService.translate('profile.skills.ci_cd'),
      automation: this.i18nService.translate('profile.skills.automation'),
      cloud_basics: this.i18nService.translate('profile.skills.cloud_basics'),
      aws: this.i18nService.translate('profile.skills.aws'),
      azure: this.i18nService.translate('profile.skills.azure'),
      google_cloud: this.i18nService.translate('profile.skills.google_cloud'),
      ai_basics: this.i18nService.translate('profile.skills.ai_basics'),
      machine_learning: this.i18nService.translate(
        'profile.skills.machine_learning',
      ),
      python_advanced: this.i18nService.translate(
        'profile.skills.python_advanced',
      ),
      java_advanced: this.i18nService.translate('profile.skills.java_advanced'),
      object_oriented_design: this.i18nService.translate(
        'profile.skills.object_oriented_design',
      ),
      web_security: this.i18nService.translate('profile.skills.web_security'),
      big_data: this.i18nService.translate('profile.skills.big_data'),
      sql: this.i18nService.translate('profile.skills.sql'),
      mobile_development: this.i18nService.translate(
        'profile.skills.mobile_development',
      ),
      react_native: this.i18nService.translate('profile.skills.react_native'),
      flutter: this.i18nService.translate('profile.skills.flutter'),
      robotics: this.i18nService.translate('profile.skills.robotics'),
      physics_applied: this.i18nService.translate(
        'profile.skills.physics_applied',
      ),
      math_logic: this.i18nService.translate('profile.mathLogic'),
      creativity: this.i18nService.translate('profile.creativity'),
      responsibility: this.i18nService.translate('profile.responsibility'),
      basic_computer: this.i18nService.translate('profile.basicComputer'),
      verbal_communication: this.i18nService.translate(
        'profile.verbalCommunication',
      ),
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
    return (
      labels[skillKey] ||
      skillKey.replace(/_/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())
    );
  }

  getSkillProgress(): number {
    const xpNeeded = this.skill.level * 100;
    return Math.min(100, Math.round((this.skill.xp / xpNeeded) * 100));
  }

  onGoBack(): void {
    this.back.emit(false);
  }

  getSkillDescription(skillKey: string): string {
    // ✅ Usar la clave correcta: profile.skills.desc_basic_computer
    const translation = this.i18nService.translate(
      `profile.skills.desc_${skillKey}`,
    );
    // Si la traducción no existe, devuelve un texto por defecto
    if (translation === `profile.skills.desc_${skillKey}`) {
      return 'Habilidad que mejora tu rendimiento en áreas relacionadas.';
    }
    return translation;
  }

  getSkillAdvice(skillKey: string): string {
    // ✅ Usar la clave correcta: profile.skills.advice_basic_computer
    const translation = this.i18nService.translate(
      `profile.skills.advice_${skillKey}`,
    );
    if (translation === `profile.skills.advice_${skillKey}`) {
      return 'mejorar tu rendimiento profesional';
    }
    return translation;
  }
}
