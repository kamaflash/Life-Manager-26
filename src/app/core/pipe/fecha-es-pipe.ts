import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'fechaEs',
  standalone: true,
})
export class FechaEsPipe implements PipeTransform {
  private meses: string[] = [
    'enero',
    'febrero',
    'marzo',
    'abril',
    'mayo',
    'junio',
    'julio',
    'agosto',
    'septiembre',
    'octubre',
    'noviembre',
    'diciembre',
  ];

  transform(value: Date | string | number | null): string {
    if (!value) return '';

    const date = new Date(value);
    if (isNaN(date.getTime())) return '';

    const day = date.getDate().toString().padStart(2, '0');
    const monthIndex = date.getMonth();
    const monthName = this.meses[monthIndex];
    const year = date.getFullYear().toString(); // últimos dos dígitos

    return `${day} de ${monthName} de ${year}`;
  }
}
