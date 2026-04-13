import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

@Component({
  selector: 'app-test-sidebar-translation',
  standalone: true,
  imports: [CommonModule, TranslatePipe],
  template: `
    <div
      style="position: fixed; top: 0; left: 0; width: 100%; background: red; color: white; padding: 10px; z-index: 9999; font-family: monospace; font-size: 12px;"
    >
      <h3>Prueba de Traducción del Sidebar</h3>

      <div style="margin-bottom: 10px;">
        <strong>Idioma actual:</strong> {{ 'header.title' | translate }}
      </div>

      <div style="margin-bottom: 10px;">
        <strong>Prueba de categorías:</strong>
        <div style="margin-left: 20px;">
          <div>
            sidebar.categories.employment:
            {{ 'sidebar.categories.employment' | translate }}
          </div>
          <div>
            sidebar.categories.education:
            {{ 'sidebar.categories.education' | translate }}
          </div>
          <div>
            sidebar.categories.finance:
            {{ 'sidebar.categories.finance' | translate }}
          </div>
          <div>
            sidebar.categories.social:
            {{ 'sidebar.categories.social' | translate }}
          </div>
          <div>
            sidebar.categories.housing:
            {{ 'sidebar.categories.housing' | translate }}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <strong>Prueba de acciones:</strong>
        <div style="margin-left: 20px;">
          <div>
            sidebar.actions.searchJob:
            {{ 'sidebar.actions.searchJob' | translate }}
          </div>
          <div>
            sidebar.actions.requestPromotion:
            {{ 'sidebar.actions.requestPromotion' | translate }}
          </div>
          <div>
            sidebar.actions.searchCourse:
            {{ 'sidebar.actions.searchCourse' | translate }}
          </div>
          <div>
            sidebar.actions.scholarships:
            {{ 'sidebar.actions.scholarships' | translate }}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <strong>Prueba de descripciones:</strong>
        <div style="margin-left: 20px;">
          <div>
            sidebar.descriptions.jobSearch:
            {{ 'sidebar.descriptions.jobSearch' | translate }}
          </div>
          <div>
            sidebar.descriptions.promotionRequest:
            {{ 'sidebar.descriptions.promotionRequest' | translate }}
          </div>
          <div>
            sidebar.descriptions.courseSearch:
            {{ 'sidebar.descriptions.courseSearch' | translate }}
          </div>
          <div>
            sidebar.descriptions.scholarships:
            {{ 'sidebar.descriptions.scholarships' | translate }}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <strong>Prueba de costTypes:</strong>
        <div style="margin-left: 20px;">
          <div>
            sidebar.costTypes.pa: {{ 'sidebar.costTypes.pa' | translate }}
          </div>
          <div>
            sidebar.costTypes.risk: {{ 'sidebar.costTypes.risk' | translate }}
          </div>
          <div>
            sidebar.costTypes.none: {{ 'sidebar.costTypes.none' | translate }}
          </div>
        </div>
      </div>

      <div style="margin-bottom: 10px;">
        <strong>Prueba de userNav:</strong>
        <div style="margin-left: 20px;">
          <div>userNav.profile: {{ 'userNav.profile' | translate }}</div>
          <div>userNav.account: {{ 'userNav.account' | translate }}</div>
        </div>
      </div>
    </div>
  `,
  styles: [],
})
export class TestSidebarTranslationComponent {
  constructor() {}
}
