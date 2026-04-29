// calendar.component.ts
import { Component, EventEmitter, Input, OnChanges, OnInit, Output, SimpleChanges } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { CalendarEvent } from '../../core/interfaces';
import { UserService } from '../../models/services/users/users.service';
import { FechaEsPipe } from "../../core/pipe/fecha-es-pipe";

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule, FechaEsPipe],
  providers: [DatePipe],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
})
export class CalendarComponent implements OnInit, OnChanges {
  @Input() events: CalendarEvent[] = [];
  @Output() daySelected = new EventEmitter<Date>();
  @Output() eventClicked = new EventEmitter<CalendarEvent>();

  currentDate = new Date();
  currentMonth = 0;
  currentYear = 0;
  daysInMonth = 0;
  firstDayOfMonth = 0;
  calendarDays: Date[] = [];

  weekDays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  toDay: any;
  selectedDay: Date | null = null;

  // Eventos normalizados (con fechas locales)
  normalizedEvents: CalendarEvent[] = [];

  // Próximos eventos
  upcomingEvents: CalendarEvent[] = [];

  constructor(private userService: UserService) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['events']) {
      this.normalizeEventDates();
      this.updateCalendar();
      this.updateUpcomingEvents();
    }
  }

  ngOnInit(): void {
    this.userService.systemChange.subscribe(() => {
      if (this.userService.system.actualityAt)
        this.toDay = new Date(this.userService.system.actualityAt);
      this.currentDate = this.toDay || new Date();
      this.updateCalendar();
      this.updateUpcomingEvents();
    });
  }

  // 👈 Método para normalizar fechas - VERSIÓN SEGURA
  private normalizeEventDates(): void {
    this.normalizedEvents = this.events.map(event => {
      let year: number, month: number, day: number;

      // Obtener la fecha como string de forma segura
      let dateString: string;

      if (typeof event.date === 'string') {
        dateString = event.date;
      } else if (event.date instanceof Date) {
        // Si ya es Date, convertir a string ISO
        dateString = event.date.toISOString();
      } else {
        // Fallback: usar la fecha actual
        console.warn('Fecha inválida para evento:', event);
        return { ...event, date: new Date() };
      }

      // Extraer año, mes, día usando regex seguro
      const dateMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);

      if (dateMatch) {
        year = parseInt(dateMatch[1]);
        month = parseInt(dateMatch[2]) - 1; // Mes 0-indexado
        day = parseInt(dateMatch[3]);
      } else {
        // Si no se puede extraer, intentar con Date
        const fallbackDate = new Date(dateString);
        year = fallbackDate.getFullYear();
        month = fallbackDate.getMonth();
        day = fallbackDate.getDate();
      }

      // Crear fecha LOCAL con el día correcto (medianoche)
      const localDate = new Date(year, month, day, 12, 0, 0); // Usar 12:00 para evitar problemas de zona horaria

      console.log(`📅 Evento "${event.title}": original=${dateString} -> fecha normalizada=${localDate.toLocaleDateString()}`);

      return {
        ...event,
        date: localDate
      };
    });

    console.log('📅 Total eventos normalizados:', this.normalizedEvents.length);

    // Mostrar fechas normalizadas
    if (this.normalizedEvents.length > 0) {
      this.normalizedEvents.forEach(e => {
        const d = e.date as Date;
        console.log(`  - ${e.title}: ${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}`);
      });
    }
  }

  /**
   * Actualiza la lista de próximos eventos
   */
  updateUpcomingEvents(): void {
    const today = this.toDay || new Date();
    today.setHours(0, 0, 0, 0);

    // Filtrar eventos futuros y ordenar por fecha
    this.upcomingEvents = this.normalizedEvents
      .filter(event => {
        const eventDate = event.date as Date;
        eventDate.setHours(0, 0, 0, 0);
        return eventDate >= today;
      })
      .sort((a, b) => {
        const dateA = a.date as Date;
        const dateB = b.date as Date;
        return dateA.getTime() - dateB.getTime();
      })
      .slice(0, 10); // Limitar a 10 eventos

    console.log(`📅 Próximos eventos: ${this.upcomingEvents.length}`);
  }

  updateCalendar(): void {
    this.currentMonth = this.currentDate.getMonth();
    this.currentYear = this.currentDate.getFullYear();

    console.log('📅 Mostrando mes:', this.currentMonth + 1, '/', this.currentYear);

    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    this.firstDayOfMonth = firstDay.getDay();

    this.daysInMonth = new Date(
      this.currentYear,
      this.currentMonth + 1,
      0,
    ).getDate();

    const startOffset = this.firstDayOfMonth === 0 ? 6 : this.firstDayOfMonth - 1;
    const totalDays = 42;
    this.calendarDays = [];
    for (let i = 0; i < totalDays; i++) {
      const dayOffset = i - startOffset;
      const date = new Date(this.currentYear, this.currentMonth, dayOffset + 1);
      this.calendarDays.push(date);
    }
  }

  prevMonth(): void {
    this.currentDate = new Date(this.currentYear, this.currentMonth - 1, 1);
    this.selectedDay = null;
    this.updateCalendar();
  }

  nextMonth(): void {
    this.currentDate = new Date(this.currentYear, this.currentMonth + 1, 1);
    this.selectedDay = null;
    this.updateCalendar();
  }

  isToday(date: Date): boolean {
    const today = this.toDay || new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  }

  isSelected(date: Date): boolean {
    if (!this.selectedDay) return false;
    return (
      date.getDate() === this.selectedDay.getDate() &&
      date.getMonth() === this.selectedDay.getMonth() &&
      date.getFullYear() === this.selectedDay.getFullYear()
    );
  }

  getEventsForDate(date: Date): CalendarEvent[] {
    const filtered = this.normalizedEvents.filter((event) => {
      const eventDate = event.date as Date;
      return eventDate.getDate() === date.getDate() &&
        eventDate.getMonth() === date.getMonth() &&
        eventDate.getFullYear() === date.getFullYear();
    });

    if (filtered.length > 0) {
      console.log(`🎉 ${filtered.length} eventos para el día ${date.getDate()}/${date.getMonth() + 1}:`, filtered.map(e => e.title));
    }

    return filtered;
  }

  onDayClick(date: Date): void {
    this.selectedDay = date;
    this.daySelected.emit(date);
  }

  onEventClick(event: CalendarEvent, $event: MouseEvent): void {
    $event.stopPropagation();
    this.eventClicked.emit(event);
  }

  /**
   * Ver todos los próximos eventos
   */
  viewAllUpcomingEvents(): void {
    // Emitir evento o navegar
    this.daySelected.emit(new Date());
    // O puedes emitir un evento específico
    // this.viewAllEvents.emit();
  }

  /**
   * Formatea la fecha para mostrar
   */
  formatEventDate(date: Date): string {
    return `${date.getDate()} ${this.getMonthAbbreviation(date.getMonth())}`;
  }

  private getMonthAbbreviation(month: number): string {
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    return months[month];
  }

  // Añade esta propiedad después de upcomingEvents
get upcomingEventsFiltered(): CalendarEvent[] {
  if (!this.selectedDay) return [];

  const selectedDate = new Date(this.selectedDay);
  selectedDate.setHours(0, 0, 0, 0);

  // Filtrar eventos que sean después del día seleccionado
  return this.upcomingEvents.filter(event => {
    const eventDate = event.date as Date;
    eventDate.setHours(0, 0, 0, 0);
    return eventDate > selectedDate;
  });
}
}
