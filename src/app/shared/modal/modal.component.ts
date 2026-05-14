import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  OnInit,
  OnDestroy,
} from '@angular/core';

export type ModalSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'full' | 'auto';

@Component({
  selector: 'app-modal',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="open"
      class="modal-overlay fixed inset-0 z-50 overflow-y-auto"
      [class]="backdropClass"
      (click)="onBackgroundClick($event)"
    >
      <!-- Overlay con tema -->
      <div
        class="fixed inset-0 transition-opacity duration-200"
        [class]="overlayClass"
        (click)="close()"
      ></div>

      <!-- Modal container -->
      <div class="flex min-h-full items-center justify-center p-4">
        <!-- Modal dialog con tema -->
        <div
          class="modal-theme relative transform overflow-hidden rounded-xl transition-all duration-200"
          [class]="getModalClasses()"
          [style]="getModalStyles()"
          (click)="$event.stopPropagation()"
          role="dialog"
          aria-modal="true"
          [attr.aria-labelledby]="title"
        >
          <!-- Close button (top-right) -->
          <button
            *ngIf="showCloseButton"
            class="modal-close-btn absolute top-3 right-3 z-10 p-1.5 rounded-lg transition-colors"
            (click)="close()"
            aria-label="Cerrar modal"
          >
            <span class="material-icons text-base">close</span>
          </button>

          <!-- Scrollable content area -->
          <div class="flex flex-col h-full">
            <!-- Header -->
            <div
              *ngIf="showHeader"
              class="modal-header flex-shrink-0 border-b theme-border px-5 pt-5 pb-3"
              [class]="getHeaderClasses()"
            >
              <div class="flex items-center justify-between gap-3">
                <div class="flex-1 min-w-0">
                  <h3
                    *ngIf="title"
                    class="modal-title text-base font-semibold theme-text truncate"
                    [id]="titleId"
                  >
                    {{ title }}
                  </h3>
                  <p
                    *ngIf="subtitle"
                    class="modal-subtitle text-xs theme-muted mt-1"
                  >
                    {{ subtitle }}
                  </p>
                </div>

                <!-- Close button in header (alternative) -->
                <button
                  *ngIf="showCloseButton && closeButtonInHeader"
                  class="flex-shrink-0 p-1 rounded-lg transition-colors hover:bg-theme-bg"
                  (click)="close()"
                  aria-label="Cerrar"
                >
                  <span class="material-icons text-sm theme-muted">close</span>
                </button>
              </div>
            </div>

            <!-- Content -->
            <div
              class="modal-content flex-1 overflow-auto px-5 py-3"
              [class]="getContentClasses()"
              [style]="getContentStyles()"
            >
              <ng-content></ng-content>

              <!-- Loading state -->
              <div
                *ngIf="loading"
                class="absolute inset-0 bg-theme-bg bg-opacity-80 flex items-center justify-center"
              >
                <div class="text-center">
                  <div
                    class="inline-block animate-spin rounded-full h-6 w-6 border-2 border-theme-accent border-t-transparent"
                  ></div>
                  <p *ngIf="loadingText" class="mt-2 text-xs theme-muted">
                    {{ loadingText }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div
              *ngIf="showFooter || confirmText || cancelText"
              class="modal-footer flex-shrink-0 border-t theme-border px-5 pt-3 pb-4"
              [class]="getFooterClasses()"
            >
              <div class="flex flex-wrap items-center justify-between gap-3">
                <!-- Footer left content -->
                <div
                  class="footer-left"
                  *ngIf="footerLeftContent || footerLeftTemplate"
                >
                  <ng-container
                    *ngIf="footerLeftTemplate; else defaultFooterLeft"
                  >
                    <ng-container
                      *ngTemplateOutlet="footerLeftTemplate"
                    ></ng-container>
                  </ng-container>
                  <ng-template #defaultFooterLeft>
                    <span *ngIf="footerLeftContent" class="text-xs theme-muted">
                      {{ footerLeftContent }}
                    </span>
                  </ng-template>
                </div>

                <!-- Footer actions -->
                <div class="footer-right flex flex-wrap gap-2">
                  <ng-container *ngIf="footerActionsTemplate">
                    <ng-container
                      *ngTemplateOutlet="footerActionsTemplate"
                    ></ng-container>
                  </ng-container>

                  <ng-container *ngIf="!footerActionsTemplate">
                    <button
                      *ngIf="cancelText"
                      class="header-btn text-xs py-1.5 px-3"
                      [class]="cancelButtonClass"
                      [disabled]="cancelDisabled"
                      (click)="onCancel()"
                    >
                      <span *ngIf="cancelIcon" class="material-icons text-sm mr-1">{{
                        cancelIcon
                      }}</span>
                      {{ cancelText }}
                    </button>

                    <button
                      *ngIf="confirmText"
                      class="theme-btn text-xs py-1.5 px-3"
                      [class]="confirmButtonClass"
                      [disabled]="confirmDisabled || loading"
                      (click)="onConfirm()"
                    >
                      <span *ngIf="confirmIcon" class="material-icons text-sm mr-1">{{
                        confirmIcon
                      }}</span>
                      {{ confirmText }}
                      <span
                        *ngIf="loading && confirmText"
                        class="ml-2 inline-block animate-spin rounded-full h-3 w-3 border-2 border-current"
                      ></span>
                    </button>
                  </ng-container>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,

})
export class ModalComponent implements OnChanges, OnInit, OnDestroy {
  // Estado
  @Input() open = false;
  @Input() loading = false;
  @Input() loadingText?: string;

  // Título y contenido
  @Input() title = 'Modal Title';
  @Input() titleId?: string;
  @Input() subtitle?: string;

  // Botones de acción
  @Input() confirmText = 'Confirmar';
  @Input() cancelText = 'Cancelar';
  @Input() confirmIcon?: string;
  @Input() cancelIcon?: string;
  @Input() confirmDisabled = false;
  @Input() cancelDisabled = false;

  // Apariencia
  @Input() size: ModalSize = 'md';
  @Input() width?: string; // Ej: '500px', '80%', '600px'
  @Input() height?: string; // Ej: '400px', '80vh', 'auto'
  @Input() maxWidth?: string;
  @Input() maxHeight?: string;
  @Input() minWidth?: string;
  @Input() minHeight?: string;

  // Comportamiento
  @Input() closeOnBackdropClick = true;
  @Input() closeOnEscape = true;
  @Input() showCloseButton = true;
  @Input() closeButtonInHeader = false;
  @Input() showHeader = true;
  @Input() showFooter = true;

  // Clases CSS personalizadas
  @Input() modalClass = '';
  @Input() backdropClass = '';
  @Input() overlayClass = 'bg-opacity-65';
  @Input() headerClass = '';
  @Input() contentClass = '';
  @Input() footerClass = '';
  @Input() confirmButtonClass = '';
  @Input() cancelButtonClass = '';

  // Contenido personalizado del footer
  @Input() footerLeftContent?: string;
  @Input() footerLeftTemplate?: any;
  @Input() footerActionsTemplate?: any;

  // Eventos
  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Output() closeModal = new EventEmitter<void>();
  @Output() opened = new EventEmitter<void>();
  @Output() closed = new EventEmitter<void>();

  // ID para accesibilidad
  private modalId = 'modal-' + Math.random().toString(36).substr(2, 9);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['open']) {
      const newValue = changes['open'].currentValue;

      if (newValue) {
        this.onOpen();
      } else {
        this.onClose();
      }
    }

    // Configurar título ID si no está definido
    if (!this.titleId) {
      this.titleId = this.modalId + '-title';
    }
  }

  ngOnInit() {
    // Configurar listener para tecla Escape
    if (this.closeOnEscape) {
      document.addEventListener('keydown', this.handleKeydown.bind(this));
    }

    // Generar ID único para el título si no se proporciona
    if (!this.titleId) {
      this.titleId = this.modalId + '-title';
    }
  }

  ngOnDestroy() {
    // Limpiar listener
    document.removeEventListener('keydown', this.handleKeydown.bind(this));
  }

  // Métodos públicos
  close() {
    this.open = false;
    this.closeModal.emit();
  }

  onBackgroundClick(event: MouseEvent) {
    if (!this.closeOnBackdropClick) return;

    if (event.target === event.currentTarget) {
      this.close();
    }
  }

  onConfirm() {
    if (!this.loading) {
      this.confirm.emit();
    }
  }

  onCancel() {
    if (!this.loading) {
      this.cancel.emit();
    }
  }

  // Métodos privados
  private handleKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape' && this.open && this.closeOnEscape) {
      this.close();
    }
  }

  private onOpen() {
    // Bloquear scroll del body cuando el modal está abierto
    document.body.style.overflow = 'hidden';
    this.opened.emit();
  }

  private onClose() {
    // Restaurar scroll del body
    document.body.style.overflow = '';
    this.closed.emit();
  }

  // Métodos para obtener clases y estilos
  getModalClasses(): string {
    const sizeClasses = {
      xs: 'modal-xs max-w-xs',
      sm: 'modal-sm max-w-sm',
      md: 'modal-md max-w-md',
      lg: 'modal-lg max-w-lg',
      xl: 'modal-xl max-w-xl',
      full: 'modal-full w-full h-full max-w-none max-h-none',
      auto: 'modal-auto max-w-4xl',
    };

    const baseClasses = 'modal-theme w-full relative';
    const sizeClass = sizeClasses[this.size] || sizeClasses['md'];

    return `${baseClasses} ${sizeClass} ${this.modalClass}`.trim();
  }

  getModalStyles(): string {
    const styles: string[] = [];

    if (this.width) styles.push(`width: ${this.width}`);
    if (this.height) styles.push(`height: ${this.height}`);
    if (this.maxWidth) styles.push(`max-width: ${this.maxWidth}`);
    if (this.maxHeight) styles.push(`max-height: ${this.maxHeight}`);
    if (this.minWidth) styles.push(`min-width: ${this.minWidth}`);
    if (this.minHeight) styles.push(`min-height: ${this.minHeight}`);

    return styles.join('; ');
  }

  getHeaderClasses(): string {
    return `${this.headerClass}`.trim();
  }

  getContentClasses(): string {
    return `${this.contentClass}`.trim();
  }

  getContentStyles(): string {
    if (this.height) {
      return `max-height: calc(${this.height} - 120px)`;
    }
    return '';
  }

  getFooterClasses(): string {
    return `${this.footerClass}`.trim();
  }
}
