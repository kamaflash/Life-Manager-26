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
  @Input() character!: Character;

getSecondaryStats() {
    const { energy, happiness, stress, health } = this.character.stats;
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
    const { intelligence, charisma, creativity, resilience, finances } =
      this.character.stats;
    return [
      { label: 'Inteligencia', value: intelligence },
      { label: 'Carisma', value: charisma },
      { label: 'Creatividad', value: creativity },
      { label: 'Resiliencia', value: resilience },
      { label: 'Finanzas', value: finances },

    ];
  }
}
