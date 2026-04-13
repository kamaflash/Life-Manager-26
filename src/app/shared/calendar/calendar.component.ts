import { Component, EventEmitter, Input, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CalendarEvent } from '../../core/interfaces';
import { UserService } from '../../models/services/users/users.service';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './calendar.component.html',
  styleUrls: ['./calendar.component.scss'],
})
export class CalendarComponent implements OnInit {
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
  selectedDay: Date | null = null; // Día seleccionado por el usuario

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.userService.systemChange.subscribe(() => {
      if (this.userService.system.actualityAt)
        this.toDay = new Date(this.userService.system.actualityAt);
      this.currentDate = this.toDay || new Date();
      this.updateCalendar();
    });
  }

  updateCalendar(): void {
    this.currentMonth = this.currentDate.getMonth();
    this.currentYear = this.currentDate.getFullYear();
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    this.firstDayOfMonth = firstDay.getDay();

    this.daysInMonth = new Date(
      this.currentYear,
      this.currentMonth + 1,
      0,
    ).getDate();

    const startOffset =
      this.firstDayOfMonth === 0 ? 6 : this.firstDayOfMonth - 1;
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
    this.selectedDay = null; // Limpiar selección al cambiar de mes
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
    return this.events.filter(
      (event) =>
        event.date.getDate() === date.getDate() &&
        event.date.getMonth() === date.getMonth() &&
        event.date.getFullYear() === date.getFullYear(),
    );
  }

  onDayClick(date: Date): void {
    this.selectedDay = date;
    this.daySelected.emit(date);
  }

  onEventClick(event: CalendarEvent, $event: MouseEvent): void {
    $event.stopPropagation();
    this.eventClicked.emit(event);
  }
}
