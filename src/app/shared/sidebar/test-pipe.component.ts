import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-test-pipe',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div
      style="position: fixed; top: 0; left: 0; width: 100%; background: red; color: white; padding: 10px; z-index: 9999; font-family: monospace; font-size: 12px;"
    >
      <h3>Prueba de Pipe de Traducción</h3>

      <div style="margin-bottom: 10px;">
        <strong>Prueba directa del pipe:</strong>
        <div style="margin-left: 20px;">
          <div>header.title: {{ 'header.title' | translate }}</div>
          <div>
            sidebar.categories.employment:
            {{ 'sidebar.categories.employment' | translate }}
          </div>
          <div>
            sidebar.actions.searchJob:
            {{ 'sidebar.actions.searchJob' | translate }}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <strong>Prueba de claves que deberían existir:</strong>
        <div style="margin-left: 20px;">
          <div>
            sidebar.quickActions: {{ 'sidebar.quickActions' | translate }}
          </div>
          <div>
            sidebar.categories.education:
            {{ 'sidebar.categories.education' | translate }}
          </div>
          <div>
            sidebar.actions.requestPromotion:
            {{ 'sidebar.actions.requestPromotion' | translate }}
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [],
})
export class TestPipeComponent {
  constructor() {}
}
