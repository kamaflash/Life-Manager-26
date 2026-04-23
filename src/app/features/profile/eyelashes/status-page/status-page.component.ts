import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';

interface StatItem {
  label: string;
  value: number;
  key: string;
}

@Component({
  selector: 'app-status-page',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './status-page.component.html',
  styleUrl: './status-page.component.scss',
})
export class StatusPageComponent {
  @Input() character?: Character;

  constructor(private i18nService: I18nService) {}

  getOverallLevel(): number {
    return this.character?.level || 1; // Aquí podrías implementar una fórmula más compleja basada en la suma de stats y XP
  }

  getTotalXp(): number {
    return (this.character?.xpAcademy || 0) + (this.character?.xpJobs || 0);
  }

  getWellnessScore(): number {
    const stats = this.character?.stats;
    if (!stats) return 0;
    const wellness = (stats.health + stats.energy + stats.happiness + (100 - stats.stress)) / 4;
    return Math.floor(Math.max(0, Math.min(100, wellness)));
  }

  getWellnessColor(): string {
    const score = this.getWellnessScore();
    if (score >= 70) return 'var(--status-good)';
    if (score >= 40) return 'var(--status-warning)';
    return 'var(--status-bad)';
  }

  getCharacterClass(): string {
    const totalXp = this.getTotalXp();
    if (totalXp < 100) return 'Novato';
    if (totalXp < 500) return 'Aprendiz';
    if (totalXp < 1000) return 'Profesional';
    if (totalXp < 2000) return 'Experto';
    return 'Maestro';
  }

  getAttributes(): StatItem[] {
    const stats = this.character?.stats;
    if (!stats) return [];
    return [
      { label: this.i18nService.translate('profile.intelligence'), value: stats.intelligence ?? 0, key: 'intelligence' },
      { label: this.i18nService.translate('profile.charisma'), value: stats.charisma ?? 0, key: 'charisma' },
      { label: this.i18nService.translate('profile.creativity'), value: stats.creativity ?? 0, key: 'creativity' },
      { label: this.i18nService.translate('profile.resilience'), value: stats.resilience ?? 0, key: 'resilience' },
      { label: this.i18nService.translate('profile.finances'), value: stats.finances ?? 0, key: 'finances' },
    ];
  }

  getVitalStats(): StatItem[] {
    const stats = this.character?.stats;
    if (!stats) return [];
    return [
      { label: this.i18nService.translate('profile.health'), value: stats.health ?? 0, key: 'health' },
      { label: this.i18nService.translate('profile.energy'), value: stats.energy ?? 0, key: 'energy' },
      { label: this.i18nService.translate('profile.happiness'), value: stats.happiness ?? 0, key: 'happiness' },
      { label: this.i18nService.translate('profile.stress'), value: stats.stress ?? 0, key: 'stress' },
    ];
  }

  getTopSkills(): { label: string; value: number }[] {
    const skills = this.character?.skills;
    if (!skills || Object.keys(skills).length === 0) return [];

    return Object.entries(skills)
      .map(([key, skill]: [string, any]) => ({
        label: this.i18nService.translate(`profile.skills.${key}`) || key,
        value: skill.level || 0
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  }

  getCurrentMood(): string {
    const stats = this.character?.stats;
    if (!stats) return 'NEUTRAL';
    if (stats.happiness > 80 && stats.stress < 20) return 'ECSTATIC';
    if (stats.happiness > 70 && stats.stress < 30) return 'HAPPY';
    if (stats.happiness > 50 && stats.stress < 50) return 'CONTENT';
    if (stats.stress > 70) return 'STRESSED';
    if (stats.happiness < 30) return 'DEPRESSED';
    if (stats.energy < 20) return 'TIRED';
    return 'NEUTRAL';
  }

  getMoodIcon(): string {
    const mood = this.getCurrentMood();
    const icons: Record<string, string> = {
      'ECSTATIC': 'sentiment_very_satisfied',
      'HAPPY': 'sentiment_satisfied',
      'CONTENT': 'sentiment_neutral',
      'NEUTRAL': 'sentiment_neutral',
      'STRESSED': 'sentiment_dissatisfied',
      'DEPRESSED': 'sentiment_very_dissatisfied',
      'TIRED': 'bedtime',
    };
    return icons[mood] || 'help';
  }

  getMoodBadgeClass(): string {
    const mood = this.getCurrentMood();
    const classes: Record<string, string> = {
      'ECSTATIC': 'theme-status-excellent',
      'HAPPY': 'theme-status-good',
      'CONTENT': 'theme-status-info',
      'NEUTRAL': 'theme-status-info',
      'STRESSED': 'theme-status-warning',
      'DEPRESSED': 'theme-status-bad',
      'TIRED': 'theme-status-warning',
    };
    return classes[mood] || 'theme-status-info';
  }

  getStatColorClass(value: number): string {
    if (value >= 70) return 'theme-status-excellent-text';
    if (value >= 40) return 'theme-status-good-text';
    if (value >= 20) return 'theme-status-warning-text';
    return 'theme-status-bad-text';
  }

  getVitalColorClass(key: string, value: number): string {
    if (key === 'stress') {
      if (value <= 30) return 'theme-status-good-text';
      if (value <= 60) return 'theme-status-warning-text';
      return 'theme-status-bad-text';
    }
    return this.getStatColorClass(value);
  }

  getProgressClass(statName: string, value: number): string {
  switch(statName) {
    case 'health':
      if (value >= 70) return 'theme-progress-good';
      if (value >= 40) return 'theme-progress-warning';
      return 'theme-progress-bad';
    case 'energy':
      if (value >= 70) return 'theme-progress-good';
      if (value >= 40) return 'theme-progress-warning';
      return 'theme-progress-bad';
    case 'happiness':
      if (value >= 70) return 'theme-progress-excellent';
      if (value >= 40) return 'theme-progress-good';
      if (value >= 20) return 'theme-progress-warning';
      return 'theme-progress-bad';
    case 'stress':
      if (value <= 30) return 'theme-progress-good';
      if (value <= 60) return 'theme-progress-warning';
      return 'theme-progress-bad';
    default:
      if (value >= 70) return 'theme-progress-excellent';
      if (value >= 40) return 'theme-progress-good';
      if (value >= 20) return 'theme-progress-warning';
      return 'theme-progress-bad';
  }
}
}
