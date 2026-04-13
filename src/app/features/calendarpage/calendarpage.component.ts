import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarComponent } from '../../shared/calendar/calendar.component';
import { CalendarEvent } from '../../core/interfaces';

@Component({
  selector: 'app-calendarpage',
  imports: [CommonModule, CalendarComponent],
  templateUrl: './calendarpage.component.html',
  styleUrl: './calendarpage.component.scss',
})
export class CalendarpageComponent {
  // Lista completa de eventos
  calendarEvents: CalendarEvent[] = [
    {
      id: 1,
      title: 'Reunión de equipo',
      description: 'Revisión semanal',
      date: new Date(2026, 2, 15),
      time: '10:00',
      duration: 60,
      type: 'MEETING',
      color: 'theme-tag-success',
      location: 'Sala 3',
      attendees: ['ana@email.com'],
      repeat: 'NONE',
      completed: false,
    },
    {
      id: 2,
      title: 'Entregable informe',
      date: new Date(2026, 2, 20),
      time: '17:00',
      duration: 0,
      type: 'DEADLINE',
      color: 'theme-tag-warning',
      completed: false,
    },
  ];

  selectedDate: Date = new Date();
  eventsForSelectedDay: CalendarEvent[] = [];

  constructor() {
    this.updateEventsForSelectedDay();
  }

  // Getters para valores calculados
  get currentMonthYear(): string {
    return this.selectedDate.toLocaleDateString('es-ES', {
      month: 'long',
      year: 'numeric',
    });
  }

  get totalEvents(): number {
    return this.calendarEvents.length;
  }

  // Handler al seleccionar un día en el calendario
  onDaySelected(date: Date): void {
    console.log('Día seleccionado:', date);
    this.selectedDate = date;
    this.updateEventsForSelectedDay();
    // Opcional: abrir modal con eventos del día
  }

  // Handler al hacer clic en un evento (desde calendario o desde la lista)
  onEventClick(event: CalendarEvent): void {
    console.log('Evento clickeado:', event);
    // Mostrar modal con detalles completos del evento
  }

  // Actualiza la lista de eventos para el día seleccionado
  private updateEventsForSelectedDay(): void {
    this.eventsForSelectedDay = this.calendarEvents.filter(
      (event) =>
        event.date.getDate() === this.selectedDate.getDate() &&
        event.date.getMonth() === this.selectedDate.getMonth() &&
        event.date.getFullYear() === this.selectedDate.getFullYear(),
    );
  }

  // Devuelve el icono material según el tipo de evento
  getEventIcon(type: string): string {
    const icons: Record<string, string> = {
      MEETING: 'group',
      TASK: 'assignment',
      REMINDER: 'notifications',
      EVENT: 'celebration',
      DEADLINE: 'warning',
    };
    return icons[type] || 'event';
  }

  // Acciones rápidas (implementación según necesidad)
  addNewEvent(): void {
    console.log('Añadir nuevo evento');
    // Lógica para abrir formulario de creación
  }

  syncWithGoogle(): void {
    console.log('Sincronizar con Google Calendar');
    // Lógica de integración con Google Calendar
  }

  exportCalendar(): void {
    console.log('Exportar calendario');
    // Lógica de exportación a archivo .ics
  }
}
