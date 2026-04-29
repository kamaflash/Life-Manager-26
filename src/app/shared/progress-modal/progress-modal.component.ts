import { CommonModule } from '@angular/common';
import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  OnDestroy,
  SimpleChanges,
  ChangeDetectorRef,
  ViewChild,
  ElementRef,
  OnInit,
  AfterViewChecked,
} from '@angular/core';
import { Subject, takeUntil, finalize } from 'rxjs';
import { UserService } from '../../models/services/users/users.service';
import {
  AdvanceType,
  Character,
  DayEvent,
  TimeAdvanceResponse,
} from '../../core/interfaces';
import { Router } from '@angular/router';
import { TimeAdvanceService } from '../../core/services/data.service';

export interface LogEntry {
  timestamp: string;
  message: string;
  type?: 'info' | 'success' | 'warning' | 'error';
  details?: any;
}

@Component({
  selector: 'app-progress-modal',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './progress-modal.component.html',
  styleUrls: ['./progress-modal.component.scss'],
})
export class ProgressModalComponent
  implements OnChanges, OnDestroy, OnInit, AfterViewChecked
{
  @Input() startProcessing = false;
  @Input() advanceType: AdvanceType = AdvanceType.NORMAL_DAY;
  @Output() close = new EventEmitter<void>();

  logs: LogEntry[] = [];
  totalCount = 0;
  completedCount = 0;
  isProcessing = false;
  character!: Character;
  private destroy$ = new Subject<void>();
  animatedPercentage = 0;
  currentEvent: DayEvent | null = null;
  finalResponse: TimeAdvanceResponse | null = null;

  // ✨ PROPIEDADES PARA LA FECHA
  currentDate: Date = new Date();
  formattedDate: string = '';
  dayInfo: any = null;
  isMonthEnd: boolean = false;
  isWeekend: boolean = false;
  isVacation: boolean = false;
  isPayDay: boolean = false;

  constructor(
    private timeAdvanceService: TimeAdvanceService,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.character = this.userService.user?.persons;
    this.start();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (
      changes['startProcessing']?.currentValue === true &&
      !this.isProcessing
    ) {
      this.character = this.userService.user?.persons;
      if (this.character) {
        this.start();
      }
    }
    if (changes['advanceType']?.currentValue) {
      this.advanceType = changes['advanceType'].currentValue;
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private start(): void {
    if (this.isProcessing || !this.character) return;

    this.isProcessing = true;
    this.completedCount = 0;
    this.totalCount = 0;
    this.logs = [];
    this.animatedPercentage = 0;
    this.currentEvent = null;
    this.finalResponse = null;

    // Primero, obtener el tipo de día actual para determinar el avance automático
    this.timeAdvanceService
      .getCurrentDayInfo()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (dayInfo) => {
          // ✨ GUARDAR INFORMACIÓN DE LA FECHA
          this.dayInfo = dayInfo;
          if (dayInfo.currentYear && dayInfo.currentMonth && dayInfo.currentDay) {
            this.currentDate = new Date(
              dayInfo.currentYear,
              dayInfo.currentMonth - 1,
              dayInfo.currentDay
            );
            this.formattedDate = this.formatDate(this.currentDate);
          }
          this.isMonthEnd = dayInfo.isLastDayOfMonth || false;
          this.isWeekend = dayInfo.isWeekend || false;
          this.isVacation = dayInfo.isVacation || false;
          this.isPayDay = dayInfo.isPayDay || false;

          let finalAdvanceType = this.advanceType;

          console.log(
            `📅 Hoy es ${dayInfo.dayName}, Día ${dayInfo.currentDay}/${dayInfo.daysInMonth}`,
          );
          console.log(
            `📊 Progreso del mes: ${dayInfo.monthProgress?.toFixed(1)}%`,
          );
          console.log(`🎯 ¿Es último día del mes? ${dayInfo.isLastDayOfMonth}`);

          // ✨ LÓGICA PRIORITARIA: Primero verificar si es último día del mes
          if (
            this.advanceType === AdvanceType.NORMAL_DAY &&
            dayInfo.isLastDayOfMonth
          ) {
            finalAdvanceType = AdvanceType.MONTH_END;
            this.addLog(
              ` Procesando cierre mensual y liquidaciones...`,
              null,
              'info',
            );
            this.addLog(
              ` Calculando experiencia laboral del mes...`,
              null,
              'info',
            );
          }
          // Lógica para fin de semana (solo si NO es último día del mes)
          else if (
            this.advanceType === AdvanceType.NORMAL_DAY &&
            dayInfo.isWeekend
          ) {
            finalAdvanceType = AdvanceType.WEEKEND;
          }
          // Lógica para vacaciones
          else if (
            this.advanceType === AdvanceType.NORMAL_DAY &&
            dayInfo.isVacation
          ) {
            finalAdvanceType = AdvanceType.VACATION;
            this.addLog(`✈️ Vacaciones detectadas`, null, 'info');
          }

          this.executeAdvance(finalAdvanceType);
        },
        error: (err) => {
          console.error('Error getting day info:', err);
          // Si hay error, mostrar fecha actual
          this.formattedDate = this.formatDate(new Date());
          this.executeAdvance(this.advanceType);
        },
      });
  }

  // ✨ MÉTODO PARA FORMATEAR LA FECHA
  private formatDate(date: Date): string {
    date.setDate(date.getDate() + 1);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    return date.toLocaleDateString('es-ES', options);
  }

  // ✨ MÉTODO PARA OBTENER EL ICONO SEGÚN EL TIPO DE DÍA
  getDayTypeIcon(): string {
    if (this.isMonthEnd) return 'event_busy';
    if (this.isWeekend) return 'weekend';
    if (this.isVacation) return 'beach_access';
    if (this.isPayDay) return 'payments';
    return 'today';
  }

  // ✨ MÉTODO PARA OBTENER EL COLOR SEGÚN EL TIPO DE DÍA
  getDayTypeColor(): string {
    if (this.isMonthEnd) return '#f44336';
    if (this.isWeekend) return '#4caf50';
    if (this.isVacation) return '#ff9800';
    if (this.isPayDay) return '#2196f3';
    return '#9c27b0';
  }

  // ✨ MÉTODO PARA OBTENER EL TEXTO DEL SUBTÍTULO
  getSubtitleText(): string {
    if (this.isMonthEnd) return '🔔 Cierre de mes - Procesando liquidaciones';
    if (this.isWeekend) return '🎉 Fin de semana';
    if (this.isVacation) return '✈️ Vacaciones - Modo relax';
    if (this.isPayDay) return '💰 Día de pago - Recibiendo ingresos';
    if (this.dayInfo?.monthProgress) {
      return `📊 Progreso del mes: ${this.dayInfo.monthProgress.toFixed(1)}%`;
    }
    return '🔄 Procesando avance...';
  }

  // En el ProgressModalComponent, actualiza el método executeAdvance:

private executeAdvance(advanceType: AdvanceType): void {
  const { events$, totalEvents } = this.timeAdvanceService.advanceWithSteps(advanceType);

  // Suscribirse al total de eventos
  totalEvents.pipe(takeUntil(this.destroy$)).subscribe(total => {
    this.totalCount = total;
    this.cdr.detectChanges();
    console.log(`📊 Total de eventos actualizado: ${total}`);
  });

  events$
    .pipe(
      takeUntil(this.destroy$),
      finalize(() => {
        this.isProcessing = false;
        this.cdr.detectChanges();
      }),
    )
    .subscribe({
      next: (event: DayEvent) => {
        this.completedCount++;
        this.currentEvent = event;

        const formattedMessage = this.formatEventMessage(event);
        this.addLog(formattedMessage, event, this.getEventType(event.type));
        this.updateProgress();
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Error during advance:', err);
        this.addLog(
          `❌ Error durante el avance: ${err.message || err}`,
          err,
          'error',
        );
        this.isProcessing = false;
        this.cdr.detectChanges();
      },
      complete: () => {
        this.isProcessing = false;
        this.userService.reloadData();
        setTimeout(() => {
          this.onClose();
          this.router.navigate(['/notifications-admin']);
        }, 200);
      },
    });
}

  private formatEventMessage(event: DayEvent): string {
    let message = event.title;
    if (event.description && event.description !== event.title) {
      message += `: ${event.description}`;
    }

    // const stats = [];
    // if (event.energyGain !== 0) {
    //   const sign = event.energyGain > 0 ? '+' : '';
    //   stats.push(`⚡ ${sign}${event.energyGain}`);
    // }
    // if (event.stressReduction !== 0) {
    //   const sign = event.stressReduction > 0 ? '-' : '+';
    //   const value = Math.abs(event.stressReduction);
    //   stats.push(`😰 ${sign}${value}`);
    // }
    // if (event.moneyEarned && event.moneyEarned !== 0) {
    //   stats.push(`💰 +${event.moneyEarned}€`);
    // }
    // if (event.xpGained && event.xpGained !== 0) {
    //   stats.push(`⭐ +${event.xpGained}XP`);
    // }

    // if (stats.length > 0) {
    //   message += ` [${stats.join(' | ')}]`;
    // }

    return message;
  }

  addLog(
  message: string,
  details: any,
  type: 'info' | 'success' | 'warning' | 'error' = 'info',
): void {
  let timestamp: string;

  // Intentar obtener la fecha del objeto details (event)
  if (details && typeof details === 'object') {
    // Si details tiene una propiedad date, createdAt, o es un DayEvent con fecha
    const eventDate = details.date || details.createdAt || details.timestamp;
    timestamp = eventDate;

  } else {
    timestamp = "";
  }

  this.logs.push({
    timestamp,
    message,
    type,
    details,
  });
  this.cdr.detectChanges();
}

// Método auxiliar para formatear el timestamp
private formatTimestamp(date: Date): string {
  return date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

  clearLogs(): void {
    this.logs = [];
    this.cdr.detectChanges();
  }

  get percentage(): number {
    if (this.totalCount === 0) return 0;
    return (this.completedCount / this.totalCount) * 100;
  }

  onClose(): void {
    this.close.emit();
  }

  private updateProgress(): void {
    const target = (this.completedCount / this.totalCount) * 100;
    const start = this.animatedPercentage;
    const duration = 500;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      this.animatedPercentage = start + (target - start) * progress;
      this.cdr.detectChanges();

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  @ViewChild('logContainer') private logContainer!: ElementRef;

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    if (this.logContainer) {
      try {
        this.logContainer.nativeElement.scrollTop =
          this.logContainer.nativeElement.scrollHeight;
      } catch (err) {}
    }
  }

  retry(): void {
    if (this.isProcessing) return;
    this.start();
  }

  getEventIcon(eventType: string): string {
    const icons: Record<string, string> = {
      travel: 'flight',
      commute: 'flight_takeoff',
      transport: 'transportation',
      trip: 'luggage',
      sleep_in: 'bed',
      rest: 'hotel',
      nap: 'bedtime',
      sleep: 'nights_stay',
      stress_reset: 'spa',
      stress_reduction: 'self_improvement',
      relax: 'mediation',
      stats: 'bar_chart',
      statistics: 'assessment',
      system: 'schedule',
      time: 'access_time',
      clock: 'timer',
      education: 'school',
      study: 'menu_book',
      exam: 'assignment',
      academy: 'account_balance',
      work: 'work',
      job: 'business_center',
      interview: 'record_voice_over',
      meeting: 'groups',
      office: 'business',
      lunch: 'restaurant',
      breakfast: 'breakfast_dining',
      dinner: 'dinner_dining',
      food: 'fastfood',
      weekend: 'weekend',
      vacation: 'beach_access',
      holiday: 'celebration',
      wakeup: 'wb_sunny',
      morning: 'self_improvement',
      evening: 'nightlight',
      exercise: 'fitness_center',
      health: 'health_and_safety',
      energy: 'bolt',
      money: 'attach_money',
      salary: 'payments',
      social: 'people',
      friends: 'group',
      hobby: 'sports_esports',
      games: 'videogame_asset',
      completed: 'check_circle',
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info',
      processing: 'autorenew',
      default: 'schedule',
    };
    return icons[eventType] || icons['default'];
  }

  getIconColor(eventType: string): string {
    const colors: Record<string, string> = {
      travel: '#29b6f6',
      commute: '#4fc3f7',
      sleep_in: '#9c27b0',
      rest: '#ab47bc',
      nap: '#ce93d8',
      stress_reset: '#4caf50',
      stress_reduction: '#66bb6a',
      relax: '#81c784',
      stats: '#607d8b',
      statistics: '#78909c',
      system: '#9e9e9e',
      time: '#bdbdbd',
      education: '#2196f3',
      study: '#1976d2',
      exam: '#f44336',
      work: '#ff9800',
      job: '#f57c00',
      meeting: '#ffa726',
      lunch: '#ef5350',
      food: '#f44336',
      weekend: '#4caf50',
      vacation: '#ff5722',
      holiday: '#ff7043',
      health: '#ef5350',
      energy: '#ffc107',
      money: '#4caf50',
      salary: '#43a047',
      social: '#42a5f5',
      friends: '#1e88e5',
      hobby: '#ff7043',
      games: '#ff7043',
      completed: '#4caf50',
      error: '#f44336',
      warning: '#ff9800',
      processing: '#2196f3',
      default: '#757575',
    };
    return colors[eventType] || colors['default'];
  }

  private getEventType(type: string): 'info' | 'success' | 'warning' | 'error' {
    const typeMap: Record<string, 'info' | 'success' | 'warning' | 'error'> = {
      travel: 'success',
      commute: 'info',
      sleep_in: 'success',
      rest: 'success',
      nap: 'success',
      stress_reset: 'success',
      stress_reduction: 'success',
      relax: 'success',
      stats: 'info',
      statistics: 'info',
      system: 'info',
      time: 'info',
      education: 'success',
      study: 'success',
      exam: 'warning',
      academy: 'success',
      work: 'success',
      work_start: 'success',
      job: 'success',
      interview: 'info',
      meeting: 'info',
      lunch: 'info',
      food: 'info',
      weekend: 'success',
      vacation: 'success',
      holiday: 'success',
      wakeup: 'info',
      morning: 'info',
      evening: 'info',
      exercise: 'success',
      health: 'warning',
      energy: 'info',
      money: 'success',
      salary: 'success',
      social: 'info',
      friends: 'info',
      hobby: 'info',
      games: 'info',
      completed: 'success',
      error: 'error',
      processing: 'success',
    };
    return typeMap[type] || 'info';
  }

  getLogIcon(type: string): string {
    const icons: Record<string, string> = {
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info',
    };
    return icons[type] || 'info';
  }

  getLogIconColor(type: string): string {
    const colors: Record<string, string> = {
      success: '#4caf50',
      error: '#f44336',
      warning: '#ff9800',
      info: '#2196f3',
    };
    return colors[type] || '#757575';
  }

  hasStats(event: DayEvent): boolean {
    return (
      event.energyGain !== 0 ||
      event.stressReduction !== 0 ||
      (event.moneyEarned !== undefined && event.moneyEarned !== 0) ||
      (event.xpGained !== undefined && event.xpGained !== 0)
    );
  }

  Math = Math;
}
