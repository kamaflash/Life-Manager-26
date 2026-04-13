import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnInit,
  OnDestroy,
  HostBinding,
} from '@angular/core';
import { CommonModule } from '@angular/common';

export type SnackbarType = 'success' | 'error' | 'warning' | 'info';
export type SnackbarPosition =
  | 'top-left'
  | 'top-center'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-center'
  | 'bottom-right';

@Component({
  selector: 'app-snackbar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="visible"
      class="snackbar"
      [class]="getPositionClasses()"
      [ngClass]="{
        'animate-slide-in': !isExiting,
        'animate-fade-out': isExiting,
      }"
      (mouseenter)="pauseAutoHide()"
      (mouseleave)="resumeAutoHide()"
    >
      <!-- Contenido principal -->
      <div class="snackbar-content">
        <!-- Ícono según tipo -->
        <div class="snackbar-icon" [ngClass]="'snackbar-icon-' + type">
          <img class="material-icons" [src]="getIcon()" />
        </div>

        <!-- Mensaje -->
        <div class="snackbar-message">
          <div class="snackbar-title" *ngIf="title">{{ title }}</div>
          <div class="snackbar-text">{{ message }}</div>
          <div class="snackbar-action" *ngIf="actionText">
            <button class="snackbar-action-btn" (click)="onActionClick()">
              {{ actionText }}
            </button>
          </div>
        </div>

        <!-- Botón de cerrar -->
        <button
          class="snackbar-close-btn"
          (click)="dismiss()"
          aria-label="Cerrar"
        >
          <span class="material-icons">close</span>
        </button>
      </div>

      <!-- Barra de progreso para auto-ocultar -->
      <div
        *ngIf="duration > 0 && showProgress"
        class="snackbar-progress"
        [ngStyle]="{ 'animation-duration': duration + 'ms' }"
      ></div>
    </div>
  `,
  styles: [
    `
      /* Animaciones */
      @keyframes slideInFromBottom {
        from {
          transform: translateY(100%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }

      @keyframes slideInFromTop {
        from {
          transform: translateY(-100%);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }

      @keyframes fadeOut {
        from {
          opacity: 1;
          transform: scale(1);
        }
        to {
          opacity: 0;
          transform: scale(0.95);
        }
      }

      @keyframes progressBar {
        from {
          width: 100%;
        }
        to {
          width: 0%;
        }
      }

      .animate-slide-in {
        animation-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
        animation-fill-mode: both;
      }

      .animate-fade-out {
        animation: fadeOut 0.3s ease forwards;
      }

      /* Snackbar base */
      .snackbar {
        position: fixed;
        z-index: 99999;
        max-width: 400px;
        min-width: 300px;
        background: var(--dropdown-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        box-shadow: 0 10px 30px rgba(2, 6, 23, 0.35);
        backdrop-filter: blur(8px);
        overflow: hidden;
        transition: all 0.3s ease;
      }

      /* Posiciones */
      .snackbar-top-left {
        top: 20px;
        left: 20px;
        animation: slideInFromTop 0.4s ease;
      }

      .snackbar-top-center {
        top: 20px;
        left: 50%;
        transform: translateX(-50%);
        animation: slideInFromTop 0.4s ease;
      }

      .snackbar-top-right {
        top: 20px;
        right: 20px;
        animation: slideInFromTop 0.4s ease;
      }

      .snackbar-bottom-left {
        bottom: 20px;
        left: 20px;
        animation: slideInFromBottom 0.4s ease;
      }

      .snackbar-bottom-center {
        bottom: 20px;
        left: 50%;
        transform: translateX(-50%);
        animation: slideInFromBottom 0.4s ease;
      }

      .snackbar-bottom-right {
        bottom: 20px;
        right: 20px;
        animation: slideInFromBottom 0.4s ease;
      }

      /* Contenido */
      .snackbar-content {
        display: flex;
        align-items: flex-start;
        padding: 1rem;
        gap: 0.75rem;
      }

      /* Íconos */
      .snackbar-icon {
        width: 36px;
        height: 36px;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-size: 1.25rem;
      }

      .snackbar-icon-success {
        background: rgba(34, 197, 94, 0.2);
        color: #22c55e;
      }

      .snackbar-icon-error {
        background: rgba(239, 68, 68, 0.2);
        color: #ef4444;
      }

      .snackbar-icon-warning {
        background: rgba(245, 158, 11, 0.2);
        color: #f59e0b;
      }

      .snackbar-icon-info {
        background: rgba(59, 130, 246, 0.2);
        color: #3b82f6;
      }

      /* Mensaje */
      .snackbar-message {
        flex: 1;
        min-width: 0;
      }

      .snackbar-title {
        font-weight: 600;
        font-size: 0.95rem;
        margin-bottom: 0.25rem;
        color: var(--text);
      }

      .snackbar-text {
        font-size: 0.875rem;
        color: var(--text);
        opacity: 0.9;
        line-height: 1.4;
      }

      /* Acción */
      .snackbar-action {
        margin-top: 0.5rem;
      }

      .snackbar-action-btn {
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.25rem 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .snackbar-action-btn:hover {
        background: var(--btn-bg-hover);
        transform: translateY(-1px);
      }

      /* Botón cerrar */
      .snackbar-close-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .snackbar-close-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      /* Barra de progreso */
      .snackbar-progress {
        position: absolute;
        bottom: 0;
        left: 0;
        height: 3px;
        background: var(--header-grad);
        animation: progressBar linear forwards;
        border-radius: 0 0 0.75rem 0.75rem;
      }

      /* Responsive */
      @media (max-width: 640px) {
        .snackbar {
          max-width: calc(100vw - 40px);
          min-width: auto;
        }

        .snackbar-top-left,
        .snackbar-top-right,
        .snackbar-bottom-left,
        .snackbar-bottom-right {
          left: 20px;
          right: 20px;
          transform: none;
        }
      }

      /* Efecto hover */
      .snackbar:hover {
        box-shadow: 0 15px 40px rgba(2, 6, 23, 0.4);
        transform: translateY(-2px);
      }
    `,
  ],
})
export class SnackbarComponent implements OnInit, OnDestroy {
  @Input() message = '';
  @Input() title?: string;
  @Input() type: SnackbarType = 'info';
  @Input() duration = 5000; // en milisegundos, 0 = no auto-ocultar
  @Input() position: SnackbarPosition = 'bottom-right';
  @Input() actionText?: string;
  @Input() showProgress = true;

  @Output() closed = new EventEmitter<void>();
  @Output() action = new EventEmitter<void>();

  visible = false;
  isExiting = false;
  private autoHideTimeout?: any;
  private exitTimeout?: any;

  ngOnInit() {
    this.show();
  }

  ngOnDestroy() {
    this.clearTimeouts();
  }

  show() {
    this.visible = true;
    this.isExiting = false;

    if (this.duration > 0) {
      this.autoHideTimeout = setTimeout(() => {
        this.dismiss();
      }, this.duration);
    }
  }

  dismiss() {
    if (this.isExiting) return;

    this.isExiting = true;
    this.clearTimeouts();

    this.exitTimeout = setTimeout(() => {
      this.visible = false;
      this.closed.emit();
    }, 300); // Tiempo para la animación de salida
  }

  onActionClick() {
    this.action.emit();
    this.dismiss();
  }

  pauseAutoHide() {
    if (this.autoHideTimeout) {
      clearTimeout(this.autoHideTimeout);
    }
  }

  resumeAutoHide() {
    if (this.duration > 0) {
      this.autoHideTimeout = setTimeout(() => {
        this.dismiss();
      }, this.duration);
    }
  }

  getIcon(): string {
    const icons = {
      success:
        'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773176949/cmne3m9kz09nvr3tahzj.png',
      error:
        'https://res.cloudinary.com/dxjcjee8f/image/upload/v1773176950/bfqhpdfcqz5cg1aydpsw.png',
      warning: 'warning',
      info: 'info',
    };
    return icons[this.type];
  }

  getPositionClasses(): string {
    return `snackbar-${this.position}`;
  }

  private clearTimeouts() {
    if (this.autoHideTimeout) {
      clearTimeout(this.autoHideTimeout);
    }
    if (this.exitTimeout) {
      clearTimeout(this.exitTimeout);
    }
  }
}
