import { CommonModule } from '@angular/common';
import { Component, Input } from '@angular/core';
import { JobOffer } from '../../../../shared/sidebar/components/info-modal/job-offer-card/job-offer-card.component';
import { Character } from '../../../../core/interfaces';

@Component({
  selector: 'app-work-page',
  imports: [CommonModule],
  templateUrl: './work-page.component.html',
  styleUrl: './work-page.component.scss'
})
export class WorkPageComponent {
  @Input() character!: Character;

getJobs(): JobOffer[] {
    console.log(this.character?.jobs[0] || []);
    let rr: JobOffer[] = [];
    if (this.character?.jobs[0]) {
      rr.push(this.character?.jobs[0]);
      return rr;
    }
    return rr;
  }
  formatContractType(type: string): string {
    const map: { [key: string]: string } = {
      FULL_TIME: 'Jornada completa',
      PART_TIME: 'Media jornada',
      CONTRACT: 'Contrato',
      INTERNSHIP: 'Prácticas',
      FREELANCE: 'Freelance',
    };
    return map[type] || type.replace('_', ' ').toLowerCase();
  }
  formatCurrency(amount: number): string {
    return new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  }
  formatWorkModality(modality: string): string {
    const map: { [key: string]: string } = {
      REMOTE: 'Remoto',
      HYBRID: 'Híbrido',
      ONSITE: 'Presencial',
    };
    return map[modality] || modality;
  }
  formatEducationLevel(level: string): string {
    const map: { [key: string]: string } = {
      HIGH_SCHOOL: 'Secundaria',
      BACHELOR: 'Grado',
      MASTER: 'Máster',
      PHD: 'Doctorado',
      NONE: 'Sin requerimiento',
    };
    return map[level] || level;
  }
}
