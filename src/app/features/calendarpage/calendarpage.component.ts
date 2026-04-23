import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarComponent } from '../../shared/calendar/calendar.component';
import { CalendarEvent } from '../../core/interfaces';
import { environment } from '../../../enviroments/environment';
import { UserService } from '../../models/services/users/users.service';
import { BaseService } from '../../models/services/base/base-service.service';
const endpoint = environment.baseUrlSpring + 'events';

@Component({
  selector: 'app-calendarpage',
  imports: [CommonModule, CalendarComponent],
  templateUrl: './calendarpage.component.html',
  styleUrl: './calendarpage.component.scss',
})
export class CalendarpageComponent implements OnInit {
  // Lista completa de eventos
  calendarEvents: CalendarEvent[] = [
    {
      id: 1,
      title: 'Reunión de equipo',
      description: 'Revisión semanal',
      date: new Date(2026, 9, 15),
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
      date: new Date(2026, 9, 20),
      time: '17:00',
      duration: 0,
      type: 'DEADLINE',
      color: 'theme-tag-warning',
      completed: false,
    },
  ];

  selectedDate: Date = new Date();
  eventsForSelectedDay: CalendarEvent[] = [];

  constructor(private userService: UserService, private baseService: BaseService) {
    this.updateEventsForSelectedDay();
  }
  ngOnInit(): void {
    this.getEvent();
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

  getEvent() {
  const url = endpoint + '/characters/' + this.userService.user?.persons?.id + '/auto-trigger';
  this.baseService.getItems(url).subscribe({
    next: (response: any) => {
      console.log('Eventos obtenidos (raw):', response);

      // Convertir eventos
      let mappedEvents = this.mapBackendEventsToCalendarEvents(response);

      // 🔥 NORMALIZAR FECHAS UNA SOLA VEZ AQUÍ
      mappedEvents = mappedEvents.map(event => ({
        ...event,
        date: this.normalizeUTCDateToLocal(event.date)
      }));

      // Combinar con eventos de ejemplo si quieres
      this.calendarEvents = [...this.calendarEvents, ...mappedEvents];

      console.log('Eventos finales para calendario:', this.calendarEvents.map(e => ({
        title: e.title,
        fecha: `${e.date.getDate()}/${e.date.getMonth()+1}/${e.date.getFullYear()}`
      })));
    },
    error: (error: any) => {
      console.error('Error al obtener eventos:', error);
    },
  });
}

  // mapper function
mapBackendEventToCalendarEvent(backendEvent: any): CalendarEvent {
  // Determinar el tipo de evento (mapeo de tipos del backend a los tipos del frontend)
  const mapEventType = (backendType: string): CalendarEvent['type'] => {
    const typeMap: { [key: string]: CalendarEvent['type'] } = {
      'CONFLICT': 'EVENT',
      'BONUS': 'EVENT',
      'PROMOTION': 'EVENT',
      'DEMOTION': 'EVENT',
      'PROJECT_SUCCESS': 'EVENT',
      'PROJECT_FAILURE': 'EVENT',
      'BURNOUT': 'REMINDER',
      'OFFER_FROM_RIVAL': 'EVENT',
      'MENTOR_LEAVES': 'REMINDER',
      'TEAM_RESTRUCTURE': 'MEETING',
      'QUARTERLY_REVIEW': 'MEETING'
    };
    return typeMap[backendType] || 'EVENT';
  };

  // Determinar el color según el tipo de evento
  const getEventColor = (backendType: string): string => {
    const colorMap: { [key: string]: string } = {
      'CONFLICT': 'theme-tag-danger',
      'BONUS': 'theme-tag-success',
      'PROMOTION': 'theme-tag-primary',
      'DEMOTION': 'theme-tag-warning',
      'PROJECT_SUCCESS': 'theme-tag-info',
      'PROJECT_FAILURE': 'theme-tag-danger',
      'BURNOUT': 'theme-tag-warning',
      'OFFER_FROM_RIVAL': 'theme-tag-purple',
      'MENTOR_LEAVES': 'theme-tag-secondary',
      'TEAM_RESTRUCTURE': 'theme-tag-info',
      'QUARTERLY_REVIEW': 'theme-tag-primary'
    };
    return colorMap[backendType] || 'theme-tag-default';
  };

  // Formatear la hora de inicio
  const startDate = new Date(backendEvent.startDate);
  const time = startDate.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit'
  });

  // Crear descripción combinada
  const description = `${backendEvent.description}\n\n${backendEvent.lore || ''}`.trim();

  return {
    id: backendEvent.id,
    title: backendEvent.title,
    description: description,
    date: startDate,
    time: time,
    duration: backendEvent.durationMinutes || 0,
    type: mapEventType(backendEvent.type),
    color: getEventColor(backendEvent.type),
    completed: backendEvent.status === 'COMPLETED',
    // Opcionales (puedes dejarlos undefined si no los usas)
    location: backendEvent.city || undefined,
    attendees: backendEvent.maxParticipants > 0 ? [`${backendEvent.maxParticipants} plazas`] : undefined,
    repeat: backendEvent.recurring ? 'WEEKLY' : 'NONE'
  };
}

// Mapper para múltiples eventos
private normalizeUTCDateToLocal(utcDate: Date | string): Date {
  const date = new Date(utcDate);
  return new Date(
    date.getUTCFullYear(),
    date.getUTCMonth(),
    date.getUTCDate(),
    12, 0, 0 // Usar 12:00 para evitar problemas de DST
  );
}

// Luego usa esta función en el mapper:
mapBackendEventsToCalendarEvents(backendEvents: any[]): CalendarEvent[] {
  if (!backendEvents || !Array.isArray(backendEvents)) {
    return [];
  }

  const calendarEvents: CalendarEvent[] = [];

  for (const backendEvent of backendEvents) {
    // Normalizar fechas UTC a locales
    const startDateLocal = this.normalizeUTCDateToLocal(backendEvent.startDate);
    const endDateLocal = this.normalizeUTCDateToLocal(backendEvent.endDate);

    let currentDate = new Date(startDateLocal);
    while (currentDate <= endDateLocal) {
      const event = this.mapBackendEventToCalendarEvent(backendEvent);
      event.date = new Date(currentDate);

      // Formatear hora si existe
      const originalDate = new Date(backendEvent.startDate);
      event.time = `${originalDate.getUTCHours().toString().padStart(2, '0')}:${originalDate.getUTCMinutes().toString().padStart(2, '0')}`;

      calendarEvents.push(event);
      currentDate.setDate(currentDate.getDate() + 1);
    }
  }

  return calendarEvents;
}
}
