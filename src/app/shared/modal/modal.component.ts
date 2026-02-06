import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";

// ...imports siguen igual
@Component({
  selector: "app-modal",
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="open"
      class="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50"
      (click)="onBackgroundClick()"
    >
      <div
        class="modal-theme w-full max-w-lg p-6 relative"
        (click)="$event.stopPropagation()"
      >
        <!-- Header -->
        <div class="flex justify-between items-center modal-theme-header">
          <h3>{{ title }}</h3>
          <button
            class="text-gray-500 hover:text-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
            (click)="close()"
          >✕</button>
        </div>

        <!-- Contenido -->
        <div class="modal-theme-content">
          <ng-content></ng-content>
        </div>

        <!-- Footer -->
        <div class="flex justify-end gap-2 modal-theme-footer">
          <button *ngIf="cancelText" class="header-btn" (click)="cancel.emit()">
            {{ cancelText }}
          </button>
          <button *ngIf="confirmText" class="header-btn header-btn-primary" (click)="confirm.emit()">
            {{ confirmText }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class ModalComponent {
  @Input() open = false;
  @Input() title = "Modal Title";
  @Input() confirmText = "Confirm";
  @Input() cancelText = "Cancel";

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
  @Output() closeModal = new EventEmitter<void>();

  close() {
    this.open = false;
    this.closeModal.emit();
  }

  onBackgroundClick() {
    this.close();
  }
}
