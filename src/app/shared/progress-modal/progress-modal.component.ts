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
import { Subject, takeUntil } from 'rxjs';
import { UserService } from '../../models/services/users/users.service';
import { DayEvent, DayProgressService } from '../../core/services/data.service';
import { Character } from '../../core/interfaces';
import { Router } from '@angular/router';

export interface LogEntry {
  timestamp: string;
  message: string;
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
  @Output() close = new EventEmitter<void>();

  logs: LogEntry[] = [];
  totalCount = 0;
  completedCount = 0;
  isProcessing = false;
  character!: Character;
  private lastTime: string | null = null;
  private destroy$ = new Subject<void>();
  animatedPercentage = 0;
  constructor(
    private dayProgressService: DayProgressService,
    private userService: UserService,
    private cdr: ChangeDetectorRef,
    private routes: Router,
  ) {}

  ngOnInit(): void {
    // Obtener el personaje desde el UserService

    this.character = this.userService.user?.persons; // Si es null, asignamos valor por defecto
    this.start();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['startProcessing']?.currentValue === true) {
      this.character = this.userService.user?.persons;
      if (this.character) {
        this.start();
      }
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
    this.totalCount = 3; // se actualizará con cada evento
    this.clearLogs();

    this.dayProgressService
      .advanceDay(this.character)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (event: DayEvent) => {
          this.completedCount++;
          this.addLog(event.description, event.result);
          this.updateProgress();
          this.cdr.detectChanges();
        },
        error: (err) => {
          this.addLog(`❌ Error: ${err.message}`, err.result);
          this.updateProgress();
          this.isProcessing = false;
          this.cdr.detectChanges();
        },
        complete: () => {
          this.isProcessing = false;
          this.onClose();
          this.cdr.detectChanges();
          this.routes.navigate(['/notifications-admin']); // redirige al dashboard después de completar el proceso
        },
      });
  }

  addLog(message: string, timestamp: string): void {
    this.logs.push({ timestamp, message });
    this.cdr.detectChanges();

    // Auto-scroll
    setTimeout(() => {
      const container = document.querySelector('.log-container');
      if (container) container.scrollTop = container.scrollHeight;
    }, 100);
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
    const duration = 800; // ms (ajusta a gusto)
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
}
