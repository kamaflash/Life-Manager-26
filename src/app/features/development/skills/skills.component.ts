import {
  Component,
  OnInit,
  OnDestroy,
  AfterViewInit,
  ElementRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import {
  Skill,
  SkillCategory,
  SkillTab,
  SkillTabType,
} from '../../../core/interfaces';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header -->
    <div class="skills-header">
      <div class="header-main">
        <div class="header-left">
          <h1>Mis Habilidades</h1>
          <p>Competencias técnicas y profesionales</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              placeholder="Buscar habilidades..."
            />
            <span class="search-icon">🔍</span>
          </div>
          <button class="btn-primary" (click)="addNewSkill()">
            <span>+ Nueva Habilidad</span>
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-bar">
        <div class="stat-item">
          <div class="stat-value">{{ totalSkills }}</div>
          <div class="stat-label">Habilidades</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ averageLevel.toFixed(1) }}</div>
          <div class="stat-label">Nivel Promedio</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ totalMonths }}</div>
          <div class="stat-label">Meses Exp.</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ certifiedSkills }}</div>
          <div class="stat-label">Certificadas</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ favoriteSkills }}</div>
          <div class="stat-label">Favoritas</div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="skills-container">
      <!-- Sidebar -->
      <div class="skills-sidebar">
        <div class="sidebar-section">
          <h3>Filtros</h3>

          <div class="filter-group">
            <label>Categoría</label>
            <div class="filter-options">
              <button
                *ngFor="let category of categories"
                [class.active]="activeCategory === category.id"
                (click)="filterByCategory(category.id)"
                [style.border-left-color]="category.color"
              >
                <span class="category-icon">{{ category.icon }}</span>
                {{ category.name }} ({{ category.count }})
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>Nivel</label>
            <div class="filter-options">
              <button
                *ngFor="let level of levels"
                [class.active]="activeLevel === level.id"
                (click)="filterByLevel(level.id)"
              >
                {{ level.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>Experiencia</label>
            <div class="filter-options">
              <button
                *ngFor="let exp of experienceRanges"
                [class.active]="activeExperience === exp.id"
                (click)="filterByExperience(exp.id)"
              >
                {{ exp.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <div class="toggle-group">
              <label class="toggle-label">
                <input
                  type="checkbox"
                  [(ngModel)]="showCertifiedOnly"
                  (change)="applyFilters()"
                />
                <span class="toggle-slider"></span>
                Solo Certificadas
              </label>
              <label class="toggle-label">
                <input
                  type="checkbox"
                  [(ngModel)]="showFavoritesOnly"
                  (change)="applyFilters()"
                />
                <span class="toggle-slider"></span>
                Solo Favoritas
              </label>
            </div>
          </div>

          <button class="btn-small clear-btn" (click)="clearAllFilters()">
            Limpiar Filtros
          </button>
        </div>

        <!-- Skill Cloud -->
        <div class="sidebar-section">
          <h3>Etiquetas</h3>
          <div class="tag-cloud">
            <span
              *ngFor="let tag of topTags"
              class="tag"
              [class.active]="selectedTag === tag.name"
              [style.font-size.px]="10 + tag.count * 2"
              (click)="filterByTag(tag.name)"
            >
              {{ tag.name }} ({{ tag.count }})
            </span>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="skills-main">
        <!-- Tabs -->
        <div class="tabs-header">
          <div class="tabs">
            <button
              *ngFor="let tab of tabs"
              [class.active]="activeTab === tab.id"
              (click)="activeTab = tab.id"
            >
              {{ tab.icon }} {{ tab.label }}
            </button>
          </div>
          <div class="view-controls">
            <button
              [class.active]="viewMode === 'grid'"
              (click)="viewMode = 'grid'"
            >
              ◼
            </button>
            <button
              [class.active]="viewMode === 'list'"
              (click)="viewMode = 'list'"
            >
              ☰
            </button>
          </div>
        </div>

        <!-- Dashboard Tab -->
        <div
          *ngIf="activeTab === 'dashboard'"
          class="tab-content dashboard-tab"
        >
          <!-- Category Distribution -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Distribución por Categoría</h3>
              <button class="btn-small" (click)="exportSkills()">
                Exportar
              </button>
            </div>
            <div class="category-distribution">
              <div *ngFor="let category of categories" class="category-item">
                <div class="category-info">
                  <span class="category-icon" [style.color]="category.color">{{
                    category.icon
                  }}</span>
                  <div>
                    <strong>{{ category.name }}</strong>
                    <small>{{ category.count }} habilidades</small>
                  </div>
                </div>
                <div class="category-progress">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="(category.count / totalSkills) * 100"
                      [style.background]="category.color"
                    ></div>
                  </div>
                  <span class="progress-text"
                    >{{
                      ((category.count / totalSkills) * 100).toFixed(1)
                    }}%</span
                  >
                </div>
              </div>
            </div>
          </div>

          <!-- Radar Chart (Simulado) -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Perfil de Habilidades</h3>
              <div class="legend">
                <span class="legend-item"
                  ><span class="legend-dot" style="background: #6366F1"></span>
                  Nivel Actual</span
                >
                <span class="legend-item"
                  ><span class="legend-dot" style="background: #10B981"></span>
                  Meta</span
                >
              </div>
            </div>
            <div class="radar-chart">
              <div class="radar-grid">
                <div
                  class="grid-circle"
                  *ngFor="let circle of radarCircles"
                ></div>
                <div class="grid-line" *ngFor="let line of radarLines"></div>
              </div>
              <div class="radar-labels">
                <span
                  *ngFor="let label of radarLabels; let i = index"
                  class="radar-label"
                >
                  {{ label }}
                </span>
              </div>
              <svg class="radar-polygon" viewBox="0 0 100 100">
                <polygon
                  [attr.points]="radarPoints"
                  fill="rgba(99, 102, 241, 0.2)"
                  stroke="#6366F1"
                  stroke-width="2"
                />
                <polygon
                  [attr.points]="targetPoints"
                  fill="rgba(16, 185, 129, 0.2)"
                  stroke="#10B981"
                  stroke-width="2"
                  stroke-dasharray="4"
                />
                <circle
                  *ngFor="let point of skillPoints; let i = index"
                  [attr.cx]="point.x"
                  [attr.cy]="point.y"
                  r="3"
                  fill="#6366F1"
                  stroke="white"
                  stroke-width="2"
                />
              </svg>
            </div>
          </div>

          <!-- Skill Levels -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Niveles de Habilidad</h3>
              <div class="level-stats">
                <span>Promedio: {{ averageLevel.toFixed(1) }}/5</span>
              </div>
            </div>
            <div class="levels-chart">
              <div *ngFor="let level of levelDistribution" class="level-bar">
                <div class="level-label">
                  <span class="level-stars">
                    <span
                      *ngFor="let star of [1, 2, 3, 4, 5]"
                      [class.filled]="star <= +level.level"
                      >★</span
                    >
                  </span>
                  <small>{{ level.count }} habilidades</small>
                </div>
                <div class="level-progress">
                  <div
                    class="bar"
                    [style.width.%]="(level.count / totalSkills) * 100"
                    [style.background]="getLevelColor(+level.level)"
                  ></div>
                </div>
                <span class="level-percent"
                  >{{ ((level.count / totalSkills) * 100).toFixed(1) }}%</span
                >
              </div>
            </div>
          </div>

          <!-- Recent Skills -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Habilidades Recientes</h3>
              <button class="btn-small" (click)="viewAllSkills()">
                Ver Todas
              </button>
            </div>
            <div class="recent-skills">
              <div *ngFor="let skill of recentSkills" class="recent-skill">
                <div class="skill-header">
                  <span class="skill-name">{{ skill.name }}</span>
                  <span
                    class="skill-category"
                    [style.color]="getCategoryColor(skill.category)"
                  >
                    {{ getCategoryIcon(skill.category) }}
                  </span>
                </div>
                <div class="skill-progress">
                  <div class="stars">
                    <span
                      *ngFor="let star of [1, 2, 3, 4, 5]"
                      [class.filled]="star <= skill.level"
                      >★</span
                    >
                  </div>
                  <span class="experience">{{ skill.experience }} meses</span>
                </div>
                <div class="skill-footer">
                  <span class="last-used"
                    >Usada: {{ formatDate(skill.lastUsed) }}</span
                  >
                  <button class="icon-btn" (click)="editSkill(skill)">
                    ✏️
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Skills List Tab -->
        <div *ngIf="activeTab === 'skills'" class="tab-content skills-tab">
          <!-- Grid View -->
          <div *ngIf="viewMode === 'grid'" class="skills-grid">
            <div
              *ngFor="let skill of filteredSkills"
              class="skill-card"
              [style.border-left-color]="getCategoryColor(skill.category)"
            >
              <div class="card-header">
                <div
                  class="skill-category"
                  [style.background]="getCategoryColor(skill.category)"
                >
                  {{ getCategoryIcon(skill.category) }}
                </div>
                <div class="skill-actions">
                  <button
                    class="favorite-btn"
                    (click)="toggleFavorite(skill.id); $event.stopPropagation()"
                  >
                    {{ skill.favorite ? '★' : '☆' }}
                  </button>
                  <span class="certified-badge" *ngIf="skill.certified"
                    >🏅</span
                  >
                </div>
              </div>

              <div class="card-body" (click)="selectSkill(skill)">
                <h3>{{ skill.name }}</h3>
                <p class="skill-description">{{ skill.description }}</p>

                <div class="skill-level">
                  <div class="stars">
                    <span
                      *ngFor="let star of [1, 2, 3, 4, 5]"
                      [class.filled]="star <= skill.level"
                      >★</span
                    >
                  </div>
                  <span class="level-text">Nivel {{ skill.level }}/5</span>
                </div>

                <div class="skill-meta">
                  <div class="meta-item">
                    <span class="meta-icon">⏱️</span>
                    <span>{{ skill.experience }} meses</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-icon">📅</span>
                    <span>{{ formatDate(skill.lastUsed) }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-icon">📊</span>
                    <span>{{ skill.projects }} proyectos</span>
                  </div>
                </div>

                <div class="skill-tags">
                  <span
                    *ngFor="let tag of skill.tags.slice(0, 3)"
                    class="tag-small"
                  >
                    {{ tag }}
                  </span>
                  <span *ngIf="skill.tags.length > 3" class="tag-small"
                    >+{{ skill.tags.length - 3 }}</span
                  >
                </div>
              </div>

              <div class="card-footer">
                <button
                  class="btn-small"
                  (click)="
                    updateSkillLevel(skill, 'increase');
                    $event.stopPropagation()
                  "
                >
                  + Nivel
                </button>
                <button
                  class="btn-small"
                  (click)="updateLastUsed(skill); $event.stopPropagation()"
                >
                  Usar Ahora
                </button>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div *ngIf="viewMode === 'list'" class="skills-table">
            <table>
              <thead>
                <tr>
                  <th>Habilidad</th>
                  <th>Categoría</th>
                  <th>Nivel</th>
                  <th>Experiencia</th>
                  <th>Último Uso</th>
                  <th>Proyectos</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let skill of filteredSkills">
                  <td>
                    <div class="skill-title">
                      <span
                        class="skill-icon"
                        [style.background]="getCategoryColor(skill.category)"
                      >
                        {{ getCategoryIcon(skill.category) }}
                      </span>
                      <div>
                        <strong>{{ skill.name }}</strong>
                        <div class="skill-tags-small">
                          <span
                            *ngFor="let tag of skill.tags.slice(0, 2)"
                            class="tag-tiny"
                          >
                            {{ tag }}
                          </span>
                        </div>
                      </div>
                      <span class="certified-icon" *ngIf="skill.certified"
                        >🏅</span
                      >
                      <button
                        class="favorite-btn-small"
                        (click)="toggleFavorite(skill.id)"
                      >
                        {{ skill.favorite ? '★' : '☆' }}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span
                      class="badge"
                      [style.background]="getCategoryColor(skill.category)"
                    >
                      {{ getCategoryLabel(skill.category) }}
                    </span>
                  </td>
                  <td>
                    <div class="skill-level-small">
                      <div class="stars-small">
                        <span
                          *ngFor="let star of [1, 2, 3, 4, 5]"
                          [class.filled]="star <= skill.level"
                          >★</span
                        >
                      </div>
                      <span class="level-number">{{ skill.level }}/5</span>
                    </div>
                  </td>
                  <td>{{ skill.experience }} meses</td>
                  <td>{{ formatDate(skill.lastUsed) }}</td>
                  <td>{{ skill.projects }}</td>
                  <td>
                    <div class="action-buttons">
                      <button
                        class="icon-btn-small"
                        (click)="updateSkillLevel(skill, 'increase')"
                        title="Subir Nivel"
                      >
                        ⬆
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="updateLastUsed(skill)"
                        title="Marcar como Usado"
                      >
                        📅
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="editSkill(skill)"
                        title="Editar"
                      >
                        ✏️
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Gaps Tab -->
        <div *ngIf="activeTab === 'gaps'" class="tab-content gaps-tab">
          <div class="gaps-header">
            <h3>Brechas de Habilidades</h3>
            <p>Áreas de oportunidad y habilidades a desarrollar</p>
          </div>

          <div class="gaps-grid">
            <div class="gap-card">
              <div class="gap-header">
                <h4>Habilidades Críticas</h4>
                <span class="gap-count">{{ criticalGaps.length }}</span>
              </div>
              <div class="gap-list">
                <div *ngFor="let gap of criticalGaps" class="gap-item">
                  <div class="gap-info">
                    <strong>{{ gap.name }}</strong>
                    <small>Demanda alta en el mercado</small>
                  </div>
                  <div class="gap-actions">
                    <button class="btn-small" (click)="addToLearningPath(gap)">
                      Aprender
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="gap-card">
              <div class="gap-header">
                <h4>Nivel Bajo</h4>
                <span class="gap-count">{{ lowLevelSkills.length }}</span>
              </div>
              <div class="gap-list">
                <div *ngFor="let skill of lowLevelSkills" class="gap-item">
                  <div class="gap-info">
                    <strong>{{ skill.name }}</strong>
                    <small>Nivel actual: {{ skill.level }}/5</small>
                  </div>
                  <div class="gap-progress">
                    <div class="progress-bar">
                      <div
                        class="progress-fill"
                        [style.width.%]="(skill.level / 5) * 100"
                      ></div>
                    </div>
                    <button
                      class="icon-btn-small"
                      (click)="updateSkillLevel(skill, 'increase')"
                    >
                      ⬆
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="gap-card">
              <div class="gap-header">
                <h4>Sin Uso Reciente</h4>
                <span class="gap-count">{{ unusedSkills.length }}</span>
              </div>
              <div class="gap-list">
                <div *ngFor="let skill of unusedSkills" class="gap-item">
                  <div class="gap-info">
                    <strong>{{ skill.name }}</strong>
                    <small>Último uso: {{ formatDate(skill.lastUsed) }}</small>
                  </div>
                  <div class="gap-actions">
                    <button class="btn-small" (click)="updateLastUsed(skill)">
                      Renovar
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div class="gap-card">
              <div class="gap-header">
                <h4>Recomendaciones</h4>
                <span class="gap-count">{{ recommendations.length }}</span>
              </div>
              <div class="gap-list">
                <div *ngFor="let rec of recommendations" class="gap-item">
                  <div class="gap-info">
                    <strong>{{ rec.name }}</strong>
                    <small>{{ rec.reason }}</small>
                  </div>
                  <div class="gap-actions">
                    <button class="btn-small" (click)="exploreResource(rec)">
                      Explorar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Skill Detail Panel -->
    <div
      *ngIf="selectedSkill"
      class="detail-panel-overlay"
      (click)="closeDetailPanel()"
    >
      <div class="detail-panel" (click)="$event.stopPropagation()">
        <button class="close-btn" (click)="closeDetailPanel()">×</button>

        <div class="skill-detail">
          <div class="detail-header">
            <div
              class="detail-icon"
              [style.background]="getCategoryColor(selectedSkill.category)"
            >
              {{ getCategoryIcon(selectedSkill.category) }}
            </div>
            <div>
              <h2>{{ selectedSkill.name }}</h2>
              <p class="detail-subtitle">
                {{ getCategoryLabel(selectedSkill.category) }}
              </p>
            </div>
            <div class="detail-actions-top">
              <button class="btn" (click)="toggleFavorite(selectedSkill.id)">
                {{ selectedSkill.favorite ? '★' : '☆' }}
              </button>
              <span class="certified-badge" *ngIf="selectedSkill.certified"
                >🏅 Certificada</span
              >
            </div>
          </div>

          <div class="detail-content">
            <div class="detail-stats">
              <div class="stat">
                <div class="stat-label">Nivel</div>
                <div class="stat-value">
                  <div class="stars-large">
                    <span
                      *ngFor="let star of [1, 2, 3, 4, 5]"
                      [class.filled]="star <= selectedSkill.level"
                      >★</span
                    >
                  </div>
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">Experiencia</div>
                <div class="stat-value">
                  {{ selectedSkill.experience }} meses
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">Último Uso</div>
                <div class="stat-value">
                  {{ formatDate(selectedSkill.lastUsed) }}
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">Proyectos</div>
                <div class="stat-value">{{ selectedSkill.projects }}</div>
              </div>
            </div>

            <div class="detail-section">
              <h3>Descripción</h3>
              <p>{{ selectedSkill.description }}</p>
            </div>

            <div class="detail-section">
              <h3>Etiquetas</h3>
              <div class="tags-list">
                <span *ngFor="let tag of selectedSkill.tags" class="tag">
                  {{ tag }}
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h3>Progreso de Aprendizaje</h3>
              <div class="learning-progress">
                <div class="progress-container">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="(selectedSkill.level / 5) * 100"
                    ></div>
                  </div>
                  <div class="progress-labels">
                    <span>Principiante</span>
                    <span>Intermedio</span>
                    <span>Avanzado</span>
                    <span>Experto</span>
                    <span>Maestro</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h3>Estadísticas de Uso</h3>
              <div class="usage-stats">
                <div class="usage-item">
                  <div class="usage-label">Frecuencia de Uso</div>
                  <div class="usage-value">
                    {{ getUsageFrequency(selectedSkill) }}
                  </div>
                </div>
                <div class="usage-item">
                  <div class="usage-label">Tendencia</div>
                  <div
                    class="usage-value"
                    [class.positive]="isSkillTrending(selectedSkill)"
                  >
                    {{ getSkillTrend(selectedSkill) }}
                  </div>
                </div>
                <div class="usage-item">
                  <div class="usage-label">Relevancia</div>
                  <div class="usage-value">
                    {{ getSkillRelevance(selectedSkill) }}/10
                  </div>
                </div>
              </div>
            </div>

            <div class="detail-actions">
              <button
                class="btn-primary"
                (click)="updateSkillLevel(selectedSkill, 'increase')"
              >
                Subir Nivel
              </button>
              <button class="btn" (click)="updateLastUsed(selectedSkill)">
                Marcar como Usada
              </button>
              <button class="btn" (click)="editSkill(selectedSkill)">
                Editar Habilidad
              </button>
              <button class="btn-danger" (click)="deleteSkill(selectedSkill)">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions-panel">
      <button
        class="action-btn"
        (click)="addNewSkill()"
        title="Nueva Habilidad"
      >
        <span>+</span>
      </button>
      <button
        class="action-btn"
        (click)="analyzeSkills()"
        title="Analizar Habilidades"
      >
        <span>📊</span>
      </button>
      <button
        class="action-btn"
        (click)="generateReport()"
        title="Generar Reporte"
      >
        <span>📈</span>
      </button>
    </div>
  `,
  styles: [
    `
      /* Variables del theme - Coherente con el diseño anterior */
      :host {
        display: block;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
      }

      /* Header */
      .skills-header {
        background: var(--dropdown-bg);
        border-bottom: 1px solid var(--btn-primary-border);
        padding: 1rem 2rem;
      }

      .header-main {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
        margin-bottom: 1rem;
      }

      .header-left h1 {
        margin: 0 0 0.25rem 0;
        font-size: 1.5rem;
        color: var(--text);
      }

      .header-left p {
        margin: 0;
        color: var(--muted);
        font-size: 0.9rem;
      }

      .header-right {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .search-box {
        position: relative;
      }

      .search-box input {
        padding: 0.5rem 1rem 0.5rem 2rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        width: 250px;
      }

      .search-icon {
        position: absolute;
        left: 0.5rem;
        top: 50%;
        transform: translateY(-50%);
        color: var(--muted);
      }

      /* Stats Bar */
      .stats-bar {
        display: flex;
        gap: 2rem;
        padding-top: 1rem;
        border-top: 1px solid var(--btn-primary-border);
        flex-wrap: wrap;
      }

      .stat-item {
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .stat-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text);
      }

      .stat-label {
        font-size: 0.875rem;
        color: var(--muted);
      }

      /* Main Container */
      .skills-container {
        display: grid;
        grid-template-columns: 300px 1fr;
        gap: 1.5rem;
        padding: 1.5rem;
        min-height: calc(100vh - 180px);
      }

      @media (max-width: 1024px) {
        .skills-container {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .skills-sidebar {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
        height: fit-content;
      }

      .sidebar-section {
        margin-bottom: 2rem;
      }

      .sidebar-section h3 {
        margin: 0 0 1rem 0;
        font-size: 1rem;
        color: var(--text);
        font-weight: 600;
      }

      .filter-group {
        margin-bottom: 1.5rem;
      }

      .filter-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-size: 0.875rem;
        color: var(--muted);
      }

      .filter-options {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .filter-options button {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-left-width: 4px;
        border-radius: 0.5rem;
        color: var(--text);
        text-align: left;
        cursor: pointer;
        transition: all 0.2s ease;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .filter-options button:hover,
      .filter-options button.active {
        background: var(--btn-bg-hover);
        transform: translateX(2px);
      }

      .category-icon {
        font-size: 1.25rem;
      }

      .toggle-group {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .toggle-label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        font-size: 0.875rem;
        color: var(--text);
      }

      .toggle-label input {
        display: none;
      }

      .toggle-slider {
        width: 36px;
        height: 20px;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 10px;
        position: relative;
        transition: all 0.3s ease;
      }

      .toggle-slider::before {
        content: '';
        position: absolute;
        left: 2px;
        top: 2px;
        width: 16px;
        height: 16px;
        background: var(--text);
        border-radius: 50%;
        transition: all 0.3s ease;
      }

      .toggle-label input:checked + .toggle-slider {
        background: var(--header-grad);
        border-color: transparent;
      }

      .toggle-label input:checked + .toggle-slider::before {
        transform: translateX(16px);
        background: white;
      }

      .clear-btn {
        width: 100%;
        margin-top: 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }

      .clear-btn:hover {
        background: var(--btn-bg-hover);
      }

      /* Tag Cloud */
      .tag-cloud {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .tag {
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .tag:hover,
      .tag.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
        transform: scale(1.05);
      }

      /* Main Area */
      .skills-main {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
      }

      .tabs-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
        flex-wrap: wrap;
        gap: 1rem;
      }

      .tabs {
        display: flex;
        gap: 0.5rem;
        overflow-x: auto;
      }

      .tabs button {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        white-space: nowrap;
        transition: all 0.2s ease;
      }

      .tabs button.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .view-controls {
        display: flex;
        gap: 0.25rem;
        background: var(--btn-bg);
        padding: 0.25rem;
        border-radius: 0.5rem;
      }

      .view-controls button {
        width: 32px;
        height: 32px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        color: var(--text);
        cursor: pointer;
        border-radius: 0.375rem;
      }

      .view-controls button.active {
        background: var(--header-grad);
        color: white;
      }

      /* Tab Content */
      .tab-content {
        padding: 1.5rem;
      }

      /* Dashboard Tab */
      .dashboard-tab {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 1.5rem;
      }

      @media (max-width: 768px) {
        .dashboard-tab {
          grid-template-columns: 1fr;
        }
      }

      .dashboard-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .card-header h3 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .legend {
        display: flex;
        gap: 1rem;
        font-size: 0.75rem;
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        color: var(--muted);
      }

      .legend-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }

      /* Category Distribution */
      .category-distribution {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .category-item {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .category-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex: 1;
      }

      .category-info strong {
        display: block;
        font-size: 0.875rem;
      }

      .category-info small {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .category-progress {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        width: 200px;
      }

      .progress-bar {
        flex: 1;
        height: 6px;
        background: var(--btn-primary-border);
        border-radius: 3px;
        overflow: hidden;
      }

      .progress-fill {
        height: 100%;
        border-radius: 3px;
      }

      .progress-text {
        font-size: 0.75rem;
        color: var(--text);
        min-width: 40px;
        text-align: right;
      }

      /* Radar Chart */
      .radar-chart {
        position: relative;
        height: 300px;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .radar-grid {
        position: absolute;
        width: 200px;
        height: 200px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      .grid-circle {
        position: absolute;
        border: 1px solid var(--btn-primary-border);
        border-radius: 50%;
      }

      .grid-circle:nth-child(1) {
        width: 40px;
        height: 40px;
        top: 80px;
        left: 80px;
      }
      .grid-circle:nth-child(2) {
        width: 80px;
        height: 80px;
        top: 60px;
        left: 60px;
      }
      .grid-circle:nth-child(3) {
        width: 120px;
        height: 120px;
        top: 40px;
        left: 40px;
      }
      .grid-circle:nth-child(4) {
        width: 160px;
        height: 160px;
        top: 20px;
        left: 20px;
      }
      .grid-circle:nth-child(5) {
        width: 200px;
        height: 200px;
        top: 0;
        left: 0;
      }

      .grid-line {
        position: absolute;
        width: 1px;
        height: 200px;
        background: var(--btn-primary-border);
        top: 0;
        left: 100px;
        transform-origin: center bottom;
      }

      .grid-line:nth-child(6) {
        transform: rotate(60deg);
      }
      .grid-line:nth-child(7) {
        transform: rotate(120deg);
      }
      .grid-line:nth-child(8) {
        transform: rotate(180deg);
      }
      .grid-line:nth-child(9) {
        transform: rotate(240deg);
      }
      .grid-line:nth-child(10) {
        transform: rotate(300deg);
      }

      .radar-labels {
        position: absolute;
        width: 250px;
        height: 250px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      .radar-label {
        position: absolute;
        font-size: 0.75rem;
        color: var(--text);
      }

      .radar-label:nth-child(1) {
        top: 0;
        left: 50%;
        transform: translateX(-50%);
      }
      .radar-label:nth-child(2) {
        top: 25%;
        right: 10%;
      }
      .radar-label:nth-child(3) {
        bottom: 25%;
        right: 10%;
      }
      .radar-label:nth-child(4) {
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
      }
      .radar-label:nth-child(5) {
        bottom: 25%;
        left: 10%;
      }
      .radar-label:nth-child(6) {
        top: 25%;
        left: 10%;
      }

      .radar-polygon {
        position: absolute;
        width: 200px;
        height: 200px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      /* Levels Chart */
      .levels-chart {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .level-bar {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .level-label {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
        width: 150px;
      }

      .level-stars {
        font-size: 0.875rem;
        color: #f59e0b;
      }

      .level-stars .filled {
        color: #f59e0b;
      }

      .level-label small {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .level-progress {
        flex: 1;
        height: 20px;
        background: var(--btn-primary-border);
        border-radius: 10px;
        overflow: hidden;
      }

      .level-progress .bar {
        height: 100%;
        border-radius: 10px;
      }

      .level-percent {
        font-size: 0.875rem;
        color: var(--text);
        min-width: 45px;
        text-align: right;
      }

      /* Recent Skills */
      .recent-skills {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .recent-skill {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
      }

      .skill-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .skill-name {
        font-weight: 600;
        color: var(--text);
      }

      .skill-category {
        font-size: 1.25rem;
      }

      .skill-progress {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .stars {
        color: #6b7280;
      }

      .stars .filled {
        color: #f59e0b;
      }

      .experience {
        font-size: 0.875rem;
        color: var(--muted);
      }

      .skill-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .last-used {
        font-size: 0.75rem;
        color: var(--muted);
      }

      /* Skills Grid */
      .skills-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
      }

      .skill-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-left-width: 4px;
        border-radius: 0.75rem;
        overflow: hidden;
        transition: all 0.3s ease;
      }

      .skill-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
      }

      .skill-card .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
        margin: 0;
      }

      .skill-category {
        width: 32px;
        height: 32px;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 1rem;
      }

      .skill-actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .favorite-btn {
        background: transparent;
        border: none;
        color: #f59e0b;
        cursor: pointer;
        font-size: 1.25rem;
      }

      .certified-badge {
        font-size: 1rem;
      }

      .card-body {
        padding: 1rem;
        cursor: pointer;
      }

      .skill-card h3 {
        margin: 0 0 0.5rem 0;
        font-size: 1rem;
        color: var(--text);
      }

      .skill-description {
        margin: 0 0 1rem 0;
        font-size: 0.875rem;
        color: var(--muted);
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .skill-level {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .level-text {
        font-size: 0.875rem;
        color: var(--text);
        font-weight: 600;
      }

      .skill-meta {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.5rem;
        margin-bottom: 1rem;
      }

      .meta-item {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
      }

      .meta-icon {
        font-size: 0.875rem;
      }

      .meta-item span:last-child {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .skill-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .tag-small {
        padding: 0.125rem 0.375rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        font-size: 0.625rem;
      }

      .skill-card .card-footer {
        display: flex;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      /* Table View */
      .skills-table {
        overflow-x: auto;
      }

      .skills-table table {
        width: 100%;
        border-collapse: collapse;
      }

      th {
        padding: 0.75rem 1rem;
        text-align: left;
        font-weight: 600;
        color: var(--text);
        border-bottom: 2px solid var(--btn-primary-border);
        font-size: 0.875rem;
        white-space: nowrap;
      }

      td {
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .skill-title {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .skill-icon {
        width: 32px;
        height: 32px;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-size: 1rem;
        flex-shrink: 0;
      }

      .skill-tags-small {
        display: flex;
        gap: 0.25rem;
        margin-top: 0.25rem;
      }

      .tag-tiny {
        padding: 0.125rem 0.25rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.25rem;
        font-size: 0.625rem;
      }

      .certified-icon {
        color: #f59e0b;
        margin-left: auto;
      }

      .favorite-btn-small {
        background: transparent;
        border: none;
        color: #f59e0b;
        cursor: pointer;
        font-size: 1rem;
        margin-left: 0.5rem;
      }

      .badge {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        color: white;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .skill-level-small {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .stars-small {
        color: #6b7280;
        font-size: 0.75rem;
      }

      .stars-small .filled {
        color: #f59e0b;
      }

      .level-number {
        font-size: 0.875rem;
        color: var(--text);
        font-weight: 600;
      }

      .action-buttons {
        display: flex;
        gap: 0.25rem;
      }

      .icon-btn-small {
        width: 24px;
        height: 24px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        color: var(--text);
        cursor: pointer;
        border-radius: 0.375rem;
        font-size: 0.875rem;
      }

      .icon-btn-small:hover {
        background: var(--btn-bg-hover);
      }

      /* Gaps Tab */
      .gaps-tab {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .gaps-header {
        margin-bottom: 1rem;
      }

      .gaps-header h3 {
        margin: 0 0 0.5rem 0;
        font-size: 1.5rem;
        color: var(--text);
      }

      .gaps-header p {
        margin: 0;
        color: var(--muted);
        font-size: 0.875rem;
      }

      .gaps-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
        gap: 1.5rem;
      }

      .gap-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .gap-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
        padding-bottom: 0.75rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .gap-header h4 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .gap-count {
        background: var(--header-grad);
        color: white;
        width: 24px;
        height: 24px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .gap-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .gap-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
      }

      .gap-info {
        flex: 1;
      }

      .gap-info strong {
        display: block;
        font-size: 0.875rem;
        margin-bottom: 0.25rem;
      }

      .gap-info small {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .gap-progress {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        width: 150px;
      }

      /* Detail Panel */
      .detail-panel-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 1rem;
      }

      .detail-panel {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        width: 100%;
        max-width: 800px;
        max-height: 90vh;
        overflow-y: auto;
        position: relative;
      }

      .close-btn {
        position: absolute;
        top: 1rem;
        right: 1rem;
        width: 32px;
        height: 32px;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        font-size: 1.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10;
      }

      .skill-detail {
        padding: 2rem;
      }

      .detail-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 2rem;
        flex-wrap: wrap;
      }

      .detail-icon {
        width: 48px;
        height: 48px;
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        color: white;
        flex-shrink: 0;
      }

      .detail-header h2 {
        margin: 0;
        font-size: 1.5rem;
        color: var(--text);
        flex: 1;
      }

      .detail-subtitle {
        margin: 0;
        color: var(--muted);
        font-size: 0.875rem;
      }

      .detail-actions-top {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .certified-badge {
        padding: 0.25rem 0.75rem;
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
        border: 1px solid rgba(245, 158, 11, 0.2);
        border-radius: 0.75rem;
        font-size: 0.875rem;
        font-weight: 500;
      }

      .detail-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
      }

      .stat {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
        text-align: center;
      }

      .stat-label {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
      }

      .stat-value {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
      }

      .stars-large {
        font-size: 1.5rem;
        color: #6b7280;
      }

      .stars-large .filled {
        color: #f59e0b;
      }

      .detail-section {
        margin-bottom: 2rem;
      }

      .detail-section h3 {
        margin: 0 0 1rem 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .tags-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .learning-progress {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .progress-labels {
        display: flex;
        justify-content: space-between;
        margin-top: 0.5rem;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .usage-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
      }

      .usage-item {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
      }

      .usage-label {
        font-size: 0.875rem;
        color: var(--muted);
        margin-bottom: 0.5rem;
      }

      .usage-value {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
      }

      .usage-value.positive {
        color: #10b981;
      }

      .detail-actions {
        display: flex;
        gap: 0.5rem;
        margin-top: 2rem;
        flex-wrap: wrap;
      }

      /* Buttons */
      .btn {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .btn:hover {
        background: var(--btn-bg-hover);
      }

      .btn-primary {
        background: var(--header-grad);
        color: white;
        border: none;
        padding: 0.5rem 1.5rem;
        border-radius: 0.5rem;
        cursor: pointer;
        font-weight: 500;
      }

      .btn-small {
        padding: 0.375rem 0.75rem;
        font-size: 0.75rem;
        border-radius: 0.5rem;
        border: none;
        cursor: pointer;
        font-weight: 500;
      }

      .btn-danger {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
        border: 1px solid rgba(239, 68, 68, 0.2);
      }

      /* Quick Actions */
      .quick-actions-panel {
        position: fixed;
        bottom: 2rem;
        right: 2rem;
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        z-index: 100;
      }

      .action-btn {
        width: 56px;
        height: 56px;
        border-radius: 50%;
        background: var(--header-grad);
        color: white;
        border: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
        transition: all 0.3s ease;
      }

      .action-btn:hover {
        transform: scale(1.1);
      }

      /* Responsive */
      @media (max-width: 768px) {
        .skills-container {
          padding: 1rem;
        }

        .header-main {
          flex-direction: column;
          align-items: stretch;
        }

        .header-right {
          flex-direction: column;
        }

        .search-box input {
          width: 100%;
        }

        .stats-bar {
          gap: 1rem;
        }

        .tabs-header {
          flex-direction: column;
          align-items: stretch;
        }

        .tabs {
          overflow-x: auto;
          padding-bottom: 0.5rem;
        }

        .skills-grid {
          grid-template-columns: 1fr;
        }

        .gaps-grid {
          grid-template-columns: 1fr;
        }

        .detail-stats,
        .usage-stats {
          grid-template-columns: 1fr;
        }

        .detail-actions {
          flex-direction: column;
        }

        .quick-actions-panel {
          bottom: 1rem;
          right: 1rem;
        }
      }
    `,
  ],
})
export class SkillsComponent implements OnInit, OnDestroy {
  // Datos de ejemplo
  skills: Skill[] = [
    {
      id: '1',
      name: 'Angular',
      category: 'frontend',
      level: 5,
      experience: 36,
      lastUsed: new Date('2024-02-20'),
      favorite: true,
      projects: 15,
      certified: true,
      description:
        'Framework frontend para construir aplicaciones web modernas y escalables',
      tags: ['typescript', 'spa', 'rxjs', 'components', 'directives'],
    },
    {
      id: '2',
      name: 'TypeScript',
      category: 'frontend',
      level: 5,
      experience: 42,
      lastUsed: new Date('2024-02-20'),
      favorite: true,
      projects: 20,
      certified: false,
      description: 'Superset de JavaScript que añade tipado estático',
      tags: ['javascript', 'types', 'es6', 'compiler'],
    },
    {
      id: '3',
      name: 'Node.js',
      category: 'backend',
      level: 4,
      experience: 30,
      lastUsed: new Date('2024-02-18'),
      favorite: true,
      projects: 12,
      certified: true,
      description: 'Runtime de JavaScript para el lado del servidor',
      tags: ['javascript', 'server', 'express', 'api'],
    },
    {
      id: '4',
      name: 'MongoDB',
      category: 'database',
      level: 4,
      experience: 24,
      lastUsed: new Date('2024-02-15'),
      favorite: false,
      projects: 8,
      certified: true,
      description: 'Base de datos NoSQL orientada a documentos',
      tags: ['nosql', 'database', 'json', 'scalable'],
    },
    {
      id: '5',
      name: 'Docker',
      category: 'devops',
      level: 3,
      experience: 18,
      lastUsed: new Date('2024-02-10'),
      favorite: false,
      projects: 6,
      certified: false,
      description:
        'Plataforma para desarrollar, enviar y ejecutar aplicaciones en contenedores',
      tags: ['containers', 'devops', 'deployment', 'microservices'],
    },
    {
      id: '6',
      name: 'AWS',
      category: 'cloud',
      level: 3,
      experience: 12,
      lastUsed: new Date('2024-02-05'),
      favorite: true,
      projects: 5,
      certified: true,
      description: 'Plataforma de computación en la nube de Amazon',
      tags: ['cloud', 'infrastructure', 'services', 'scalable'],
    },
    {
      id: '7',
      name: 'React Native',
      category: 'mobile',
      level: 2,
      experience: 6,
      lastUsed: new Date('2024-01-15'),
      favorite: false,
      projects: 2,
      certified: false,
      description: 'Framework para desarrollar aplicaciones móviles nativas',
      tags: ['react', 'mobile', 'cross-platform', 'javascript'],
    },
    {
      id: '8',
      name: 'Python',
      category: 'backend',
      level: 3,
      experience: 24,
      lastUsed: new Date('2024-02-12'),
      favorite: false,
      projects: 7,
      certified: false,
      description:
        'Lenguaje de programación versátil para múltiples propósitos',
      tags: ['scripting', 'data-science', 'backend', 'automation'],
    },
    {
      id: '9',
      name: 'Comunicación',
      category: 'soft',
      level: 4,
      experience: 60,
      lastUsed: new Date('2024-02-20'),
      favorite: true,
      projects: 25,
      certified: false,
      description: 'Habilidad para comunicar ideas de manera clara y efectiva',
      tags: ['presentation', 'teamwork', 'leadership', 'clarity'],
    },
    {
      id: '10',
      name: 'Git',
      category: 'tools',
      level: 5,
      experience: 48,
      lastUsed: new Date('2024-02-20'),
      favorite: false,
      projects: 30,
      certified: false,
      description: 'Sistema de control de versiones distribuido',
      tags: ['version-control', 'collaboration', 'branching', 'merge'],
    },
  ];

  // Estado del componente
  searchQuery = '';
  filteredSkills: Skill[] = [];
  selectedSkill: Skill | null = null;
  viewMode: 'grid' | 'list' = 'grid';
  activeTab: SkillTabType = SkillTabType.DASHBOARD;

  // Categorías
  categories: SkillCategory[] = [
    {
      id: 'all',
      name: 'Todas',
      icon: '📊',
      color: '#6366F1',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'frontend',
      name: 'Frontend',
      icon: '🎨',
      color: '#8B5CF6',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'backend',
      name: 'Backend',
      icon: '⚙️',
      color: '#10B981',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'database',
      name: 'Base de Datos',
      icon: '🗄️',
      color: '#F59E0B',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'devops',
      name: 'DevOps',
      icon: '🔧',
      color: '#3B82F6',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'cloud',
      name: 'Cloud',
      icon: '☁️',
      color: '#06B6D4',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'mobile',
      name: 'Mobile',
      icon: '📱',
      color: '#EC4899',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'ai-ml',
      name: 'AI/ML',
      icon: '🤖',
      color: '#8B5CF6',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'tools',
      name: 'Herramientas',
      icon: '🛠️',
      color: '#6B7280',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'soft',
      name: 'Habilidades Blandas',
      icon: '💬',
      color: '#10B981',
      count: 0,
      totalLevel: 0,
    },
    {
      id: 'other',
      name: 'Otras',
      icon: '📋',
      color: '#9CA3AF',
      count: 0,
      totalLevel: 0,
    },
  ];

  // Filtros
  levels = [
    { id: 'all', label: 'Todos' },
    { id: '1', label: '⭐ Principiante' },
    { id: '2', label: '⭐⭐ Básico' },
    { id: '3', label: '⭐⭐⭐ Intermedio' },
    { id: '4', label: '⭐⭐⭐⭐ Avanzado' },
    { id: '5', label: '⭐⭐⭐⭐⭐ Experto' },
  ];

  experienceRanges = [
    { id: 'all', label: 'Todas' },
    { id: '0-6', label: '0-6 meses' },
    { id: '6-12', label: '6-12 meses' },
    { id: '12-24', label: '1-2 años' },
    { id: '24+', label: '+2 años' },
  ];

  tabs: SkillTab[] = [
    { id: SkillTabType.DASHBOARD, label: 'Dashboard', icon: '📊' },
    { id: SkillTabType.SKILLS, label: 'Habilidades', icon: '🎯' },
    { id: SkillTabType.GAPS, label: 'Brechas', icon: '🔍' },
  ];

  activeCategory = 'all';
  activeLevel = 'all';
  activeExperience = 'all';
  showCertifiedOnly = false;
  showFavoritesOnly = false;

  // Stats
  totalSkills = 0;
  averageLevel = 0;
  totalMonths = 0;
  certifiedSkills = 0;
  favoriteSkills = 0;

  // Tags
  topTags: { name: string; count: number }[] = [];
  selectedTag: string | null = null;

  // Radar chart data
  radarCircles = [1, 2, 3, 4, 5];
  radarLines = [1, 2, 3, 4, 5, 6];
  radarLabels = [
    'Frontend',
    'Backend',
    'Database',
    'DevOps',
    'Cloud',
    'Soft Skills',
  ];
  radarPoints = '';
  targetPoints = '';
  skillPoints: { x: number; y: number }[] = [];

  // Level distribution
  levelDistribution: { level: string; count: number }[] = [];

  // Recent skills
  recentSkills: Skill[] = [];

  // Gap analysis
  criticalGaps = [
    { id: '1', name: 'Kubernetes', reason: 'Demanda alta en el mercado' },
    { id: '2', name: 'GraphQL', reason: 'Tendencia en desarrollo API' },
    { id: '3', name: 'Serverless', reason: 'Arquitectura moderna en cloud' },
  ];

  lowLevelSkills: Skill[] = [];
  unusedSkills: Skill[] = [];
  recommendations = [
    {
      id: '1',
      name: 'Next.js',
      reason: 'Complementa tus habilidades en React',
    },
    { id: '2', name: 'AWS Certified', reason: 'Certificación en alta demanda' },
    {
      id: '3',
      name: 'CI/CD Pipelines',
      reason: 'Mejora tus habilidades DevOps',
    },
  ];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.calculateStats();
    this.updateCategoryCounts();
    this.filteredSkills = [...this.skills];
    this.calculateTopTags();
    this.updateLevelDistribution();
    this.updateRecentSkills();
    this.updateGapAnalysis();
    this.updateRadarChart();

    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  calculateStats() {
    this.totalSkills = this.skills.length;
    this.averageLevel =
      this.skills.reduce((sum, skill) => sum + skill.level, 0) /
      this.totalSkills;
    this.totalMonths = this.skills.reduce(
      (sum, skill) => sum + skill.experience,
      0,
    );
    this.certifiedSkills = this.skills.filter(
      (skill) => skill.certified,
    ).length;
    this.favoriteSkills = this.skills.filter((skill) => skill.favorite).length;
  }

  updateCategoryCounts() {
    this.categories.forEach((category) => {
      if (category.id === 'all') {
        category.count = this.totalSkills;
        category.totalLevel = this.skills.reduce(
          (sum, skill) => sum + skill.level,
          0,
        );
      } else {
        const categorySkills = this.skills.filter(
          (skill) => skill.category === category.id,
        );
        category.count = categorySkills.length;
        category.totalLevel = categorySkills.reduce(
          (sum, skill) => sum + skill.level,
          0,
        );
      }
    });
  }

  calculateTopTags() {
    const tagMap = new Map<string, number>();

    this.skills.forEach((skill) => {
      skill.tags.forEach((tag) => {
        tagMap.set(tag, (tagMap.get(tag) || 0) + 1);
      });
    });

    this.topTags = Array.from(tagMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 20);
  }

  updateLevelDistribution() {
    const distribution = new Map<string, number>();

    for (let i = 1; i <= 5; i++) {
      distribution.set(i.toString(), 0);
    }

    this.skills.forEach((skill) => {
      distribution.set(
        skill.level.toString(),
        (distribution.get(skill.level.toString()) || 0) + 1,
      );
    });

    this.levelDistribution = Array.from(distribution.entries())
      .map(([level, count]) => ({ level, count }))
      .sort((a, b) => +a.level - +b.level);
  }

  updateRecentSkills() {
    this.recentSkills = [...this.skills]
      .sort((a, b) => b.lastUsed.getTime() - a.lastUsed.getTime())
      .slice(0, 5);
  }

  updateGapAnalysis() {
    this.lowLevelSkills = this.skills.filter((skill) => skill.level <= 2);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
    this.unusedSkills = this.skills.filter(
      (skill) => skill.lastUsed < sixMonthsAgo,
    );
  }

  updateRadarChart() {
    // Datos de ejemplo para el radar chart
    const skillsData = [4.5, 4.0, 3.5, 3.0, 4.0, 4.5]; // Niveles por categoría
    const targetData = [5, 5, 4, 4, 5, 5]; // Metas

    const centerX = 50;
    const centerY = 50;
    const radius = 40;
    const angleStep = (2 * Math.PI) / skillsData.length;

    // Calcular puntos para habilidades actuales
    let points = '';
    let targetPointsStr = '';

    skillsData.forEach((value, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const r = radius * (value / 5);
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      points += `${x},${y} `;

      // Guardar puntos para los círculos
      this.skillPoints.push({ x, y });
    });

    this.radarPoints = points.trim();

    // Calcular puntos para metas
    targetData.forEach((value, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const r = radius * (value / 5);
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      targetPointsStr += `${x},${y} `;
    });

    this.targetPoints = targetPointsStr.trim();
  }

  // Métodos de filtrado
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  applyFilters() {
    let filtered = [...this.skills];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (skill) =>
          skill.name.toLowerCase().includes(query) ||
          skill.description.toLowerCase().includes(query) ||
          skill.tags.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    // Filtro por categoría
    if (this.activeCategory !== 'all') {
      filtered = filtered.filter(
        (skill) => skill.category === this.activeCategory,
      );
    }

    // Filtro por nivel
    if (this.activeLevel !== 'all') {
      filtered = filtered.filter((skill) => skill.level === +this.activeLevel);
    }

    // Filtro por experiencia
    if (this.activeExperience !== 'all') {
      const [min, max] = this.activeExperience.split('-').map(Number);
      if (this.activeExperience === '24+') {
        filtered = filtered.filter((skill) => skill.experience >= 24);
      } else {
        filtered = filtered.filter(
          (skill) =>
            skill.experience >= min && skill.experience <= (max || Infinity),
        );
      }
    }

    // Filtro por etiqueta
    if (this.selectedTag) {
      filtered = filtered.filter((skill) =>
        skill.tags.some((tag) =>
          tag.toLowerCase().includes(this.selectedTag!.toLowerCase()),
        ),
      );
    }

    // Filtro por certificadas
    if (this.showCertifiedOnly) {
      filtered = filtered.filter((skill) => skill.certified);
    }

    // Filtro por favoritas
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((skill) => skill.favorite);
    }

    this.filteredSkills = filtered;
  }

  filterByCategory(category: string) {
    this.activeCategory = category;
    this.applyFilters();
  }

  filterByLevel(level: string) {
    this.activeLevel = level;
    this.applyFilters();
  }

  filterByExperience(experience: string) {
    this.activeExperience = experience;
    this.applyFilters();
  }

  filterByTag(tag: string) {
    this.selectedTag = this.selectedTag === tag ? null : tag;
    this.applyFilters();
  }

  clearAllFilters() {
    this.searchQuery = '';
    this.activeCategory = 'all';
    this.activeLevel = 'all';
    this.activeExperience = 'all';
    this.selectedTag = null;
    this.showCertifiedOnly = false;
    this.showFavoritesOnly = false;
    this.applyFilters();
  }

  // Métodos de utilidad
  getCategoryColor(category: string): string {
    const cat = this.categories.find((c) => c.id === category);
    return cat?.color || '#6366F1';
  }

  getCategoryIcon(category: string): string {
    const cat = this.categories.find((c) => c.id === category);
    return cat?.icon || '📋';
  }

  getCategoryLabel(category: string): string {
    const cat = this.categories.find((c) => c.id === category);
    return cat?.name || 'Otra';
  }

  getLevelColor(level: number): string {
    const colors = ['#EF4444', '#F59E0B', '#3B82F6', '#8B5CF6', '#10B981'];
    return colors[level - 1] || '#6B7280';
  }

  formatDate(date: Date): string {
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Hoy';
    if (diffDays === 1) return 'Ayer';
    if (diffDays < 7) return `Hace ${diffDays} días`;
    if (diffDays < 30) return `Hace ${Math.floor(diffDays / 7)} semanas`;
    if (diffDays < 365) return `Hace ${Math.floor(diffDays / 30)} meses`;
    return `Hace ${Math.floor(diffDays / 365)} años`;
  }

  // Métodos de interacción
  selectSkill(skill: Skill) {
    this.selectedSkill = skill;
  }

  closeDetailPanel() {
    this.selectedSkill = null;
  }

  toggleFavorite(skillId: string) {
    const skill = this.skills.find((s) => s.id === skillId);
    if (skill) {
      skill.favorite = !skill.favorite;
      this.calculateStats();
      this.applyFilters();
    }
  }

  addNewSkill() {
    alert('Funcionalidad: Agregar nueva habilidad');
  }

  editSkill(skill: Skill) {
    alert(`Editando habilidad: ${skill.name}`);
  }

  updateSkillLevel(skill: Skill, action: 'increase' | 'decrease') {
    if (action === 'increase' && skill.level < 5) {
      skill.level++;
    } else if (action === 'decrease' && skill.level > 1) {
      skill.level--;
    }

    this.calculateStats();
    this.updateCategoryCounts();
    this.updateLevelDistribution();
    this.updateRadarChart();
    this.applyFilters();

    if (this.selectedSkill?.id === skill.id) {
      this.selectedSkill = { ...skill };
    }
  }

  updateLastUsed(skill: Skill) {
    skill.lastUsed = new Date();
    skill.projects++;
    this.updateRecentSkills();
    this.updateGapAnalysis();
    this.applyFilters();

    if (this.selectedSkill?.id === skill.id) {
      this.selectedSkill = { ...skill };
    }
  }

  deleteSkill(skill: Skill) {
    if (confirm(`¿Eliminar la habilidad "${skill.name}"?`)) {
      this.skills = this.skills.filter((s) => s.id !== skill.id);
      this.selectedSkill = null;
      this.calculateStats();
      this.updateCategoryCounts();
      this.calculateTopTags();
      this.updateLevelDistribution();
      this.updateRecentSkills();
      this.updateGapAnalysis();
      this.applyFilters();
    }
  }

  exportSkills() {
    alert('Exportando habilidades...');
  }

  viewAllSkills() {
    this.activeTab = SkillTabType.GAPS;
  }

  analyzeSkills() {
    alert('Analizando habilidades...');
  }

  generateReport() {
    alert('Generando reporte de habilidades...');
  }

  addToLearningPath(gap: any) {
    alert(`Agregando "${gap.name}" a mi ruta de aprendizaje`);
  }

  exploreResource(rec: any) {
    alert(`Explorando recursos para "${rec.name}"`);
  }

  getUsageFrequency(skill: Skill): string {
    const daysSinceLastUse = Math.floor(
      (new Date().getTime() - skill.lastUsed.getTime()) / (1000 * 60 * 60 * 24),
    );

    if (daysSinceLastUse <= 7) return 'Diario';
    if (daysSinceLastUse <= 30) return 'Semanal';
    if (daysSinceLastUse <= 90) return 'Mensual';
    return 'Ocasional';
  }

  isSkillTrending(skill: Skill): boolean {
    // Simulación: habilidades con nivel 4+ y uso reciente están en tendencia
    return skill.level >= 4 && this.getUsageFrequency(skill) === 'Diario';
  }

  getSkillTrend(skill: Skill): string {
    return this.isSkillTrending(skill) ? '📈 En aumento' : '📉 Estable';
  }

  getSkillRelevance(skill: Skill): number {
    // Simulación: relevancia basada en nivel, experiencia y uso reciente
    let score = skill.level * 1.5;
    score += Math.min(skill.experience / 12, 2); // Máximo 2 puntos por experiencia
    score += skill.certified ? 1 : 0;
    score += this.getUsageFrequency(skill) === 'Diario' ? 2 : 0;

    return Math.min(Math.round(score), 10);
  }
}
