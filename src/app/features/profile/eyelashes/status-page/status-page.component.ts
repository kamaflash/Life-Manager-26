import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { Character } from '../../../../core/interfaces';

@Component({
  selector: 'app-status-page',
  imports: [CommonModule],
  templateUrl: './status-page.component.html',
  styleUrl: './status-page.component.scss'
})
export class StatusPageComponent {
  @Input() character?: Character;

  getSecondaryStats() {
    if (!this.character || !this.character.stats) {
      return [];
    }

    const { energy = 0, happiness = 0, stress = 0, health = 0 } = this.character.stats;
    return [
      { label: 'Energía', value: energy },
      { label: 'Felicidad', value: happiness },
      { label: 'Estrés', value: stress },
      { label: 'Salud', value: health },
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
      { label: 'Inteligencia', value: intelligence },
      { label: 'Carisma', value: charisma },
      { label: 'Creatividad', value: creativity },
      { label: 'Resiliencia', value: resilience },
      { label: 'Finanzas', value: finances },
    ];
  }
}
