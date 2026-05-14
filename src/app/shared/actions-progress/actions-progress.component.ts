import { Component, Input, OnInit, OnDestroy, ViewChild, ElementRef, AfterViewChecked, OnChanges, SimpleChanges, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface ActionLog {
  timestamp: string;
  type: 'info' | 'success' | 'warning' | 'error';
  message: string;
  icon?: string;
  action?: string;
}

@Component({
  selector: 'app-actions-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './actions-progress.component.html',
  styleUrls: ['./actions-progress.component.scss']
})
export class ActionsProgressComponent implements OnInit, OnDestroy, AfterViewChecked, OnChanges {

  @Input() title: string = 'Progreso de la acción';
  @Input() subtitle: string = '';
  @Input() icon: string = 'hourglass_empty';
  @Input() iconColor: string = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';

  @Input() logs: ActionLog[] = [];
  @Input() isProcessing: boolean = false;
  @Input() isCompleted: boolean = false;
  @Input() isCancelled: boolean = false;

  @Input() progressPercentage: number = 0;
  @Input() showProgress: boolean = true;

  @Input() autoScroll: boolean = true;
  @Input() showTimestamp: boolean = true;

  @Output() onComplete = new EventEmitter<void>();
  @Output() onCancel = new EventEmitter<void>();
  @Output() onClose = new EventEmitter<void>();

  @ViewChild('logContainer') private logContainer!: ElementRef;

  currentTimestamp: string = '';
  private timeInterval: any = null;
  public animatedPercentage: number = 0;
  private animationInterval: any = null;

  constructor() {}

  ngOnInit(): void {
    this.startTimeUpdates();
    this.startProgressAnimation();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['progressPercentage']) {
      this.startProgressAnimation();
    }

    if (changes['logs'] && this.autoScroll) {
      setTimeout(() => this.scrollLogToBottom(), 100);
    }
  }

  ngOnDestroy(): void {
    this.stopTimeUpdates();
    this.stopProgressAnimation();
  }

  ngAfterViewChecked(): void {
    if (this.autoScroll) {
      this.scrollLogToBottom();
    }
  }

  startTimeUpdates(): void {
    this.updateTimestamp();
    this.timeInterval = setInterval(() => {
      this.updateTimestamp();
    }, 1000);
  }

  stopTimeUpdates(): void {
    if (this.timeInterval) {
      clearInterval(this.timeInterval);
      this.timeInterval = null;
    }
  }

  updateTimestamp(): void {
    const now = new Date();
    this.currentTimestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}:${now.getSeconds().toString().padStart(2, '0')}`;
  }

  startProgressAnimation(): void {
    this.stopProgressAnimation();

    const targetPercentage = this.progressPercentage;
    const startPercentage = this.animatedPercentage;
    const duration = 300; // ms
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(1, elapsed / duration);

      this.animatedPercentage = startPercentage + (targetPercentage - startPercentage) * progress;

      if (progress < 1) {
        this.animationInterval = requestAnimationFrame(animate);
      } else {
        this.animatedPercentage = targetPercentage;
        this.animationInterval = null;
      }
    };

    this.animationInterval = requestAnimationFrame(animate);
  }

  stopProgressAnimation(): void {
    if (this.animationInterval) {
      cancelAnimationFrame(this.animationInterval);
      this.animationInterval = null;
    }
  }

  private scrollLogToBottom(): void {
    if (this.logContainer && this.logContainer.nativeElement) {
      this.logContainer.nativeElement.scrollTop = this.logContainer.nativeElement.scrollHeight;
    }
  }

  getStatusText(): string {
    if (this.isCompleted) return 'Completado con éxito';
    if (this.isCancelled) return 'Cancelado';
    if (this.isProcessing) return 'En proceso...';
    return 'Preparando...';
  }

  getStatusColor(): string {
    if (this.isCompleted) return 'var(--status-good)';
    if (this.isCancelled) return 'var(--status-bad)';
    if (this.isProcessing) return 'var(--status-info)';
    return 'var(--muted)';
  }

  getLogIcon(log: ActionLog): string {
    if (log.icon) return log.icon;

    switch (log.type) {
      case 'success': return 'check_circle';
      case 'warning': return 'warning';
      case 'error': return 'error';
      default: return log.action || 'info';
    }
  }

  getLogIconColor(log: ActionLog): string {
    switch (log.type) {
      case 'success': return 'var(--status-good)';
      case 'warning': return 'var(--status-warning)';
      case 'error': return 'var(--status-bad)';
      default: return 'var(--status-info)';
    }
  }

  formatTime(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    if (mins > 0) {
      return `${mins}m ${secs}s`;
    }
    return `${secs}s`;
  }

  cancel(): void {
    if (this.isProcessing && !this.isCompleted && !this.isCancelled) {
      this.onCancel.emit();
    }
  }

  close(): void {
    this.onClose.emit();
  }
}
