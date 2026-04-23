// progress-modal.component.ts (actualizado)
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
import { AdvanceType, Character, DayEvent, TimeAdvanceResponse } from '../../core/interfaces';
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
    if (changes['startProcessing']?.currentValue === true && !this.isProcessing) {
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
    this.timeAdvanceService.getCurrentDayInfo()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (dayInfo) => {
          let finalAdvanceType = this.advanceType;

          if (this.advanceType === AdvanceType.NORMAL_DAY && dayInfo.isWeekend) {
            finalAdvanceType = AdvanceType.WEEKEND;
            this.addLog(`📅 Detectado fin de semana, cambiando a avance de fin de semana`, null, 'info');
          }

          if (this.advanceType === AdvanceType.NORMAL_DAY && dayInfo.isVacation) {
            finalAdvanceType = AdvanceType.VACATION;
            this.addLog(`✈️ Detectadas vacaciones, cambiando a avance de vacaciones`, null, 'info');
          }

          this.executeAdvance(finalAdvanceType);
        },
        error: (err) => {
          console.error('Error getting day info:', err);
          this.executeAdvance(this.advanceType);
        }
      });
  }

  private executeAdvance(advanceType: AdvanceType): void {
  const { events$, totalEvents } = this.timeAdvanceService.advanceWithSteps(advanceType);

  this.totalCount = totalEvents;
  this.cdr.detectChanges();

  events$.pipe(
    takeUntil(this.destroy$),
    finalize(() => {
      this.isProcessing = false;
      this.cdr.detectChanges();
    })
  ).subscribe({
    next: (event: DayEvent) => {
      this.completedCount++;
      this.currentEvent = event;

      // Usar el método formatEventMessage que ya tenías
      const formattedMessage = this.formatEventMessage(event);

      this.addLog(formattedMessage, event, this.getEventType(event.type));
      this.updateProgress();
      this.cdr.detectChanges();
    },
    error: (err) => {
      console.error('Error during advance:', err);
      this.addLog(`❌ Error durante el avance: ${err.message || err}`, err, 'error');
      this.isProcessing = false;
      this.cdr.detectChanges();
    },
    complete: () => {
      this.isProcessing = false;
      this.addLog(`✅ Proceso completado con éxito`, null, 'success');
      this.userService.reloadData();
      setTimeout(() => {
        this.onClose();
        this.router.navigate(['/notifications-admin']);
      }, 2000);
    },
  });
}

  private formatEventMessage(event: DayEvent): string {
  // Combinar título y descripción
  let message = event.title;
  if (event.description && event.description !== event.title) {
    message += `: ${event.description}`;
  }

  // Añadir stats si los hay
  const stats = [];
  if (event.energyGain !== 0) {
    const sign = event.energyGain > 0 ? '+' : '';
    stats.push(`⚡ ${sign}${event.energyGain}`);
  }
  if (event.stressReduction !== 0) {
    const sign = event.stressReduction > 0 ? '-' : '+';
    const value = Math.abs(event.stressReduction);
    stats.push(`😰 ${sign}${value}`);
  }
  if (event.moneyEarned && event.moneyEarned !== 0) {
    stats.push(`💰 +${event.moneyEarned}€`);
  }
  if (event.xpGained && event.xpGained !== 0) {
    stats.push(`⭐ +${event.xpGained}XP`);
  }

  if (stats.length > 0) {
    message += ` [${stats.join(' | ')}]`;
  }

  return message;
}

  addLog(message: string, details: any, type: 'info' | 'success' | 'warning' | 'error' = 'info'): void {
    const timestamp = new Date().toLocaleTimeString();
    this.logs.push({
      timestamp,
      message,
      type,
      details
    });
    this.cdr.detectChanges();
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

  // progress-modal.component.ts

// progress-modal.component.ts

// progress-modal.component.ts

getEventIcon(eventType: string): string {
  const icons: Record<string, string> = {
    // Viajes y desplazamientos - icono de avión
    'travel': 'flight',
    'commute': 'flight_takeoff',
    'transport': 'transportation',
    'trip': 'luggage',

    // Descanso y sueño - icono de cama
    'sleep_in': 'bed',
    'rest': 'hotel',
    'nap': 'bedtime',
    'sleep': 'nights_stay',

    // Estrés y relajación
    'stress_reset': 'spa',
    'stress_reduction': 'self_improvement',
    'relax': 'mediation',

    // Estadísticas
    'stats': 'bar_chart',
    'statistics': 'assessment',

    // Sistema y tiempo
    'system': 'schedule',
    'time': 'access_time',
    'clock': 'timer',

    // Educación
    'education': 'school',
    'study': 'menu_book',
    'exam': 'assignment',
    'academy': 'account_balance',

    // Trabajo
    'work': 'work',
    'job': 'business_center',
    'interview': 'record_voice_over',
    'meeting': 'groups',
    'office': 'business',

    // Comida
    'lunch': 'restaurant',
    'breakfast': 'breakfast_dining',
    'dinner': 'dinner_dining',
    'food': 'fastfood',

    // Fin de semana y vacaciones
    'weekend': 'weekend',
    'vacation': 'beach_access',
    'holiday': 'celebration',

    // Rutina diaria
    'wakeup': 'wb_sunny',
    'morning': 'self_improvement',
    'evening': 'nightlight',
    'exercise': 'fitness_center',

    // Salud
    'health': 'health_and_safety',
    'energy': 'bolt',

    // Economía
    'money': 'attach_money',
    'salary': 'payments',

    // Social
    'social': 'people',
    'friends': 'group',

    // Hobbies
    'hobby': 'sports_esports',
    'games': 'videogame_asset',

    // Completado y estados
    'completed': 'check_circle',
    'success': 'check_circle',
    'error': 'error',
    'warning': 'warning',
    'info': 'info',
    'processing': 'autorenew',

    // Por defecto
    'default': 'schedule'
  };

  return icons[eventType] || icons['default'];
}

// Método para obtener el color según el tipo de evento
getIconColor(eventType: string): string {
  const colors: Record<string, string> = {
    // Viajes - azul cielo
    'travel': '#29b6f6',
    'commute': '#4fc3f7',

    // Descanso - morado
    'sleep_in': '#9c27b0',
    'rest': '#ab47bc',
    'nap': '#ce93d8',

    // Estrés - verde (relajación)
    'stress_reset': '#4caf50',
    'stress_reduction': '#66bb6a',
    'relax': '#81c784',

    // Estadísticas - gris azulado
    'stats': '#607d8b',
    'statistics': '#78909c',

    // Sistema - gris
    'system': '#9e9e9e',
    'time': '#bdbdbd',

    // Educación - azul
    'education': '#2196f3',
    'study': '#1976d2',
    'exam': '#f44336',

    // Trabajo - naranja
    'work': '#ff9800',
    'job': '#f57c00',
    'meeting': '#ffa726',

    // Comida - rojo
    'lunch': '#ef5350',
    'food': '#f44336',

    // Fin de semana - verde/ámbar
    'weekend': '#4caf50',
    'vacation': '#ff5722',
    'holiday': '#ff7043',

    // Salud - rojo/ámbar
    'health': '#ef5350',
    'energy': '#ffc107',

    // Economía - verde
    'money': '#4caf50',
    'salary': '#43a047',

    // Social - azul
    'social': '#42a5f5',
    'friends': '#1e88e5',

    // Hobbies - naranja
    'hobby': '#ff7043',
    'games': '#ff7043',

    // Estados
    'completed': '#4caf50',
    'error': '#f44336',
    'warning': '#ff9800',
    'processing': '#2196f3',

    'default': '#757575'
  };

  return colors[eventType] || colors['default'];
}

// Método actualizado para determinar el tipo visual del evento
private getEventType(type: string): 'info' | 'success' | 'warning' | 'error' {
  const typeMap: Record<string, 'info' | 'success' | 'warning' | 'error'> = {
    // Viajes - info (azul)
    'travel': 'info',
    'commute': 'info',

    // Descanso - success (verde)
    'sleep_in': 'success',
    'rest': 'success',
    'nap': 'success',

    // Estrés - success (verde, porque se reduce)
    'stress_reset': 'success',
    'stress_reduction': 'success',
    'relax': 'success',

    // Estadísticas - info
    'stats': 'info',
    'statistics': 'info',

    // Sistema - info
    'system': 'info',
    'time': 'info',

    // Educación - success
    'education': 'success',
    'study': 'info',
    'exam': 'warning',
    'academy': 'success',

    // Trabajo - warning
    'work': 'warning',
    'job': 'warning',
    'interview': 'info',
    'meeting': 'info',

    // Comida - info
    'lunch': 'info',
    'food': 'info',

    // Fin de semana - success
    'weekend': 'success',
    'vacation': 'success',
    'holiday': 'success',

    // Rutina diaria - info
    'wakeup': 'info',
    'morning': 'info',
    'evening': 'info',
    'exercise': 'success',

    // Salud - warning
    'health': 'warning',
    'energy': 'info',

    // Economía - success
    'money': 'success',
    'salary': 'success',

    // Social - info
    'social': 'info',
    'friends': 'info',

    // Hobbies - info
    'hobby': 'info',
    'games': 'info',

    // Estados
    'completed': 'success',
    'error': 'error',
    'processing': 'info'
  };

  return typeMap[type] || 'info';
}

// Método para obtener el icono del log según el tipo
getLogIcon(type: string): string {
  const icons: Record<string, string> = {
    'success': 'check_circle',
    'error': 'error',
    'warning': 'warning',
    'info': 'info'
  };
  return icons[type] || 'info';
}

// Método para obtener el color del icono del log
getLogIconColor(type: string): string {
  const colors: Record<string, string> = {
    'success': '#4caf50',
    'error': '#f44336',
    'warning': '#ff9800',
    'info': '#2196f3'
  };
  return colors[type] || '#757575';
}
  // Añade este método al componente
hasStats(event: DayEvent): boolean {
  return event.energyGain !== 0 ||
         event.stressReduction !== 0 ||
         (event.moneyEarned !== undefined && event.moneyEarned !== 0) ||
         (event.xpGained !== undefined && event.xpGained !== 0);
}

// También añade Math al componente para usarlo en el template
Math = Math;


// Mejora el método formatEventMessage para que combine título y descripción

}
