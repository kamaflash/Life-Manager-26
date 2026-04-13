import {
  Component,
  Input,
  Output,
  EventEmitter,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { Course } from '../../../../../core/interfaces';
import { SpinnerComponent } from '../../../../spinner/spinner.component';

@Component({
  selector: 'app-course-card',
  standalone: true,
  imports: [CommonModule, DatePipe],
  template: `
    <div
      class="course-detail"
      [class.locked]="course.locked"
      [class.inactive]="!course.active"
    >
      <!-- ========== CABECERA (fila única) ========== -->
      <div class="header-section p-5 pt-0 border-b theme-border">
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <h2 class="text-xl font-bold theme-text mb-1.5">
              {{ course.name }}
            </h2>
            <div class="flex flex-wrap items-center gap-2">
              <!-- Categoría -->
              <span
                class="theme-tag-info rounded-full px-3 py-1 text-xs font-medium"
                [class]="'category-' + course.category"
              >
                {{ getCategoryLabel(course.category) }}
              </span>
              <!-- Dificultad -->
              <span
                class="theme-tag-success rounded-full px-3 py-1 text-xs font-medium"
                [class]="'difficulty-' + course.difficulty.toLowerCase()"
              >
                {{ getDifficultyLabel(course.difficulty) }}
              </span>
              <!-- Estado -->
              <span
                class="rounded-full px-3 py-1 text-xs font-medium"
                [ngClass]="
                  course.active && !course.locked
                    ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300'
                    : course.locked
                      ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300'
                      : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-300'
                "
              >
                <span class="material-icons text-xs align-text-bottom mr-0.5">
                  {{
                    course.active && !course.locked
                      ? 'check_circle'
                      : course.locked
                        ? 'lock'
                        : 'pause'
                  }}
                </span>
                {{ getStatusText() }}
              </span>
              <!-- Tipo -->
              <span
                class="theme-tag-default rounded-full px-3 py-1 text-xs bg-gray-100 dark:bg-gray-700"
              >
                {{ getTypeLabel(course.type) }}
              </span>
              <!-- Repetible -->
              <span
                *ngIf="course.repeatable"
                class="rounded-full px-3 py-1 text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-200"
              >
                ↻ Repetible
              </span>
            </div>
            <!-- Código e ID -->
            <div class="flex flex-wrap items-center gap-2 mt-2">
              <span
                class="theme-muted text-xs font-mono px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
              >
                {{ course.code }}
              </span>
              <span
                class="theme-muted text-xs font-mono px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
              >
                ID: {{ course.id }}
              </span>
            </div>
          </div>
          <!-- Badge de bloqueo/inactivo opcional -->
          <div
            *ngIf="course.locked || !course.active"
            class="theme-muted text-xs font-mono px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded-md"
          >
            {{ course.locked ? 'Bloqueado' : 'Inactivo' }}
          </div>
        </div>
      </div>

      <!-- ========== CONTENIDO PRINCIPAL (dos columnas) ========== -->
      <div class="main-content two-columns">
        <!-- COLUMNA IZQUIERDA -->
        <div class="left-column">
          <!-- Habilidades desbloqueadas -->
          <div class="px-5 pb-3 p-5 ">
            <h4 class="text-sm font-semibold theme-text mb-2 flex items-center">
              <span class="material-icons text-base mr-1">auto_awesome</span>
              Habilidades desbloqueadas
            </h4>
            <div class="flex flex-wrap gap-1.5">
              <span
                *ngFor="let skill of course.skillsUnlocked"
                class="theme-tag-info rounded-full px-3 py-1 text-xs flex items-center gap-1"
              >
                <span class="material-icons text-xs">check_circle</span>
                {{ skill }}
              </span>
              <span
                *ngIf="!course.skillsUnlocked?.length"
                class="theme-muted text-xs"
              >
                Ninguna
              </span>
            </div>
          </div>

          <!-- Carreras permitidas -->
          <div *ngIf="course.allowedCareers?.length" class="px-5 pb-3">
            <h4 class="text-sm font-semibold theme-text mb-2 flex items-center">
              <span class="material-icons text-base mr-1"
                >workspace_premium</span
              >
              Carreras permitidas
            </h4>
            <div class="flex flex-wrap gap-1.5">
              <span
                *ngFor="let career of course.allowedCareers"
                class="theme-tag-success rounded-full px-3 py-1 text-xs"
              >
                {{ getCareerLabel(career) }}
              </span>
            </div>
          </div>

          <!-- Requisitos -->
          <div class="px-5 pb-3">
            <h4 class="text-sm font-semibold theme-text mb-2 flex items-center">
              <span class="material-icons text-base mr-1">assignment</span>
              Requisitos
            </h4>
            <div class="theme-panel rounded-lg p-4 space-y-3">
              <div class="flex flex-wrap gap-x-4 gap-y-2 text-sm">
                <span
                  ><span class="theme-muted">Nivel educativo:</span>
                  {{ getEducationLevelLabel(course.minEducationLevel) }}</span
                >
                <span
                  ><span class="theme-muted">Nivel académico:</span>
                  {{ course.minAcademicLevel }}</span
                >
                <span
                  ><span class="theme-muted">XP mínima:</span>
                  {{ course.minAcademicXp }}</span
                >
                <span
                  ><span class="theme-muted">XP máxima:</span>
                  {{ course.maxAcademicXp }}</span
                >
              </div>
            </div>
          </div>
        </div>

        <!-- COLUMNA DERECHA -->
        <div class="right-column">
          <!-- Métricas clave -->
          <div class="grid grid-cols-2 md:grid-cols-4 gap-3 p-5">
            <div class="theme-panel rounded-lg p-3 text-center">
              <div class="text-xl font-bold theme-accent-text">
                {{ course.durationHours }}
              </div>
              <div class="theme-muted text-xs mt-0.5">Horas</div>
            </div>
            <div class="theme-panel rounded-lg p-3 text-center">
              <div class="text-xl font-bold theme-accent-text">
                {{ course.cost | currency: 'USD' : 'symbol' : '1.0-0' }}
              </div>
              <div class="theme-muted text-xs mt-0.5">Costo</div>
            </div>
            <div class="theme-panel rounded-lg p-3 text-center">
              <div class="text-xl font-bold theme-accent-text">
                {{ course.academicXpReward }}
              </div>
              <div class="theme-muted text-xs mt-0.5">XP</div>
            </div>
            <div class="theme-panel rounded-lg p-3 text-center">
              <div class="text-xl font-bold theme-accent-text">
                {{ course.effort }}/100
              </div>
              <div class="theme-muted text-xs mt-0.5">Esfuerzo</div>
            </div>
          </div>

          <!-- Descripción -->
          <div class="px-5 pb-3">
            <div class="theme-panel rounded-lg p-4">
              <p class="text-sm theme-text leading-relaxed">
                {{ course.description }}
              </p>
            </div>
          </div>
          <!-- Estado y progreso -->
          <div class="px-5 pb-3">
            <div class="theme-panel rounded-lg p-4">
              <div class="grid grid-cols-1 gap-3 text-sm">
                <div>
                  <span class="theme-muted block text-xs">Estado</span>
                  <span
                    class="theme-text font-medium"
                    [class]="getStatusClass()"
                  >
                    {{ getStatusText() }}
                  </span>
                </div>
                <div>
                  <span class="theme-muted block text-xs">Repetible</span>
                  <span
                    class="theme-text font-medium"
                    [class.text-green-600]="course.repeatable"
                    [class.text-gray-400]="!course.repeatable"
                  >
                    {{ course.repeatable ? 'Sí' : 'No' }}
                  </span>
                </div>
                <div *ngIf="course.decayRate !== null">
                  <span class="theme-muted block text-xs">Decay Rate</span>
                  <span class="theme-text font-medium">{{
                    course.decayRate
                  }}</span>
                </div>
                <div *ngIf="course.xp !== null">
                  <span class="theme-muted block text-xs">Progreso</span>
                  <span class="theme-text font-medium">
                    Nvl {{ course.level || 0 }} ({{ course.xp }} XP)
                  </span>
                </div>
                <div *ngIf="course.lastPracticed">
                  <span class="theme-muted block text-xs">Última vez</span>
                  <span class="theme-text font-medium">{{
                    course.lastPracticed | date: 'dd/MM/yy'
                  }}</span>
                </div>
                <div *ngIf="course.locked !== null">
                  <span class="theme-muted block text-xs">Bloqueado</span>
                  <span class="theme-text font-medium">
                    {{ course.locked ? 'Sí' : 'No' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <!-- ========== ESTADÍSTICAS DEL PERSONAJE (fila completa) ========== -->
      <div
        *ngIf="course.stats"
        class="stats-full-row p-5 border-b theme-border"
      >
        <h4 class="text-sm font-semibold theme-text mb-2 flex items-center">
          <span class="material-icons text-base mr-1">analytics</span>
          Estadísticas del personaje
        </h4>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
          <div
            *ngFor="let stat of getStatsArray()"
            class="theme-panel rounded-lg p-3"
          >
            <div class="flex items-center gap-2 mb-2">
              <span class="material-icons text-base theme-muted">{{
                getStatIcon(stat.key)
              }}</span>
              <span class="text-xs font-medium theme-text">{{
                stat.label
              }}</span>
            </div>
            <div class="flex items-center gap-2">
              <div
                class="flex-1 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden"
              >
                <div
                  class="h-full rounded-full"
                  [style.width.%]="getStatPercentage(stat.value, stat.key)"
                  style="background: var(--header-grad)"
                ></div>
              </div>
              <span class="text-sm font-bold theme-text">{{ stat.value }}</span>
            </div>
          </div>
        </div>
      </div>
      <!-- ========== FOOTER (fila única) ========== -->
      <div class="footer-section border-t theme-border p-5">
        <div class="flex gap-3">
          <button
            class="flex-1 theme-btn-secondary text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            (click)="back()"
          >
            <span class="material-icons">arrow_back</span>
            Atrás
          </button>
          <button
            *ngIf="buttons === true"
            class="flex-1 theme-btn text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 shadow-md shadow-blue-200 dark:shadow-none disabled:opacity-50"
            [disabled]="setDisabledButton(course)"
            (click)="onSubscribeClick()"
          >
            <span
              *ngIf="isLoading"
              class="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"
            ></span>
            <span class="material-icons" *ngIf="!isLoading">{{
              getButtonIcon()
            }}</span>
            {{ getButtonText() }}
          </button>
        </div>
      </div>
    </div>

    <!-- Mensaje de error si no hay curso (opcional) -->
    <ng-template #noCourse>
      <div class="rounded-xl overflow-hidden p-6 text-center theme-muted">
        No hay datos del curso disponibles.
      </div>
    </ng-template>
  `,
  styles: [
    `
      :host {
        display: block;
      }
      /* Layout principal */
      .course-detail {
        background-color: var(--bg);
        border-radius: 0.75rem;
        overflow: hidden;
      }

      /* Contenedor de dos columnas para el contenido principal */
      .two-columns {
        display: grid;
        grid-template-columns: 1fr;
        gap: 0;
      }

      @media (min-width: 768px) {
        .two-columns {
          grid-template-columns: 1fr 1fr;
        }
        .left-column {
        }
      }

      /* Fila completa de estadísticas */
      .stats-full-row {
        background: color-mix(in srgb, var(--bg) 98%, var(--text) 2%);
      }

      /* Ajustes responsivos */
      @media (max-width: 767px) {
        .stats-full-row .grid {
          grid-template-columns: repeat(2, 1fr);
        }
        .left-column,
        .right-column {
          padding-bottom: 0.5rem;
        }
      }
      .course-card.compact {
        border-radius: 10px;
        padding: 1rem;
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        max-height: calc(100vh - 100px);
        overflow-y: auto;
        background-color: var(--bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }

      /* Encabezado compacto */
      .compact-header {
        margin-bottom: 0.25rem;
      }

      .header-top {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        gap: 0.75rem;
        margin-bottom: 0.5rem;
      }

      .course-title {
        font-size: 1.1rem;
        font-weight: 600;
        margin: 0;
        line-height: 1.3;
        flex: 1;
        color: var(--text);
      }

      .header-badges {
        display: flex;
        gap: 0.35rem;
        flex-wrap: wrap;
        justify-content: flex-end;
        min-width: fit-content;
      }

      .header-bottom {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        flex-wrap: wrap;
        font-size: 0.8rem;
      }

      .separator {
        opacity: 0.5;
        color: var(--muted);
      }

      .badge {
        padding: 0.2rem 0.6rem;
        border-radius: 12px;
        font-size: 0.7rem;
        font-weight: 600;
        border: none;
        white-space: nowrap;
      }

      /* Categorías y dificultades usando variables CSS */
      .category-technology {
        background: color-mix(in srgb, var(--header-grad) 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .category-science {
        background: color-mix(in srgb, #10b981 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .category-business {
        background: color-mix(in srgb, #f59e0b 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .category-arts {
        background: color-mix(in srgb, #8b5cf6 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .category-health {
        background: color-mix(in srgb, #ef4444 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .category-education {
        background: color-mix(in srgb, #8b5cf6 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }

      .difficulty-basic {
        background: color-mix(in srgb, #10b981 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .difficulty-intermediate {
        background: color-mix(in srgb, #f59e0b 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .difficulty-advanced {
        background: color-mix(in srgb, #ef4444 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }
      .difficulty-expert {
        background: color-mix(in srgb, #8b5cf6 20%, transparent);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }

      /* Descripción */
      .course-description {
        font-size: 0.85rem;
        line-height: 1.4;
        margin: 0;
        color: var(--muted);
      }

      /* Estadísticas compactas */
      .compact-stats-grid {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 0.5rem;
        padding: 0.75rem;
        background: color-mix(in srgb, var(--text) 5%, transparent);
        border-radius: 8px;
        margin: 0.25rem 0;
        border: 1px solid var(--btn-primary-border);
      }

      .stat-item {
        display: flex;
        align-items: center;
        gap: 0.35rem;
      }

      .stat-icon {
        font-size: 1.1rem;
        opacity: 0.8;
        color: var(--muted);
      }

      .stat-content {
        display: flex;
        flex-direction: column;
      }

      .stat-label {
        font-size: 0.7rem;
        text-transform: uppercase;
        letter-spacing: 0.03em;
        color: var(--muted);
      }

      .stat-value {
        font-size: 0.9rem;
        font-weight: 600;
        line-height: 1;
        color: var(--text);
      }

      /* Requisitos en línea */
      .compact-requirements {
        padding: 0.5rem;
        background: color-mix(in srgb, var(--text) 5%, transparent);
        border-radius: 8px;
        margin: 0.25rem 0;
        border: 1px solid var(--btn-primary-border);
      }

      .requirement-line {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.8rem;
      }

      .req-label {
        font-weight: 500;
        white-space: nowrap;
        color: var(--muted);
      }

      .req-value {
        font-weight: 600;
        margin-right: 0.5rem;
        color: var(--text);
      }

      /* Tags compactos */
      .compact-tags-section {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin: 0.25rem 0;
      }

      .tags-group {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .tags-label {
        font-size: 0.9rem;
        margin-top: 0.1rem;
        flex-shrink: 0;
        color: var(--muted);
      }

      .tags-container {
        display: flex;
        flex-wrap: wrap;
        gap: 0.3rem;
        flex: 1;
      }

      .tag {
        padding: 0.15rem 0.5rem;
        border-radius: 6px;
        font-size: 0.75rem;
        font-weight: 500;
        white-space: nowrap;
        border: 1px solid var(--btn-primary-border);
      }

      /* Sección de Stats del Personaje */
      .stats-section {
        background: color-mix(in srgb, var(--header-grad) 5%, transparent);
        border-radius: 10px;
        padding: 1rem;
        margin: 0.5rem 0;
        border: 1px solid var(--btn-primary-border);
      }

      .stats-title {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.9rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.75rem 0;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.75rem;
      }

      .stat-card {
        background: color-mix(in srgb, var(--bg) 90%, var(--text) 10%);
        border-radius: 8px;
        padding: 0.75rem;
        border: 1px solid var(--btn-primary-border);
      }

      .stat-header {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
      }

      .stat-card .stat-icon {
        font-size: 1rem;
        color: var(--muted);
      }

      .stat-name {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text);
        text-transform: capitalize;
      }

      .stat-value-container {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .stat-bar {
        flex: 1;
        height: 6px;
        background: color-mix(in srgb, var(--text) 10%, transparent);
        border-radius: 3px;
        overflow: hidden;
      }

      .stat-bar-fill {
        height: 100%;
        border-radius: 3px;
        transition: width 0.3s ease;
        background: var(--header-grad);
      }

      .stat-number {
        font-size: 0.9rem;
        font-weight: 700;
        min-width: 2rem;
        text-align: right;
        color: var(--text);
      }

      /* Estado compacto */
      .compact-status-grid {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.5rem;
        padding: 0.5rem;
        background: color-mix(in srgb, var(--text) 5%, transparent);
        border-radius: 8px;
        margin: 0.25rem 0;
        border: 1px solid var(--btn-primary-border);
      }

      .status-item {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        font-size: 0.8rem;
      }

      .status-label {
        font-weight: 500;
        opacity: 0.8;
        color: var(--muted);
      }

      .status-value {
        font-weight: 600;
        color: var(--text);
      }

      .text-success {
        color: color-mix(in srgb, #10b981 80%, var(--text) 20%);
      }

      .text-muted {
        opacity: 0.6;
        color: var(--muted);
      }

      .active {
        color: color-mix(in srgb, #10b981 80%, var(--text) 20%);
      }

      .locked {
        color: color-mix(in srgb, #ef4444 80%, var(--text) 20%);
      }

      .inactive {
        color: color-mix(in srgb, #f59e0b 80%, var(--text) 20%);
      }

      /* Footer compacto */
      .compact-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-top: 0.5rem;
        border-top: 1px solid var(--btn-primary-border);
        margin-top: 0.25rem;
      }

      .status-message {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        font-size: 0.8rem;
        font-weight: 500;
        padding: 0.3rem 0.6rem;
        border-radius: 6px;
        background: color-mix(in srgb, var(--text) 5%, transparent);
        border: 1px solid var(--btn-primary-border);
      }

      .status-message.locked {
        background: color-mix(in srgb, #ef4444 10%, transparent);
        color: color-mix(in srgb, #ef4444 80%, var(--text) 20%);
      }

      .status-message.inactive {
        background: color-mix(in srgb, #f59e0b 10%, transparent);
        color: color-mix(in srgb, #f59e0b 80%, var(--text) 20%);
      }

      .footer-buttons {
        display: flex;
        gap: 0.5rem;
        align-items: center;
      }

      .btn-secondary,
      .btn-primary {
        display: flex;
        align-items: center;
        gap: 0.4rem;
        padding: 0.5rem 0.75rem;
        border-radius: 6px;
        font-size: 0.8rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.15s ease;
        border: 1px solid var(--btn-primary-border);
        white-space: nowrap;
      }

      .btn-secondary {
        background: color-mix(in srgb, var(--text) 5%, transparent);
        color: var(--text);
      }

      .btn-secondary:hover:not(:disabled) {
        background: color-mix(in srgb, var(--text) 10%, transparent);
      }

      .btn-primary {
        background: var(--header-grad);
        color: var(--dropdown-text);
      }

      .btn-primary:hover:not(:disabled) {
        transform: translateY(-1px);
        box-shadow: 0 2px 6px color-mix(in srgb, var(--text) 20%, transparent);
      }

      .btn-primary.disabled {
        background: color-mix(in srgb, var(--text) 10%, transparent);
        color: var(--muted);
        cursor: not-allowed;
        opacity: 0.6;
      }

      .btn-icon {
        font-size: 0.9rem;
      }

      .small {
        font-size: 0.7rem;
        color: color-mix(in srgb, #ef4444 80%, var(--text) 20%);
        font-weight: 500;
      }

      /* Material Icons */
      .material-icons {
        font-size: inherit;
        vertical-align: middle;
        line-height: 1;
      }

      /* Responsive */
      @media (max-width: 768px) {
        .course-card.compact {
          padding: 0.75rem;
          gap: 0.5rem;
        }

        .compact-stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .compact-status-grid {
          grid-template-columns: 1fr;
        }

        .stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .header-top {
          flex-direction: column;
          gap: 0.5rem;
        }

        .header-badges {
          justify-content: flex-start;
        }

        .footer-buttons {
          flex-direction: column;
          width: 100%;
        }

        .btn-secondary,
        .btn-primary {
          width: 100%;
          justify-content: center;
        }
      }

      @media (max-width: 480px) {
        .stats-grid {
          grid-template-columns: 1fr;
        }
      }

      /* Scrollbar personalizado */
      .course-card.compact::-webkit-scrollbar {
        width: 4px;
      }

      .course-card.compact::-webkit-scrollbar-track {
        background: transparent;
      }

      .course-card.compact::-webkit-scrollbar-thumb {
        background: var(--muted);
        border-radius: 2px;
        opacity: 0.3;
      }

      .course-card.compact::-webkit-scrollbar-thumb:hover {
        opacity: 0.5;
      }
    `,
  ],
})
export class CourseCardComponent implements OnChanges {
  @Input({ required: true }) course!: Course;
  @Input() isLoading = false;
  @Input() balance = 0;
  @Output() subscribe = new EventEmitter<Course>();
  @Output() viewDetails = new EventEmitter<Course>();
  @Output() backDetails = new EventEmitter<boolean>();

  // Mapeo de categorías
  private categoryLabels: Record<string, string> = {
    technology: 'Tecnología',
    science: 'Ciencia',
    business: 'Negocios',
    arts: 'Artes',
    health: 'Salud',
    education: 'Educación',
  };

  // Mapeo de dificultades
  private difficultyLabels: Record<string, string> = {
    BASIC: 'Básico',
    INTERMEDIATE: 'Intermedio',
    ADVANCED: 'Avanzado',
    EXPERT: 'Experto',
  };

  // Mapeo de carreras
  private careerLabels: Record<string, string> = {
    technology: 'Tecnología',
    science: 'Ciencia',
    engineering: 'Ingeniería',
    medicine: 'Medicina',
    business: 'Negocios',
    arts: 'Artes',
  };

  // Mapeo de tipos
  private typeLabels: Record<string, string> = {
    COURSE: 'Curso',
    WORKSHOP: 'Taller',
    SEMINAR: 'Seminario',
    TUTORIAL: 'Tutorial',
  };

  // Mapeo de niveles educativos
  private educationLevelLabels: Record<string, string> = {
    highschool: 'Bachillerato',
    bachelor: 'Licenciatura',
    master: 'Maestría',
    doctorate: 'Doctorado',
    none: 'Sin requisito',
  };

  // Mapeo de estadísticas
  private statLabels: Record<string, string> = {
    intelligence: 'Inteligencia',
    charisma: 'Carisma',
    creativity: 'Creatividad',
    resilience: 'Resiliencia',
    health: 'Salud',
    energy: 'Energía',
    happiness: 'Felicidad',
    stress: 'Estrés',
    finances: 'Finanzas',
  };

  @Input() buttons = true;

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['balance']) {
      this.balance = changes['balance'].currentValue;
    }
  }

  getCategoryLabel(category: string): string {
    return this.categoryLabels[category] || category;
  }

  getDifficultyLabel(difficulty: string): string {
    return this.difficultyLabels[difficulty] || difficulty;
  }

  getCareerLabel(career: string): string {
    return this.careerLabels[career] || career;
  }

  getTypeLabel(type: string): string {
    return this.typeLabels[type] || type;
  }

  getEducationLevelLabel(level: string): string {
    return this.educationLevelLabels[level] || level;
  }

  getStatusClass(): string {
    if (this.course.locked) return 'locked';
    if (!this.course.active) return 'inactive';
    return 'active';
  }

  getStatusText(): string {
    if (this.course.locked) return 'Bloqueado';
    if (!this.course.active) return 'Inactivo';
    return 'Disponible';
  }

  getButtonText(): string {
    if (this.course.locked) {
      return 'Bloqueado';
    } else if (!this.course.active) {
      return 'Inactivo';
    } else if (this.course.xp !== null) {
      return 'Continuar';
    } else {
      return 'Suscribirse';
    }
  }

  getButtonIcon(): string {
    if (this.course.locked) {
      return 'lock';
    } else if (!this.course.active) {
      return 'pause';
    } else if (this.course.xp !== null) {
      return 'play_arrow';
    } else {
      return 'school';
    }
  }

  onSubscribeClick(): void {
    if (this.course.active && !this.course.locked) {
      this.subscribe.emit(this.course);
    }
  }

  back(): void {
    this.backDetails.emit(false);
  }

  setDisabledButton(course: Course): boolean {
    return course.cost > this.balance;
  }

  // Métodos para mostrar las estadísticas
  getStatsArray(): { key: string; label: string; value: number }[] {
    if (!this.course.stats) return [];

    return Object.entries(this.course.stats).map(([key, value]) => ({
      key,
      label: this.statLabels[key] || key,
      value: value as number,
    }));
  }

  getStatIcon(statKey: string): string {
    const icons: Record<string, string> = {
      intelligence: 'psychology',
      charisma: 'people',
      creativity: 'palette',
      resilience: 'shield',
      health: 'favorite',
      energy: 'bolt',
      happiness: 'emoji_emotions',
      stress: 'warning',
      finances: 'attach_money',
    };
    return icons[statKey] || 'info';
  }

  getStatPercentage(value: number, statKey: string): number {
    // Valores máximos para cada estadística
    const maxValues: Record<string, number> = {
      intelligence: 100,
      charisma: 100,
      creativity: 100,
      resilience: 100,
      health: 100,
      energy: 100,
      happiness: 100,
      stress: 100,
      finances: 1000,
    };

    const max = maxValues[statKey] || 100;
    return Math.min((value / max) * 100, 100);
  }
}
