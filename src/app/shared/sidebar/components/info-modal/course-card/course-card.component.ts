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
  imports: [CommonModule, DatePipe, SpinnerComponent],
  template: `
    <div
      class="theme-card course-card compact"
      [class.locked]="course.locked"
      [class.inactive]="!course.active"
    >
      <!-- Encabezado compacto -->
      <div class="compact-header">
        <div class="header-top">
          <h3 class="theme-text course-title">{{ course.name }}</h3>
          <div class="header-badges">
            <span
              class="theme-tag-info badge category"
              [class]="'category-' + course.category"
            >
              {{ getCategoryLabel(course.category) }}
            </span>
            <span
              class="theme-tag-warning badge difficulty"
              [class]="'difficulty-' + course.difficulty?.toLowerCase()"
            >
              {{ getDifficultyLabel(course.difficulty) }}
            </span>
          </div>
        </div>

        <div class="header-bottom">
          <span class="theme-muted course-code">{{ course.code }}</span>
          <span class="theme-muted separator">•</span>
          <span class="theme-muted">ID: {{ course.id }}</span>
          <span class="theme-muted separator">•</span>
          <span class="theme-tag-muted badge type">{{
            getTypeLabel(course.type)
          }}</span>
          @if (course.repeatable) {
            <span class="theme-tag-success badge repeatable">↻</span>
          }
        </div>
      </div>

      <!-- Descripción compacta -->
      <p class="theme-text-secondary course-description">
        {{ course.description }}
      </p>

      <!-- Grid de estadísticas compacto -->
      <div class="compact-stats-grid">
        <div class="stat-item">
          <span class="theme-muted stat-icon material-icons">access_time</span>
          <div class="stat-content">
            <span class="theme-muted stat-label">Duración</span>
            <span class="theme-text stat-value"
              >{{ course.durationHours }}h</span
            >
          </div>
        </div>

        <div class="stat-item">
          <span class="theme-muted stat-icon material-icons">attach_money</span>
          <div class="stat-content">
            <span class="theme-muted stat-label">Costo</span>
            <span class="theme-text stat-value">{{
              course.cost | currency: 'USD' : 'symbol' : '1.0-0'
            }}</span>
          </div>
        </div>

        <div class="stat-item">
          <span class="theme-muted stat-icon material-icons"
            >military_tech</span
          >
          <div class="stat-content">
            <span class="theme-muted stat-label">XP</span>
            <span class="theme-text stat-value">{{
              course.academicXpReward
            }}</span>
          </div>
        </div>

        <div class="stat-item">
          <span class="theme-muted stat-icon material-icons">bolt</span>
          <div class="stat-content">
            <span class="theme-muted stat-label">Esfuerzo</span>
            <span class="theme-text stat-value">{{ course.effort }}/100</span>
          </div>
        </div>
      </div>

      <!-- Requisitos en línea compacta -->
      <div class="compact-requirements">
        <div class="requirement-line">
          <span class="theme-muted req-label"
            ><span class="material-icons">library_books</span> Nivel:</span
          >
          <span class="theme-text req-value">{{
            getEducationLevelLabel(course.minEducationLevel)
          }}</span>

          <span class="theme-muted req-label"
            ><span class="material-icons">track_changes</span> Nivel
            académico:</span
          >
          <span class="theme-text req-value">{{
            course.minAcademicLevel
          }}</span>

          <span class="theme-muted req-label"
            ><span class="material-icons">auto_awesome</span> XP min:</span
          >
          <span class="theme-text req-value">{{ course.minAcademicXp }}</span>

          <span class="theme-muted req-label"
            ><span class="material-icons">rocket_launch</span> XP max:</span
          >
          <span class="theme-text req-value">{{ course.maxAcademicXp }}</span>
        </div>
      </div>

      <!-- Carreras y habilidades en línea -->
      <div class="compact-tags-section">
        @if (course.allowedCareers && course.allowedCareers.length > 0) {
          <div class="tags-group">
            <span class="theme-muted tags-label"
              ><span class="material-icons">workspace_premium</span>
            </span>
            <div class="tags-container">
              @for (career of course.allowedCareers; track career) {
                <span class="theme-tag-info-light tag">{{
                  getCareerLabel(career)
                }}</span>
              }
            </div>
          </div>
        }

        @if (course.skillsUnlocked && course.skillsUnlocked.length > 0) {
          <div class="tags-group">
            <span class="theme-muted tags-label"
              ><span class="material-icons">auto_awesome</span>
            </span>
            <div class="tags-container">
              @for (skill of course.skillsUnlocked; track skill) {
                <span class="theme-tag-success tag">{{ skill }}</span>
              }
            </div>
          </div>
        }
      </div>

      <!-- Sección de Stats del Personaje -->
      @if (course.stats) {
        <div class="stats-section">
          <h4 class="stats-title">
            <span class="material-icons">analytics</span>
            Estadísticas del Personaje
          </h4>
          <div class="stats-grid">
            @for (stat of getStatsArray(); track stat.key) {
              <div class="stat-card">
                <div class="stat-header">
                  <span class="material-icons stat-icon">{{ getStatIcon(stat.key) }}</span>
                  <span class="stat-name">{{ stat.label }}</span>
                </div>
                <div class="stat-value-container">
                  <div class="stat-bar">
                    <div
                      class="stat-bar-fill"
                      [style.width.%]="getStatPercentage(stat.value, stat.key)"
                    ></div>
                  </div>
                  <span class="stat-number">{{ stat.value }}</span>
                </div>
              </div>
            }
          </div>
        </div>
      }

      <!-- Estado y progreso compacto -->
      <div class="compact-status-grid">
        <div class="status-item">
          <span class="theme-muted status-label">Estado:</span>
          <span class="theme-text status-value" [class]="getStatusClass()">
            {{ getStatusText() }}
          </span>
        </div>

        <div class="status-item">
          <span class="theme-muted status-label">Repetible:</span>
          <span
            class="theme-text status-value"
            [class.text-success]="course.repeatable"
            [class.text-muted]="!course.repeatable"
          >
            {{ course.repeatable ? 'Sí' : 'No' }}
          </span>
        </div>

        @if (course.decayRate !== null) {
          <div class="status-item">
            <span class="theme-muted status-label">Decay Rate:</span>
            <span class="theme-text status-value">{{ course.decayRate }}</span>
          </div>
        }

        @if (course.xp !== null) {
          <div class="status-item">
            <span class="theme-muted status-label">Progreso:</span>
            <span class="theme-text status-value">
              Nvl {{ course.level || 0 }} ({{ course.xp }} XP)
            </span>
          </div>
        }

        @if (course.lastPracticed) {
          <div class="status-item">
            <span class="theme-muted status-label">Última vez:</span>
            <span class="theme-text status-value">{{
              course.lastPracticed | date: 'dd/MM/yy'
            }}</span>
          </div>
        }

        @if (course.locked !== null) {
          <div class="status-item">
            <span class="theme-muted status-label">Bloqueado:</span>
            <span class="theme-text status-value">
              {{ course.locked ? 'Sí' : 'No' }}
            </span>
          </div>
        }
      </div>

      <!-- Footer compacto -->
      <div class="compact-footer">
        @if (course.locked || !course.active) {
          <div
            class="status-message"
            [class]="course.locked ? 'locked' : 'inactive'"
          >
            <span class="material-icons">{{
              course.locked ? 'lock' : 'pause'
            }}</span>
            <span>{{ course.locked ? 'Bloqueado' : 'Inactivo' }}</span>
          </div>
        }

        <div class="footer-buttons">
          <button class="btn-secondary" (click)="back()">
            <span class="material-icons btn-icon">arrow_back</span>
            <span>Atrás</span>
          </button>
          @if (buttons === true) {
            <button
              class="btn-primary"
              [class.disabled]="!course.active || course.locked"
              [disabled]="!course.active || course.locked"
              (click)="onSubscribeClick()"
            >
              @if (isLoading) {
                <app-spinner
                  [fullScreen]="false"
                  [type]="'circle'"
                  [size]="'xs'"
                  [color]="'theme'"
                >
                </app-spinner>
              } @else {
                <span class="material-icons btn-icon">{{ getButtonIcon() }}</span>
              }
              <span>{{ getButtonText() }}</span>
            </button>
            @if (setDisabledButton(course)) {
              <span class="small">No tienes dinero suficiente</span>
            }
          }
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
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
  @Input() isLoading: boolean = false;
  @Input() balance: number = 0;
  @Output() subscribe = new EventEmitter<Course>();
  @Output() viewDetails = new EventEmitter<Course>();
  @Output() backDetails = new EventEmitter<boolean>();

  // Mapeo de categorías
  private categoryLabels: { [key: string]: string } = {
    technology: 'Tecnología',
    science: 'Ciencia',
    business: 'Negocios',
    arts: 'Artes',
    health: 'Salud',
    education: 'Educación',
  };

  // Mapeo de dificultades
  private difficultyLabels: { [key: string]: string } = {
    BASIC: 'Básico',
    INTERMEDIATE: 'Intermedio',
    ADVANCED: 'Avanzado',
    EXPERT: 'Experto',
  };

  // Mapeo de carreras
  private careerLabels: { [key: string]: string } = {
    technology: 'Tecnología',
    science: 'Ciencia',
    engineering: 'Ingeniería',
    medicine: 'Medicina',
    business: 'Negocios',
    arts: 'Artes',
  };

  // Mapeo de tipos
  private typeLabels: { [key: string]: string } = {
    COURSE: 'Curso',
    WORKSHOP: 'Taller',
    SEMINAR: 'Seminario',
    TUTORIAL: 'Tutorial',
  };

  // Mapeo de niveles educativos
  private educationLevelLabels: { [key: string]: string } = {
    highschool: 'Bachillerato',
    bachelor: 'Licenciatura',
    master: 'Maestría',
    doctorate: 'Doctorado',
    none: 'Sin requisito',
  };

  // Mapeo de estadísticas
  private statLabels: { [key: string]: string } = {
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

  @Input() buttons: boolean = true;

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
    const icons: { [key: string]: string } = {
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
    const maxValues: { [key: string]: number } = {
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
