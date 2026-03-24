import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';
import { TranslatePipe } from '../../../../core/pipes/translate.pipe';
import { I18nService } from '../../../../core/services/i18n.service';

@Component({
  selector: 'app-status-page',
  imports: [CommonModule, TranslatePipe],
  templateUrl: './status-page.component.html',
  styleUrl: './status-page.component.scss'
})
export class StatusPageComponent {
  @Input() character?: Character;

  constructor(private translateService: I18nService) {}

  getSecondaryStats() {
    if (!this.character || !this.character.stats) {
      return [];
    }

    const { energy = 0, happiness = 0, stress = 0, health = 0 } = this.character.stats;
    return [
      { label: this.translateService.translate('profile.energy'), value: energy },
      { label: this.translateService.translate('profile.happiness'), value: happiness },
      { label: this.translateService.translate('profile.stress'), value: stress },
      { label: this.translateService.translate('profile.health'), value: health },
    ];
  }

  getStatColorClass(value: number): string {
    if (value >= 70) return 'theme-status-good-text';
    if (value >= 40) return 'theme-status-warning-text';
    return 'theme-status-bad-text';
  }

  getMainStats() {
    if (!this.character || !this.character.stats) {
      return [];
    }

    const {
      intelligence = 0,
      charisma = 0,
      creativity = 0,
      resilience = 0,
      finances = 0,
    } = this.character.stats;

    return [
      { label: this.translateService.translate('profile.intelligence'), value: intelligence },
      { label: this.translateService.translate('profile.charisma'), value: charisma },
      { label: this.translateService.translate('profile.creativity'), value: creativity },
      { label: this.translateService.translate('profile.resilience'), value: resilience },
      { label: this.translateService.translate('profile.finances'), value: finances },
    ];
  }
}
