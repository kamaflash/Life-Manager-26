import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'daysweek',
  standalone: true,
})
export class DaysweekPipe implements PipeTransform {
  private dias: string[] = [
    'days.sunday',
    'days.monday',
    'days.tuesday',
    'days.wednesday',
    'days.thursday',
    'days.friday',
    'days.saturday',
  ];

  transform(value: Date | string | number | null): string {
    if (!value) return '';

    const date = new Date(value);
    if (isNaN(date.getTime())) return '';

    const dayOfWeek = date.getDay(); // 0 = domingo, 1 = lunes, ...
    return this.dias[dayOfWeek];
  }
}
