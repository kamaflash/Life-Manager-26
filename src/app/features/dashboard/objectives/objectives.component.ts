import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

// Interfaces para tipado
export interface Objective {
  id: string;
  title: string;
  description: string;
  type: 'okr' | 'kpi' | 'goal' | 'project' | 'personal';
  category:
    | 'business'
    | 'product'
    | 'marketing'
    | 'sales'
    | 'development'
    | 'personal';
  status: 'active' | 'completed' | 'behind' | 'atRisk' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'critical';

  // Métricas
  currentValue: number;
  targetValue: number;
  startValue: number;
  unit: string;
  format: 'number' | 'percent' | 'currency' | 'time';

  // Fechas
  startDate: Date;
  endDate: Date;
  lastUpdated: Date;

  // Progreso
  progress: number; // 0-100
  confidence: 'low' | 'medium' | 'high'; // Confianza en alcanzar objetivo
  trend: 'up' | 'down' | 'stable';

  // Relaciones
  parentId?: string;
  keyResults?: KeyResult[];
  dependencies?: string[]; // IDs de objetivos dependientes
  assignedTo?: string[];
  owner?: string;

  // Metadatos
  tags: string[];
  color?: string;
  icon?: string;
  isFavorite: boolean;
  isArchived: boolean;
  createdAt: Date;
}

export interface KeyResult {
  id: string;
  title: string;
  description: string;
  currentValue: number;
  targetValue: number;
  startValue: number;
  unit: string;
  progress: number;
  status: 'onTrack' | 'offTrack' | 'atRisk' | 'completed';
  weight: number; // 0-100, peso en el objetivo padre
}

export interface ObjectiveFilter {
  status: string[];
  type: string[];
  category: string[];
  priority: string[];
  owner?: string;
  dateRange?: { start: Date; end: Date };
  search?: string;
}

export interface ProgressUpdate {
  id: string;
  objectiveId: string;
  date: Date;
  value: number;
  progress: number;
  comment: string;
  user: string;
  attachments?: string[];
  confidence?: 'low' | 'medium' | 'high';
}

@Component({
  selector: 'app-objectives',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header principal -->
    <div class="objectives-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="objectives-title">Objetivos y Metas</h1>
          <p class="objectives-subtitle">
            Seguimiento y gestión de objetivos, OKRs y KPIs
          </p>
        </div>

        <div class="header-right">
          <!-- Filtros rápidos -->
          <div class="quick-filters">
            <button
              *ngFor="let filter of quickFilters"
              class="quick-filter-btn"
              [class.active]="filter.active"
              (click)="applyQuickFilter(filter.id)"
            >
              <span class="material-icons">{{ filter.icon }}</span>
              <span>{{ filter.label }}</span>
              <span class="filter-count" *ngIf="filter.count"
                >({{ filter.count }})</span
              >
            </button>
          </div>

          <!-- Botón nuevo objetivo -->
          <button class="new-objective-btn" (click)="openNewObjectiveModal()">
            <span class="material-icons">add</span>
            <span>Nuevo Objetivo</span>
          </button>
        </div>
      </div>

      <!-- Filtros avanzados -->
      <div class="advanced-filters" [class.expanded]="showAdvancedFilters">
        <div class="filters-header">
          <h4>Filtros Avanzados</h4>
          <button class="toggle-filters-btn" (click)="toggleAdvancedFilters()">
            <span class="material-icons">
              {{ showAdvancedFilters ? 'expand_less' : 'expand_more' }}
            </span>
          </button>
        </div>

        <div class="filters-content" *ngIf="showAdvancedFilters">
          <div class="filters-grid">
            <!-- Búsqueda -->
            <div class="filter-group">
              <label class="filter-label">Buscar</label>
              <div class="search-wrapper">
                <span class="search-icon material-icons">search</span>
                <input
                  type="text"
                  [(ngModel)]="filter.search"
                  (ngModelChange)="onFilterChange()"
                  placeholder="Buscar en objetivos..."
                  class="search-input"
                />
              </div>
            </div>

            <!-- Estado -->
            <div class="filter-group">
              <label class="filter-label">Estado</label>
              <div class="checkbox-group">
                <label
                  *ngFor="let status of statusOptions"
                  class="checkbox-label"
                >
                  <input
                    type="checkbox"
                    [checked]="filter.status.includes(status.value)"
                    (change)="toggleFilterStatus(status.value)"
                  />
                  <span class="checkbox-visual"></span>
                  <span class="checkbox-text">{{ status.label }}</span>
                  <span
                    class="status-indicator"
                    [class]="'status-' + status.value"
                  ></span>
                </label>
              </div>
            </div>

            <!-- Tipo -->
            <div class="filter-group">
              <label class="filter-label">Tipo</label>
              <div class="checkbox-group">
                <label *ngFor="let type of typeOptions" class="checkbox-label">
                  <input
                    type="checkbox"
                    [checked]="filter.type.includes(type.value)"
                    (change)="toggleFilterType(type.value)"
                  />
                  <span class="checkbox-visual"></span>
                  <span class="checkbox-text">{{ type.label }}</span>
                </label>
              </div>
            </div>

            <!-- Prioridad -->
            <div class="filter-group">
              <label class="filter-label">Prioridad</label>
              <div class="priority-filters">
                <button
                  *ngFor="let priority of priorityOptions"
                  class="priority-filter-btn"
                  [class]="'priority-' + priority.value"
                  [class.active]="filter.priority.includes(priority.value)"
                  (click)="toggleFilterPriority(priority.value)"
                >
                  {{ priority.label }}
                </button>
              </div>
            </div>

            <!-- Fechas -->
            <div class="filter-group">
              <label class="filter-label">Rango de Fechas</label>
              <div class="date-filters">
                <div class="date-input-group">
                  <span class="date-icon material-icons">calendar_today</span>
                  <input
                    type="date"
                    (ngModelChange)="onFilterChange()"
                    class="date-input"
                  />
                  <span class="date-separator">a</span>
                  <input
                    type="date"
                    (ngModelChange)="onFilterChange()"
                    class="date-input"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="filters-actions">
            <button class="clear-filters-btn" (click)="clearFilters()">
              <span class="material-icons">clear_all</span>
              Limpiar Filtros
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Estadísticas rápidas -->
    <div class="objectives-stats">
      <div class="stats-grid">
        <div class="stat-card" *ngFor="let stat of stats">
          <div class="stat-icon" [style.background]="stat.color + '20'">
            <span class="material-icons" [style.color]="stat.color">{{
              stat.icon
            }}</span>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ stat.value }}</span>
            <span class="stat-label">{{ stat.label }}</span>
          </div>
          <div
            class="stat-trend"
            *ngIf="stat.trend"
            [class]="'trend-' + stat.trend"
          >
            <span class="trend-icon material-icons">
              {{ stat.trend === 'up' ? 'trending_up' : 'trending_down' }}
            </span>
            <span class="trend-value">{{ stat.change }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Vista principal -->
    <div class="objectives-main">
      <!-- Barra lateral de categorías -->
      <div class="objectives-sidebar">
        <div class="sidebar-section">
          <h3 class="sidebar-title">Categorías</h3>
          <div class="category-list">
            <button
              *ngFor="let category of categories"
              class="category-btn"
              [class.active]="activeCategory === category.id"
              (click)="setActiveCategory(category.id)"
            >
              <span class="category-icon material-icons">{{
                category.icon
              }}</span>
              <span class="category-name">{{ category.name }}</span>
              <span class="category-count">{{ category.count }}</span>
            </button>
          </div>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">Vista</h3>
          <div class="view-toggle">
            <button
              *ngFor="let view of viewOptions"
              class="view-btn"
              [class.active]="activeView === view.id"
              (click)="setActiveView(view.id)"
            >
              <span class="material-icons">{{ view.icon }}</span>
              <span>{{ view.label }}</span>
            </button>
          </div>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">Ordenar por</h3>
          <select
            [(ngModel)]="sortBy"
            (ngModelChange)="applySort()"
            class="sort-select"
          >
            <option value="progress">Progreso</option>
            <option value="priority">Prioridad</option>
            <option value="dueDate">Fecha límite</option>
            <option value="title">Nombre</option>
            <option value="createdAt">Fecha creación</option>
          </select>
        </div>

        <div class="sidebar-section">
          <h3 class="sidebar-title">Progreso Total</h3>
          <div class="overall-progress">
            <div class="progress-bar">
              <div
                class="progress-fill"
                [style.width.%]="overallProgress"
              ></div>
            </div>
            <div class="progress-stats">
              <span class="progress-value">{{ overallProgress }}%</span>
              <span class="progress-text">Completado</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Contenido principal -->
      <div class="objectives-content">
        <!-- Vista de lista -->
        <div class="objectives-list" *ngIf="activeView === 'list'">
          <div class="list-header">
            <div class="header-item title">Objetivo</div>
            <div class="header-item progress">Progreso</div>
            <div class="header-item status">Estado</div>
            <div class="header-item dates">Fechas</div>
            <div class="header-item priority">Prioridad</div>
            <div class="header-item actions">Acciones</div>
          </div>

          <div class="list-body">
            <div
              *ngFor="let objective of filteredObjectives"
              class="objective-row"
              [class.selected]="selectedObjective === objective.id"
              (click)="selectObjective(objective.id)"
            >
              <div class="row-item title">
                <div class="objective-title-row">
                  <span class="objective-icon material-icons">{{
                    getObjectiveIcon(objective)
                  }}</span>
                  <div class="objective-info">
                    <h4 class="objective-name">{{ objective.title }}</h4>
                    <p class="objective-description">
                      {{ objective.description }}
                    </p>
                    <div class="objective-tags">
                      <span
                        class="objective-tag"
                        *ngFor="let tag of objective.tags.slice(0, 2)"
                      >
                        {{ tag }}
                      </span>
                      <span class="more-tags" *ngIf="objective.tags.length > 2">
                        +{{ objective.tags.length - 2 }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              <div class="row-item progress">
                <div class="progress-container">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="objective.progress"
                      [class]="getProgressClass(objective.progress)"
                    ></div>
                  </div>
                  <div class="progress-stats">
                    <span class="progress-value"
                      >{{ objective.progress }}%</span
                    >
                    <span
                      class="progress-confidence"
                      [class]="'confidence-' + objective.confidence"
                    >
                      {{ getConfidenceLabel(objective.confidence) }}
                    </span>
                  </div>
                </div>
              </div>

              <div class="row-item status">
                <span
                  class="status-badge"
                  [class]="'status-' + objective.status"
                >
                  {{ getStatusLabel(objective.status) }}
                </span>
              </div>

              <div class="row-item dates">
                <div class="date-info">
                  <div class="date-item">
                    <span class="date-label">Inicio:</span>
                    <span class="date-value">{{
                      formatDate(objective.startDate)
                    }}</span>
                  </div>
                  <div class="date-item">
                    <span class="date-label">Fin:</span>
                    <span class="date-value">{{
                      formatDate(objective.endDate)
                    }}</span>
                  </div>
                  <div
                    class="date-remaining"
                    [class]="getRemainingTimeClass(objective.endDate)"
                  >
                    {{ getRemainingDays(objective.endDate) }}
                  </div>
                </div>
              </div>

              <div class="row-item priority">
                <span
                  class="priority-badge"
                  [class]="'priority-' + objective.priority"
                >
                  {{ getPriorityLabel(objective.priority) }}
                </span>
              </div>

              <div class="row-item actions">
                <div class="action-buttons">
                  <button
                    class="action-btn"
                    (click)="editObjective(objective); $event.stopPropagation()"
                  >
                    <span class="material-icons">edit</span>
                  </button>
                  <button
                    class="action-btn"
                    (click)="
                      deleteObjective(objective.id); $event.stopPropagation()
                    "
                  >
                    <span class="material-icons">delete</span>
                  </button>
                  <button
                    class="action-btn"
                    (click)="
                      toggleFavorite(objective.id); $event.stopPropagation()
                    "
                  >
                    <span class="material-icons">
                      {{ objective.isFavorite ? 'star' : 'star_border' }}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div class="list-empty" *ngIf="filteredObjectives.length === 0">
            <div class="empty-content">
              <span class="material-icons">flag</span>
              <h4>No se encontraron objetivos</h4>
              <p>Intenta ajustar tus filtros o crear un nuevo objetivo</p>
              <button class="empty-action-btn" (click)="clearFilters()">
                Limpiar filtros
              </button>
            </div>
          </div>
        </div>

        <!-- Vista de tarjetas -->
        <div class="objectives-grid" *ngIf="activeView === 'cards'">
          <div class="grid-container">
            <div
              *ngFor="let objective of filteredObjectives"
              class="objective-card"
              [class.selected]="selectedObjective === objective.id"
              (click)="selectObjective(objective.id)"
            >
              <!-- Cabecera de la tarjeta -->
              <div class="card-header">
                <div class="header-left">
                  <span class="card-icon material-icons">{{
                    getObjectiveIcon(objective)
                  }}</span>
                  <span class="card-type">{{
                    getTypeLabel(objective.type)
                  }}</span>
                </div>
                <div class="header-right">
                  <button
                    class="card-menu-btn"
                    (click)="openCardMenu(objective, $event)"
                  >
                    <span class="material-icons">more_vert</span>
                  </button>
                </div>
              </div>

              <!-- Contenido principal -->
              <div class="card-content">
                <h4 class="card-title">{{ objective.title }}</h4>
                <p class="card-description">{{ objective.description }}</p>

                <!-- Progreso -->
                <div class="card-progress">
                  <div class="progress-header">
                    <span class="progress-label">Progreso</span>
                    <span class="progress-value"
                      >{{ objective.progress }}%</span
                    >
                  </div>
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="objective.progress"
                      [class]="getProgressClass(objective.progress)"
                    ></div>
                  </div>
                  <div class="progress-details">
                    <span class="current-value">{{
                      formatValue(objective.currentValue, objective.format)
                    }}</span>
                    <span class="separator">/</span>
                    <span class="target-value">{{
                      formatValue(objective.targetValue, objective.format)
                    }}</span>
                    <span class="unit">{{ objective.unit }}</span>
                  </div>
                </div>

                <!-- Estado y fechas -->
                <div class="card-details">
                  <div class="detail-row">
                    <span class="detail-label">Estado:</span>
                    <span
                      class="status-badge"
                      [class]="'status-' + objective.status"
                    >
                      {{ getStatusLabel(objective.status) }}
                    </span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Prioridad:</span>
                    <span
                      class="priority-badge"
                      [class]="'priority-' + objective.priority"
                    >
                      {{ getPriorityLabel(objective.priority) }}
                    </span>
                  </div>
                  <div class="detail-row">
                    <span class="detail-label">Fecha límite:</span>
                    <span class="date-value">{{
                      formatDate(objective.endDate)
                    }}</span>
                    <span
                      class="date-remaining"
                      [class]="getRemainingTimeClass(objective.endDate)"
                    >
                      {{ getRemainingDays(objective.endDate) }}
                    </span>
                  </div>
                </div>

                <!-- Tags -->
                <div class="card-tags" *ngIf="objective.tags.length > 0">
                  <span
                    class="tag"
                    *ngFor="let tag of objective.tags.slice(0, 3)"
                  >
                    {{ tag }}
                  </span>
                  <span class="more-tags" *ngIf="objective.tags.length > 3">
                    +{{ objective.tags.length - 3 }}
                  </span>
                </div>
              </div>

              <!-- Pie de tarjeta -->
              <div class="card-footer">
                <div class="footer-left">
                  <div
                    class="confidence-indicator"
                    [class]="'confidence-' + objective.confidence"
                  >
                    <span class="material-icons">trending_up</span>
                    <span>{{ getConfidenceLabel(objective.confidence) }}</span>
                  </div>
                </div>
                <div class="footer-right">
                  <button
                    class="favorite-btn"
                    (click)="
                      toggleFavorite(objective.id); $event.stopPropagation()
                    "
                  >
                    <span class="material-icons">
                      {{ objective.isFavorite ? 'star' : 'star_border' }}
                    </span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Vista de timeline -->
        <div class="objectives-timeline" *ngIf="activeView === 'timeline'">
          <div class="timeline-container">
            <div class="timeline-header">
              <h3>Línea de Tiempo de Objetivos</h3>
              <div class="timeline-controls">
                <button class="timeline-btn" (click)="previousMonth()">
                  <span class="material-icons">chevron_left</span>
                </button>
                <span class="timeline-month">{{ currentMonth }}</span>
                <button class="timeline-btn" (click)="nextMonth()">
                  <span class="material-icons">chevron_right</span>
                </button>
              </div>
            </div>

            <div class="timeline-content">
              <div class="timeline-months">
                <div
                  *ngFor="let month of timelineMonths"
                  class="timeline-month"
                >
                  <div class="month-header">{{ month.name }}</div>
                  <div class="month-days">
                    <div *ngFor="let day of month.days" class="timeline-day">
                      <div class="day-number">{{ day.date.getDate() }}</div>
                      <div class="day-objectives">
                        <div
                          *ngFor="let obj of day.objectives"
                          class="day-objective"
                          [style.background]="obj.color"
                          [class]="'priority-' + obj.priority"
                          (click)="selectObjective(obj.id)"
                        >
                          <span class="objective-title">{{ obj.title }}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Panel de detalles (derecha) -->
    <div
      class="objective-details-panel"
      [class.open]="selectedObjective !== null"
    >
      <div class="panel-header">
        <h3 class="panel-title">Detalles del Objetivo</h3>
        <button class="panel-close-btn" (click)="closeDetailsPanel()">
          <span class="material-icons">close</span>
        </button>
      </div>

      <div class="panel-content" *ngIf="selectedObjectiveData">
        <!-- Cabecera del objetivo -->
        <div class="detail-header">
          <div class="detail-icon">
            <span class="material-icons">{{
              getObjectiveIcon(selectedObjectiveData)
            }}</span>
          </div>
          <div class="detail-info">
            <h4 class="detail-title">{{ selectedObjectiveData.title }}</h4>
            <div class="detail-meta">
              <span class="detail-type">{{
                getTypeLabel(selectedObjectiveData.type)
              }}</span>
              <span class="detail-category">{{
                getCategoryLabel(selectedObjectiveData.category)
              }}</span>
              <span class="detail-date"
                >Creado {{ formatDate(selectedObjectiveData.createdAt) }}</span
              >
            </div>
          </div>
        </div>

        <!-- Descripción -->
        <div class="detail-section">
          <h5 class="section-title">Descripción</h5>
          <p class="section-content">{{ selectedObjectiveData.description }}</p>
        </div>

        <!-- Progreso detallado -->
        <div class="detail-section">
          <h5 class="section-title">Progreso</h5>
          <div class="progress-detail">
            <div class="progress-stats-large">
              <div class="stat-item">
                <span class="stat-label">Progreso Actual</span>
                <span class="stat-value"
                  >{{ selectedObjectiveData.progress }}%</span
                >
              </div>
              <div class="stat-item">
                <span class="stat-label">Valor Actual</span>
                <span class="stat-value">{{
                  formatValue(
                    selectedObjectiveData.currentValue,
                    selectedObjectiveData.format
                  )
                }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Objetivo</span>
                <span class="stat-value">{{
                  formatValue(
                    selectedObjectiveData.targetValue,
                    selectedObjectiveData.format
                  )
                }}</span>
              </div>
              <div class="stat-item">
                <span class="stat-label">Confianza</span>
                <span
                  class="confidence-badge"
                  [class]="'confidence-' + selectedObjectiveData.confidence"
                >
                  {{ getConfidenceLabel(selectedObjectiveData.confidence) }}
                </span>
              </div>
            </div>

            <div class="progress-bar-large">
              <div
                class="progress-fill"
                [style.width.%]="selectedObjectiveData.progress"
              ></div>
            </div>

            <div class="progress-range">
              <span class="range-start">{{
                formatValue(
                  selectedObjectiveData.startValue,
                  selectedObjectiveData.format
                )
              }}</span>
              <span class="range-target"
                >{{
                  formatValue(
                    selectedObjectiveData.targetValue,
                    selectedObjectiveData.format
                  )
                }}
                {{ selectedObjectiveData.unit }}</span
              >
            </div>
          </div>
        </div>

        <!-- Key Results -->
        <div
          class="detail-section"
          *ngIf="
            selectedObjectiveData.keyResults &&
            selectedObjectiveData.keyResults.length > 0
          "
        >
          <h5 class="section-title">
            Resultados Clave ({{ selectedObjectiveData.keyResults.length }})
          </h5>
          <div class="key-results-list">
            <div
              *ngFor="let kr of selectedObjectiveData.keyResults"
              class="key-result-item"
            >
              <div class="kr-header">
                <h6 class="kr-title">{{ kr.title }}</h6>
                <span class="kr-weight">{{ kr.weight }}%</span>
              </div>
              <p class="kr-description">{{ kr.description }}</p>

              <div class="kr-progress">
                <div class="progress-bar">
                  <div
                    class="progress-fill"
                    [style.width.%]="kr.progress"
                  ></div>
                </div>
                <div class="kr-values">
                  <span class="kr-current">{{ kr.currentValue }}</span>
                  <span class="kr-target"
                    >/ {{ kr.targetValue }} {{ kr.unit }}</span
                  >
                  <span class="kr-percentage">{{ kr.progress }}%</span>
                </div>
              </div>

              <div class="kr-status">
                <span class="status-badge" [class]="'status-' + kr.status">
                  {{ getKRStatusLabel(kr.status) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Actualizaciones de progreso -->
        <div class="detail-section">
          <h5 class="section-title">Actualizaciones</h5>
          <div class="updates-list">
            <div *ngFor="let update of progressUpdates" class="update-item">
              <div class="update-header">
                <div class="update-user">{{ update.user }}</div>
                <div class="update-date">{{ formatDate(update.date) }}</div>
              </div>
              <div class="update-content">
                <p class="update-comment">{{ update.comment }}</p>
                <div class="update-stats">
                  <span class="update-value">{{ update.value }}</span>
                  <span class="update-progress">{{ update.progress }}%</span>
                </div>
              </div>
            </div>
          </div>

          <div class="add-update-form">
            <textarea
              [(ngModel)]="newUpdateComment"
              placeholder="Agregar una actualización..."
              class="update-input"
            ></textarea>
            <div class="update-actions">
              <input
                type="number"
                [(ngModel)]="newUpdateValue"
                placeholder="Nuevo valor"
                class="update-value-input"
              />
              <button class="update-submit-btn" (click)="addProgressUpdate()">
                <span class="material-icons">send</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Metadatos -->
        <div class="detail-section">
          <h5 class="section-title">Información Adicional</h5>
          <div class="metadata-grid">
            <div class="metadata-item">
              <span class="metadata-label">Fecha Inicio</span>
              <span class="metadata-value">{{
                formatDate(selectedObjectiveData.startDate)
              }}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Fecha Fin</span>
              <span class="metadata-value">{{
                formatDate(selectedObjectiveData.endDate)
              }}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Última Actualización</span>
              <span class="metadata-value">{{
                formatDate(selectedObjectiveData.lastUpdated)
              }}</span>
            </div>
            <div class="metadata-item">
              <span class="metadata-label">Propietario</span>
              <span class="metadata-value">{{
                selectedObjectiveData.owner || 'Sin asignar'
              }}</span>
            </div>
          </div>
        </div>

        <!-- Acciones -->
        <div class="detail-actions">
          <button
            class="action-btn primary"
            (click)="editObjective(selectedObjectiveData)"
          >
            <span class="material-icons">edit</span>
            Editar
          </button>
          <button
            class="action-btn secondary"
            (click)="archiveObjective(selectedObjectiveData.id)"
          >
            <span class="material-icons">archive</span>
            {{ selectedObjectiveData.isArchived ? 'Desarchivar' : 'Archivar' }}
          </button>
          <button
            class="action-btn danger"
            (click)="deleteObjective(selectedObjectiveData.id)"
          >
            <span class="material-icons">delete</span>
            Eliminar
          </button>
        </div>
      </div>
    </div>

    <!-- Modal para nuevo/editar objetivo -->
    <div class="objective-modal" [class.open]="showObjectiveModal">
      <div class="modal-overlay" (click)="closeObjectiveModal()"></div>
      <div class="modal-content">
        <div class="modal-header">
          <h3>{{ editingObjective ? 'Editar Objetivo' : 'Nuevo Objetivo' }}</h3>
          <button class="modal-close-btn" (click)="closeObjectiveModal()">
            <span class="material-icons">close</span>
          </button>
        </div>

        <div class="modal-body">
          <form class="objective-form" #objectiveForm="ngForm">
            <!-- Título y descripción -->
            <div class="form-group">
              <label class="form-label">Título del Objetivo *</label>
              <input
                type="text"
                [(ngModel)]="modalObjective.title"
                name="title"
                required
                class="form-input"
                placeholder="Ej: Incrementar ingresos en Q2"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Descripción</label>
              <textarea
                [(ngModel)]="modalObjective.description"
                name="description"
                class="form-textarea"
                placeholder="Describe el objetivo en detalle..."
                rows="3"
              ></textarea>
            </div>

            <!-- Tipo y categoría -->
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Tipo *</label>
                <select
                  [(ngModel)]="modalObjective.type"
                  name="type"
                  class="form-select"
                >
                  <option value="okr">OKR</option>
                  <option value="kpi">KPI</option>
                  <option value="goal">Meta</option>
                  <option value="project">Proyecto</option>
                  <option value="personal">Personal</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Categoría *</label>
                <select
                  [(ngModel)]="modalObjective.category"
                  name="category"
                  class="form-select"
                >
                  <option value="business">Negocio</option>
                  <option value="product">Producto</option>
                  <option value="marketing">Marketing</option>
                  <option value="sales">Ventas</option>
                  <option value="development">Desarrollo</option>
                  <option value="personal">Personal</option>
                </select>
              </div>
            </div>

            <!-- Fechas -->
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Fecha Inicio *</label>
                <input
                  type="date"
                  [(ngModel)]="modalObjective.startDate"
                  name="startDate"
                  required
                  class="form-input"
                />
              </div>

              <div class="form-group">
                <label class="form-label">Fecha Fin *</label>
                <input
                  type="date"
                  [(ngModel)]="modalObjective.endDate"
                  name="endDate"
                  required
                  class="form-input"
                />
              </div>
            </div>

            <!-- Métricas -->
            <div class="form-section">
              <h4 class="section-title">Métricas</h4>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Valor Actual</label>
                  <input
                    type="number"
                    [(ngModel)]="modalObjective.currentValue"
                    name="currentValue"
                    class="form-input"
                    step="any"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Valor Objetivo *</label>
                  <input
                    type="number"
                    [(ngModel)]="modalObjective.targetValue"
                    name="targetValue"
                    required
                    class="form-input"
                    step="any"
                  />
                </div>
              </div>

              <div class="form-row">
                <div class="form-group">
                  <label class="form-label">Valor Inicial</label>
                  <input
                    type="number"
                    [(ngModel)]="modalObjective.startValue"
                    name="startValue"
                    class="form-input"
                    step="any"
                  />
                </div>

                <div class="form-group">
                  <label class="form-label">Formato</label>
                  <select
                    [(ngModel)]="modalObjective.format"
                    name="format"
                    class="form-select"
                  >
                    <option value="number">Número</option>
                    <option value="percent">Porcentaje</option>
                    <option value="currency">Moneda</option>
                    <option value="time">Tiempo</option>
                  </select>
                </div>
              </div>

              <div class="form-group">
                <label class="form-label">Unidad</label>
                <input
                  type="text"
                  [(ngModel)]="modalObjective.unit"
                  name="unit"
                  class="form-input"
                  placeholder="Ej: usuarios, €, horas, etc."
                />
              </div>
            </div>

            <!-- Prioridad y estado -->
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Prioridad *</label>
                <select
                  [(ngModel)]="modalObjective.priority"
                  name="priority"
                  class="form-select"
                >
                  <option value="low">Baja</option>
                  <option value="medium">Media</option>
                  <option value="high">Alta</option>
                  <option value="critical">Crítica</option>
                </select>
              </div>

              <div class="form-group">
                <label class="form-label">Estado *</label>
                <select
                  [(ngModel)]="modalObjective.status"
                  name="status"
                  class="form-select"
                >
                  <option value="active">Activo</option>
                  <option value="completed">Completado</option>
                  <option value="behind">Atrasado</option>
                  <option value="atRisk">En Riesgo</option>
                  <option value="cancelled">Cancelado</option>
                </select>
              </div>
            </div>

            <!-- Tags -->
            <div class="form-group">
              <label class="form-label">Etiquetas</label>
              <div class="tags-input">
                <div class="tags-list">
                  <span *ngFor="let tag of modalObjective.tags" class="tag">
                    {{ tag }}
                    <span class="tag-remove" (click)="removeTag(tag)">×</span>
                  </span>
                </div>
                <input
                  type="text"
                  [(ngModel)]="newTag"
                  (keyup.enter)="addTag()"
                  placeholder="Añadir etiqueta..."
                  class="tag-input"
                />
              </div>
            </div>

            <!-- Key Results -->
            <div class="form-section" *ngIf="modalObjective.type === 'okr'">
              <h4 class="section-title">Resultados Clave (Key Results)</h4>
              <div class="key-results-form">
                <div
                  *ngFor="let kr of modalKeyResults; let i = index"
                  class="key-result-form"
                >
                  <div class="kr-header">
                    <h5>Resultado Clave {{ i + 1 }}</h5>
                    <button
                      type="button"
                      class="kr-remove-btn"
                      (click)="removeKeyResult(i)"
                    >
                      <span class="material-icons">remove</span>
                    </button>
                  </div>

                  <div class="form-group">
                    <input
                      type="text"
                      [(ngModel)]="kr.title"
                      [name]="'kr-title-' + i"
                      placeholder="Título del resultado clave"
                      class="form-input"
                    />
                  </div>

                  <div class="form-row">
                    <div class="form-group">
                      <input
                        type="number"
                        [(ngModel)]="kr.currentValue"
                        [name]="'kr-current-' + i"
                        placeholder="Valor actual"
                        class="form-input"
                      />
                    </div>

                    <div class="form-group">
                      <input
                        type="number"
                        [(ngModel)]="kr.targetValue"
                        [name]="'kr-target-' + i"
                        placeholder="Valor objetivo"
                        class="form-input"
                      />
                    </div>
                  </div>

                  <div class="form-row">
                    <div class="form-group">
                      <input
                        type="text"
                        [(ngModel)]="kr.unit"
                        [name]="'kr-unit-' + i"
                        placeholder="Unidad"
                        class="form-input"
                      />
                    </div>

                    <div class="form-group">
                      <input
                        type="number"
                        [(ngModel)]="kr.weight"
                        [name]="'kr-weight-' + i"
                        placeholder="Peso (%)"
                        class="form-input"
                        min="0"
                        max="100"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  class="add-kr-btn"
                  (click)="addKeyResult()"
                >
                  <span class="material-icons">add</span>
                  Añadir Resultado Clave
                </button>
              </div>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button class="modal-btn secondary" (click)="closeObjectiveModal()">
            Cancelar
          </button>
          <button
            class="modal-btn primary"
            [disabled]="!objectiveForm.valid"
            (click)="saveObjective()"
          >
            {{ editingObjective ? 'Actualizar' : 'Crear' }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      /* Estilos generales */
      :host {
        display: block;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
      }

      /* Header */
      .objectives-header {
        background: var(--dropdown-bg);
        border-bottom: 1px solid var(--btn-primary-border);
        padding: 1.5rem 2rem;
      }

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .header-left {
        flex: 1;
        min-width: 300px;
      }

      .objectives-title {
        font-size: 1.875rem;
        font-weight: 700;
        color: var(--text);
        margin: 0 0 0.25rem 0;
      }

      .objectives-subtitle {
        color: var(--muted);
        font-size: 0.95rem;
        margin: 0;
      }

      .header-right {
        display: flex;
        align-items: center;
        gap: 1rem;
        flex-wrap: wrap;
      }

      /* Quick filters */
      .quick-filters {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .quick-filter-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 2rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
        white-space: nowrap;
      }

      .quick-filter-btn:hover {
        background: var(--btn-bg-hover);
      }

      .quick-filter-btn.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .filter-count {
        font-size: 0.75rem;
        opacity: 0.8;
      }

      /* New objective button */
      .new-objective-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem 1.5rem;
        background: var(--header-grad);
        color: white;
        border: none;
        border-radius: 0.75rem;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .new-objective-btn:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(99, 102, 241, 0.3);
      }

      /* Advanced filters */
      .advanced-filters {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
        transition: all 0.3s ease;
      }

      .advanced-filters.expanded {
        box-shadow: 0 4px 20px rgba(2, 6, 23, 0.1);
      }

      .filters-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        cursor: pointer;
      }

      .filters-header h4 {
        margin: 0;
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--text);
      }

      .toggle-filters-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .toggle-filters-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      .filters-content {
        padding: 1.5rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .filters-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 2rem;
        margin-bottom: 1.5rem;
      }

      .filter-group {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .filter-label {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .search-wrapper {
        display: flex;
        align-items: center;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.5rem 0.75rem;
      }

      .search-icon {
        color: var(--muted);
        margin-right: 0.5rem;
        font-size: 1.125rem;
      }

      .search-input {
        flex: 1;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.875rem;
        outline: none;
      }

      .checkbox-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .checkbox-label {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        cursor: pointer;
        font-size: 0.875rem;
      }

      .checkbox-label input {
        display: none;
      }

      .checkbox-visual {
        width: 16px;
        height: 16px;
        border: 2px solid var(--btn-primary-border);
        border-radius: 0.25rem;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }

      .checkbox-label input:checked + .checkbox-visual {
        background: var(--header-grad);
        border-color: transparent;
      }

      .checkbox-label input:checked + .checkbox-visual::after {
        content: '';
        width: 8px;
        height: 8px;
        background: white;
        border-radius: 1px;
      }

      .checkbox-text {
        flex: 1;
      }

      .status-indicator {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .status-active {
        background: #10b981;
      }
      .status-completed {
        background: #6366f1;
      }
      .status-behind {
        background: #f59e0b;
      }
      .status-atRisk {
        background: #ef4444;
      }
      .status-cancelled {
        background: #64748b;
      }

      .priority-filters {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .priority-filter-btn {
        padding: 0.5rem 0.75rem;
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
        text-align: left;
      }

      .priority-filter-btn:hover {
        background: var(--btn-bg-hover);
      }

      .priority-filter-btn.active {
        color: white;
        border-color: transparent;
      }

      .priority-low.active {
        background: #10b981;
      }
      .priority-medium.active {
        background: #3b82f6;
      }
      .priority-high.active {
        background: #f59e0b;
      }
      .priority-critical.active {
        background: #ef4444;
      }

      .date-filters {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .date-input-group {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .date-icon {
        color: var(--muted);
        flex-shrink: 0;
      }

      .date-input {
        flex: 1;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.5rem;
        font-size: 0.875rem;
        outline: none;
      }

      .date-separator {
        color: var(--muted);
        font-size: 0.875rem;
      }

      .filters-actions {
        display: flex;
        justify-content: flex-end;
      }

      .clear-filters-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .clear-filters-btn:hover {
        background: var(--btn-bg-hover);
      }

      /* Statistics */
      .objectives-stats {
        padding: 1.5rem 2rem;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
      }

      .stat-card {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        transition: all 0.2s ease;
      }

      .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
      }

      .stat-icon {
        width: 48px;
        height: 48px;
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .stat-icon .material-icons {
        font-size: 1.5rem;
      }

      .stat-content {
        flex: 1;
      }

      .stat-value {
        display: block;
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.25rem;
      }

      .stat-label {
        display: block;
        font-size: 0.875rem;
        color: var(--muted);
      }

      .stat-trend {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .trend-up {
        color: #10b981;
      }
      .trend-down {
        color: #ef4444;
      }

      /* Main layout */
      .objectives-main {
        display: grid;
        grid-template-columns: 280px 1fr;
        gap: 1.5rem;
        padding: 0 2rem 2rem;
        min-height: calc(100vh - 300px);
      }

      @media (max-width: 1024px) {
        .objectives-main {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .objectives-sidebar {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .sidebar-section {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .sidebar-title {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 1rem 0;
      }

      .category-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .category-btn {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .category-btn:hover {
        background: var(--btn-bg-hover);
      }

      .category-btn.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .category-icon {
        font-size: 1.125rem;
        flex-shrink: 0;
      }

      .category-name {
        flex: 1;
        text-align: left;
      }

      .category-count {
        background: var(--btn-primary-border);
        color: var(--text);
        padding: 0.125rem 0.5rem;
        border-radius: 1rem;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .view-toggle {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .view-btn {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .view-btn:hover {
        background: var(--btn-bg-hover);
      }

      .view-btn.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .sort-select {
        width: 100%;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        outline: none;
      }

      .overall-progress {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .progress-bar {
        height: 8px;
        background: var(--btn-bg);
        border-radius: 4px;
        overflow: hidden;
      }

      .progress-fill {
        height: 100%;
        background: var(--header-grad);
        border-radius: 4px;
        transition: width 0.3s ease;
      }

      .progress-stats {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .progress-value {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--text);
      }

      .progress-text {
        font-size: 0.875rem;
        color: var(--muted);
      }

      /* List view */
      .objectives-list {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
      }

      .list-header {
        display: grid;
        grid-template-columns: 2fr 1fr 0.8fr 1fr 0.8fr 0.8fr;
        padding: 1rem 1.5rem;
        background: var(--btn-bg);
        border-bottom: 1px solid var(--btn-primary-border);
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .header-item {
        padding: 0 0.5rem;
      }

      .list-body {
        max-height: 600px;
        overflow-y: auto;
      }

      .objective-row {
        display: grid;
        grid-template-columns: 2fr 1fr 0.8fr 1fr 0.8fr 0.8fr;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .objective-row:hover {
        background: var(--dropdown-hover);
      }

      .objective-row.selected {
        background: rgba(99, 102, 241, 0.1);
      }

      .row-item {
        padding: 0 0.5rem;
        display: flex;
        align-items: center;
      }

      .objective-title-row {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        width: 100%;
      }

      .objective-icon {
        width: 32px;
        height: 32px;
        border-radius: 0.5rem;
        background: var(--header-grad);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .objective-info {
        flex: 1;
        min-width: 0;
      }

      .objective-name {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.25rem 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .objective-description {
        font-size: 0.875rem;
        color: var(--muted);
        margin: 0 0 0.5rem 0;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .objective-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .objective-tag {
        font-size: 0.625rem;
        padding: 0.125rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border-radius: 1rem;
      }

      .more-tags {
        font-size: 0.625rem;
        color: var(--muted);
        margin-left: 0.25rem;
      }

      .progress-container {
        width: 100%;
      }

      .progress-bar {
        height: 6px;
        background: var(--btn-bg);
        border-radius: 3px;
        overflow: hidden;
        margin-bottom: 0.5rem;
      }

      .progress-fill {
        height: 100%;
        border-radius: 3px;
        transition: width 0.3s ease;
      }

      .progress-on-track {
        background: #10b981;
      }
      .progress-behind {
        background: #f59e0b;
      }
      .progress-at-risk {
        background: #ef4444;
      }

      .progress-stats {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.75rem;
      }

      .progress-value {
        font-weight: 600;
        color: var(--text);
      }

      .progress-confidence {
        padding: 0.125rem 0.375rem;
        border-radius: 0.25rem;
        font-size: 0.625rem;
        font-weight: 600;
      }

      .confidence-low {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
      .confidence-medium {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .confidence-high {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      .status-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .status-active {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .status-completed {
        background: rgba(99, 102, 241, 0.1);
        color: #6366f1;
      }
      .status-behind {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .status-atRisk {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
      .status-cancelled {
        background: rgba(100, 116, 139, 0.1);
        color: #64748b;
      }

      .date-info {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .date-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
      }

      .date-label {
        color: var(--muted);
      }

      .date-value {
        color: var(--text);
        font-weight: 500;
      }

      .date-remaining {
        font-size: 0.625rem;
        padding: 0.125rem 0.375rem;
        border-radius: 1rem;
        font-weight: 600;
        margin-top: 0.25rem;
      }

      .date-on-time {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .date-warning {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .date-late {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .priority-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .priority-low {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .priority-medium {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
      .priority-high {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .priority-critical {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .action-buttons {
        display: flex;
        gap: 0.25rem;
        justify-content: flex-end;
      }

      .action-btn {
        background: transparent;
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.375rem;
        color: var(--text);
        padding: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .action-btn:hover {
        background: var(--btn-bg-hover);
      }

      .list-empty {
        padding: 3rem 1.5rem;
        text-align: center;
      }

      .empty-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
        color: var(--muted);
      }

      .empty-content .material-icons {
        font-size: 3rem;
        opacity: 0.5;
      }

      .empty-action-btn {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .empty-action-btn:hover {
        background: var(--btn-bg-hover);
      }

      /* Cards view */
      .objectives-grid {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .grid-container {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1.5rem;
      }

      .objective-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
        transition: all 0.3s ease;
        cursor: pointer;
      }

      .objective-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 10px 30px rgba(2, 6, 23, 0.15);
      }

      .objective-card.selected {
        border-color: #6366f1;
        box-shadow: 0 0 0 2px rgba(99, 102, 241, 0.2);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: var(--btn-bg);
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .header-left {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .card-icon {
        font-size: 1.25rem;
        color: var(--text);
      }

      .card-type {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--muted);
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .card-menu-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .card-menu-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      .card-content {
        padding: 1rem;
      }

      .card-title {
        font-size: 1.125rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.5rem 0;
        line-height: 1.3;
      }

      .card-description {
        font-size: 0.875rem;
        color: var(--muted);
        margin: 0 0 1rem 0;
        line-height: 1.4;
        display: -webkit-box;
        -webkit-line-clamp: 3;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }

      .card-progress {
        margin-bottom: 1rem;
      }

      .progress-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .progress-label {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .progress-value {
        font-size: 0.875rem;
        font-weight: 700;
        color: var(--text);
      }

      .progress-details {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.75rem;
        color: var(--muted);
        margin-top: 0.25rem;
      }

      .current-value {
        color: var(--text);
        font-weight: 600;
      }

      .target-value {
        font-weight: 600;
      }

      .separator {
        color: var(--muted);
      }

      .unit {
        font-size: 0.625rem;
        opacity: 0.7;
      }

      .card-details {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        margin-bottom: 1rem;
      }

      .detail-row {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
      }

      .detail-label {
        color: var(--muted);
        min-width: 70px;
      }

      .card-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        margin-bottom: 1rem;
      }

      .card-tags .tag {
        font-size: 0.625rem;
        padding: 0.125rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border-radius: 1rem;
      }

      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: var(--btn-bg);
        border-top: 1px solid var(--btn-primary-border);
      }

      .confidence-indicator {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.75rem;
        padding: 0.25rem 0.5rem;
        border-radius: 0.375rem;
      }

      .confidence-indicator .material-icons {
        font-size: 1rem;
      }

      .favorite-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .favorite-btn:hover {
        background: var(--btn-bg-hover);
      }

      .favorite-btn .material-icons {
        color: #f59e0b;
      }

      /* Timeline view */
      .objectives-timeline {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .timeline-container {
        width: 100%;
        overflow-x: auto;
      }

      .timeline-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .timeline-header h3 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
      }

      .timeline-controls {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .timeline-btn {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.375rem;
        color: var(--text);
        padding: 0.5rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .timeline-btn:hover {
        background: var(--btn-bg-hover);
      }

      .timeline-month {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
        min-width: 120px;
        text-align: center;
      }

      .timeline-months {
        display: flex;
        gap: 2rem;
        min-width: max-content;
      }

      .timeline-month {
        min-width: 200px;
      }

      .month-header {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 0.5rem;
        text-align: center;
      }

      .month-days {
        display: grid;
        grid-template-columns: repeat(7, 1fr);
        gap: 0.25rem;
      }

      .timeline-day {
        width: 24px;
        height: 24px;
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.25rem;
        position: relative;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.625rem;
        color: var(--text);
      }

      .day-number {
        position: absolute;
        top: -16px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 0.5rem;
        color: var(--muted);
      }

      .day-objectives {
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        display: flex;
        flex-direction: column;
        gap: 0.125rem;
        z-index: 1;
      }

      .day-objective {
        padding: 0.125rem 0.25rem;
        border-radius: 0.125rem;
        font-size: 0.5rem;
        color: white;
        cursor: pointer;
        overflow: hidden;
        white-space: nowrap;
        text-overflow: ellipsis;
      }

      /* Details panel */
      .objective-details-panel {
        position: fixed;
        top: 0;
        right: -400px;
        width: 400px;
        height: 100vh;
        background: var(--dropdown-bg);
        border-left: 1px solid var(--btn-primary-border);
        box-shadow: -4px 0 20px rgba(2, 6, 23, 0.1);
        transition: right 0.3s ease;
        z-index: 1000;
        display: flex;
        flex-direction: column;
      }

      .objective-details-panel.open {
        right: 0;
      }

      .panel-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .panel-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .panel-close-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .panel-close-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      .panel-content {
        flex: 1;
        overflow-y: auto;
        padding: 1.5rem;
      }

      .detail-header {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        margin-bottom: 1.5rem;
      }

      .detail-icon {
        width: 48px;
        height: 48px;
        border-radius: 0.75rem;
        background: var(--header-grad);
        color: white;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }

      .detail-icon .material-icons {
        font-size: 1.5rem;
      }

      .detail-info {
        flex: 1;
        min-width: 0;
      }

      .detail-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.5rem 0;
      }

      .detail-meta {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .detail-section {
        margin-bottom: 1.5rem;
      }

      .section-title {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.75rem 0;
      }

      .section-content {
        font-size: 0.875rem;
        color: var(--text);
        line-height: 1.6;
      }

      .progress-detail {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
      }

      .progress-stats-large {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
        margin-bottom: 1rem;
      }

      .stat-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .stat-label {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .stat-value {
        font-size: 1.125rem;
        font-weight: 700;
        color: var(--text);
      }

      .confidence-badge {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        border-radius: 0.375rem;
        font-size: 0.75rem;
        font-weight: 600;
      }

      .progress-bar-large {
        height: 12px;
        background: var(--btn-bg);
        border-radius: 6px;
        overflow: hidden;
        margin: 1rem 0;
      }

      .progress-range {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .key-results-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .key-result-item {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
      }

      .kr-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .kr-title {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
        flex: 1;
      }

      .kr-weight {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text);
        background: var(--btn-primary-border);
        padding: 0.125rem 0.5rem;
        border-radius: 1rem;
      }

      .kr-description {
        font-size: 0.75rem;
        color: var(--muted);
        margin: 0 0 0.75rem 0;
        line-height: 1.4;
      }

      .kr-progress {
        margin-bottom: 0.75rem;
      }

      .kr-values {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.75rem;
        color: var(--muted);
        margin-top: 0.25rem;
      }

      .kr-current {
        color: var(--text);
        font-weight: 600;
      }

      .kr-percentage {
        margin-left: auto;
        font-weight: 600;
      }

      .updates-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .update-item {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.75rem;
      }

      .update-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .update-user {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .update-date {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .update-content {
        font-size: 0.875rem;
        color: var(--text);
        line-height: 1.4;
      }

      .update-comment {
        margin: 0 0 0.5rem 0;
      }

      .update-stats {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .update-value {
        font-weight: 600;
        color: var(--text);
      }

      .update-progress {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .add-update-form {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
      }

      .update-input {
        width: 100%;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.875rem;
        resize: vertical;
        min-height: 60px;
        margin-bottom: 0.75rem;
        outline: none;
      }

      .update-input::placeholder {
        color: var(--muted);
      }

      .update-actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .update-value-input {
        flex: 1;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        outline: none;
      }

      .update-submit-btn {
        background: var(--header-grad);
        color: white;
        border: none;
        border-radius: 0.5rem;
        padding: 0.5rem 1rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .update-submit-btn:hover {
        opacity: 0.9;
      }

      .metadata-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }

      .metadata-item {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .metadata-label {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .metadata-value {
        font-size: 0.875rem;
        color: var(--text);
        font-weight: 500;
      }

      .detail-actions {
        display: flex;
        gap: 0.5rem;
        margin-top: 2rem;
        padding-top: 1.5rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .detail-actions .action-btn {
        flex: 1;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 0.75rem;
        border: none;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .action-btn.primary {
        background: var(--header-grad);
        color: white;
      }

      .action-btn.secondary {
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }

      .action-btn.danger {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
        border: 1px solid rgba(239, 68, 68, 0.2);
      }

      .action-btn:hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 8px rgba(2, 6, 23, 0.1);
      }

      /* Modal */
      .objective-modal {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1001;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
      }

      .objective-modal.open {
        opacity: 1;
        visibility: visible;
      }

      .modal-overlay {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        backdrop-filter: blur(4px);
      }

      .modal-content {
        position: relative;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 1rem;
        width: 90%;
        max-width: 800px;
        max-height: 90vh;
        display: flex;
        flex-direction: column;
        z-index: 1;
        box-shadow: 0 20px 60px rgba(2, 6, 23, 0.3);
      }

      .modal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .modal-header h3 {
        margin: 0;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
      }

      .modal-close-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .modal-close-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      .modal-body {
        flex: 1;
        overflow-y: auto;
        padding: 1.5rem;
      }

      .objective-form {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .form-group {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .form-label {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .form-input,
      .form-textarea,
      .form-select {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.75rem 1rem;
        font-size: 0.875rem;
        outline: none;
        transition: all 0.2s ease;
      }

      .form-input:focus,
      .form-textarea:focus,
      .form-select:focus {
        border-color: var(--muted);
        box-shadow: 0 0 0 3px rgba(99, 102, 241, 0.1);
      }

      .form-textarea {
        resize: vertical;
        min-height: 80px;
      }

      .form-row {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }

      .form-section {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .form-section .section-title {
        margin: 0 0 1rem 0;
      }

      .tags-input {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.5rem;
      }

      .tags-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 0.5rem;
      }

      .tags-list .tag {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        background: var(--header-grad);
        color: white;
        padding: 0.25rem 0.75rem;
        border-radius: 1rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .tag-remove {
        cursor: pointer;
        font-size: 1rem;
        line-height: 1;
        opacity: 0.8;
        transition: opacity 0.2s ease;
      }

      .tag-remove:hover {
        opacity: 1;
      }

      .tag-input {
        width: 100%;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.875rem;
        outline: none;
        padding: 0.25rem;
      }

      .key-results-form {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .key-result-form {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
      }

      .kr-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .kr-header h5 {
        margin: 0;
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
      }

      .kr-remove-btn {
        background: rgba(239, 68, 68, 0.1);
        border: 1px solid rgba(239, 68, 68, 0.2);
        color: #ef4444;
        border-radius: 0.375rem;
        padding: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .kr-remove-btn:hover {
        background: rgba(239, 68, 68, 0.2);
      }

      .add-kr-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .add-kr-btn:hover {
        background: var(--btn-bg-hover);
      }

      .modal-footer {
        display: flex;
        justify-content: flex-end;
        gap: 1rem;
        padding: 1.5rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .modal-btn {
        padding: 0.75rem 1.5rem;
        border-radius: 0.5rem;
        font-size: 0.875rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.2s ease;
        border: none;
      }

      .modal-btn.secondary {
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
      }

      .modal-btn.primary {
        background: var(--header-grad);
        color: white;
      }

      .modal-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .modal-btn:not(:disabled):hover {
        transform: translateY(-1px);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
      }

      /* Responsive */
      @media (max-width: 768px) {
        .objectives-header,
        .objectives-stats,
        .objectives-main {
          padding: 1rem;
        }

        .header-content {
          flex-direction: column;
          align-items: stretch;
        }

        .header-right {
          flex-direction: column;
          align-items: stretch;
        }

        .new-objective-btn {
          justify-content: center;
        }

        .filters-grid {
          grid-template-columns: 1fr;
        }

        .form-row {
          grid-template-columns: 1fr;
        }

        .list-header,
        .objective-row {
          grid-template-columns: 1fr;
        }

        .row-item {
          margin-bottom: 0.5rem;
        }

        .grid-container {
          grid-template-columns: 1fr;
        }

        .objective-details-panel {
          width: 100%;
          right: -100%;
        }

        .metadata-grid {
          grid-template-columns: 1fr;
        }

        .detail-actions {
          flex-direction: column;
        }

        .progress-stats-large {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class ObjectivesComponent implements OnInit, OnDestroy {
  // Datos de ejemplo
  objectives: Objective[] = [
    {
      id: '1',
      title: 'Incrementar ingresos trimestrales',
      description:
        'Aumentar los ingresos totales en un 20% comparado con el trimestre anterior mediante nuevas estrategias de marketing y ventas.',
      type: 'okr',
      category: 'business',
      status: 'active',
      priority: 'high',
      currentValue: 45000,
      targetValue: 60000,
      startValue: 50000,
      unit: '€',
      format: 'currency',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-03-31'),
      lastUpdated: new Date('2024-02-15'),
      progress: 75,
      confidence: 'high',
      trend: 'up',
      keyResults: [
        {
          id: 'kr1',
          title: 'Aumentar ventas online',
          description: 'Incrementar ventas en plataforma online en un 30%',
          currentValue: 25,
          targetValue: 30,
          startValue: 20,
          unit: '%',
          progress: 83,
          status: 'onTrack',
          weight: 40,
        },
        {
          id: 'kr2',
          title: 'Reducir costes operativos',
          description: 'Disminuir costes operativos en un 15%',
          currentValue: 10,
          targetValue: 15,
          startValue: 0,
          unit: '%',
          progress: 67,
          status: 'onTrack',
          weight: 30,
        },
      ],
      tags: ['ingresos', 'trimestre', 'crecimiento'],
      color: '#6366F1',
      icon: 'trending_up',
      isFavorite: true,
      isArchived: false,
      createdAt: new Date('2023-12-15'),
      owner: 'Juan Pérez',
    },
    {
      id: '2',
      title: 'Mejorar satisfacción del cliente',
      description:
        'Alcanzar un NPS de 8.5 o superior a través de mejoras en soporte y experiencia de usuario.',
      type: 'kpi',
      category: 'product',
      status: 'behind',
      priority: 'medium',
      currentValue: 7.8,
      targetValue: 8.5,
      startValue: 7.5,
      unit: 'puntos',
      format: 'number',
      startDate: new Date('2024-01-01'),
      endDate: new Date('2024-06-30'),
      lastUpdated: new Date('2024-02-10'),
      progress: 46,
      confidence: 'medium',
      trend: 'stable',
      tags: ['nps', 'cliente', 'satisfacción'],
      color: '#10B981',
      icon: 'sentiment_satisfied',
      isFavorite: false,
      isArchived: false,
      createdAt: new Date('2023-11-20'),
      owner: 'María López',
    },
    {
      id: '3',
      title: 'Lanzar nueva funcionalidad',
      description:
        'Desarrollar y lanzar el módulo de reportes avanzados antes del fin de Q1.',
      type: 'project',
      category: 'development',
      status: 'atRisk',
      priority: 'critical',
      currentValue: 60,
      targetValue: 100,
      startValue: 0,
      unit: '%',
      format: 'percent',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-03-31'),
      lastUpdated: new Date('2024-02-20'),
      progress: 60,
      confidence: 'low',
      trend: 'down',
      dependencies: ['1'],
      tags: ['desarrollo', 'lanzamiento', 'funcionalidad'],
      color: '#F59E0B',
      icon: 'rocket_launch',
      isFavorite: false,
      isArchived: false,
      createdAt: new Date('2023-12-01'),
      assignedTo: ['Carlos Ruiz', 'Ana García'],
    },
  ];

  // Filtros
  filter: ObjectiveFilter = {
    status: ['active', 'behind', 'atRisk'],
    type: ['okr', 'kpi', 'goal', 'project', 'personal'],
    category: [
      'business',
      'product',
      'marketing',
      'sales',
      'development',
      'personal',
    ],
    priority: ['low', 'medium', 'high', 'critical'],
  };

  quickFilters = [
    {
      id: 'active',
      label: 'Activos',
      icon: 'play_arrow',
      active: true,
      count: 0,
    },
    { id: 'today', label: 'Hoy', icon: 'today', active: false, count: 0 },
    {
      id: 'week',
      label: 'Semana',
      icon: 'date_range',
      active: false,
      count: 0,
    },
    {
      id: 'high',
      label: 'Alta Prioridad',
      icon: 'priority_high',
      active: false,
      count: 0,
    },
    {
      id: 'favorites',
      label: 'Favoritos',
      icon: 'star',
      active: false,
      count: 0,
    },
  ];

  statusOptions = [
    { value: 'active', label: 'Activo' },
    { value: 'completed', label: 'Completado' },
    { value: 'behind', label: 'Atrasado' },
    { value: 'atRisk', label: 'En Riesgo' },
    { value: 'cancelled', label: 'Cancelado' },
  ];

  typeOptions = [
    { value: 'okr', label: 'OKR' },
    { value: 'kpi', label: 'KPI' },
    { value: 'goal', label: 'Meta' },
    { value: 'project', label: 'Proyecto' },
    { value: 'personal', label: 'Personal' },
  ];

  priorityOptions = [
    { value: 'low', label: 'Baja' },
    { value: 'medium', label: 'Media' },
    { value: 'high', label: 'Alta' },
    { value: 'critical', label: 'Crítica' },
  ];

  // Estadísticas
  stats = [
    {
      id: 'total',
      label: 'Total Objetivos',
      value: 0,
      icon: 'flag',
      color: '#6366F1',
      trend: 'up',
      change: 12,
    },
    {
      id: 'active',
      label: 'Activos',
      value: 0,
      icon: 'play_arrow',
      color: '#10B981',
      trend: 'stable',
      change: 0,
    },
    {
      id: 'completed',
      label: 'Completados',
      value: 0,
      icon: 'check_circle',
      color: '#8B5CF6',
      trend: 'up',
      change: 8,
    },
    {
      id: 'behind',
      label: 'Atrasados',
      value: 0,
      icon: 'schedule',
      color: '#F59E0B',
      trend: 'down',
      change: -3,
    },
    {
      id: 'atRisk',
      label: 'En Riesgo',
      value: 0,
      icon: 'warning',
      color: '#EF4444',
      trend: 'up',
      change: 5,
    },
  ];

  // Categorías
  categories = [
    { id: 'all', name: 'Todos', icon: 'dashboard', count: 0 },
    { id: 'business', name: 'Negocio', icon: 'business', count: 0 },
    { id: 'product', name: 'Producto', icon: 'widgets', count: 0 },
    { id: 'marketing', name: 'Marketing', icon: 'campaign', count: 0 },
    { id: 'sales', name: 'Ventas', icon: 'point_of_sale', count: 0 },
    { id: 'development', name: 'Desarrollo', icon: 'code', count: 0 },
    { id: 'personal', name: 'Personal', icon: 'person', count: 0 },
  ];

  // Vistas
  viewOptions = [
    { id: 'list', label: 'Lista', icon: 'list' },
    { id: 'cards', label: 'Tarjetas', icon: 'grid_view' },
    { id: 'timeline', label: 'Timeline', icon: 'timeline' },
  ];

  // Estado del componente
  showAdvancedFilters = false;
  filteredObjectives: Objective[] = [];
  selectedObjective: string | null = null;
  selectedObjectiveData: Objective | null = null;
  activeView = 'list';
  activeCategory = 'all';
  sortBy = 'progress';
  overallProgress = 0;

  // Modal
  showObjectiveModal = false;
  editingObjective = false;
  modalObjective: Objective = this.createEmptyObjective();
  modalKeyResults: KeyResult[] = [];
  newTag = '';

  // Actualizaciones
  progressUpdates: ProgressUpdate[] = [];
  newUpdateComment = '';
  newUpdateValue = 0;

  // Timeline
  timelineMonths: any[] = [];
  currentMonth = '';

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.initializeData();
    this.calculateStats();
    this.setupSearch();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private initializeData() {
    // Calcular progreso total
    this.calculateOverallProgress();

    // Filtrar objetivos iniciales
    this.applyFilters();

    // Calcular conteos
    this.calculateCounts();

    // Inicializar timeline
    this.initializeTimeline();

    // Datos de ejemplo para actualizaciones
    this.progressUpdates = [
      {
        id: '1',
        objectiveId: '1',
        date: new Date('2024-02-15'),
        value: 45000,
        progress: 75,
        comment:
          'Gran progreso este mes, superamos las expectativas de ventas online.',
        user: 'Juan Pérez',
        confidence: 'high',
      },
      {
        id: '2',
        objectiveId: '1',
        date: new Date('2024-02-01'),
        value: 40000,
        progress: 67,
        comment:
          'Avance constante, ligeramente por encima del objetivo intermedio.',
        user: 'Juan Pérez',
        confidence: 'medium',
      },
    ];
  }

  private calculateOverallProgress() {
    if (this.objectives.length === 0) {
      this.overallProgress = 0;
      return;
    }

    const totalProgress = this.objectives.reduce(
      (sum, obj) => sum + obj.progress,
      0,
    );
    this.overallProgress = Math.round(totalProgress / this.objectives.length);
  }

  private calculateStats() {
    this.stats[0].value = this.objectives.length;
    this.stats[1].value = this.objectives.filter(
      (o) => o.status === 'active',
    ).length;
    this.stats[2].value = this.objectives.filter(
      (o) => o.status === 'completed',
    ).length;
    this.stats[3].value = this.objectives.filter(
      (o) => o.status === 'behind',
    ).length;
    this.stats[4].value = this.objectives.filter(
      (o) => o.status === 'atRisk',
    ).length;
  }

  private calculateCounts() {
    // Contar objetivos por categoría
    this.categories.forEach((cat) => {
      if (cat.id === 'all') {
        cat.count = this.objectives.length;
      } else {
        cat.count = this.objectives.filter((o) => o.category === cat.id).length;
      }
    });

    // Contar filtros rápidos
    this.quickFilters[0].count = this.objectives.filter(
      (o) => o.status === 'active',
    ).length;
    this.quickFilters[1].count = this.objectives.filter(
      (o) => new Date(o.endDate).toDateString() === new Date().toDateString(),
    ).length;
    this.quickFilters[2].count = this.objectives.filter((o) =>
      this.isDateInThisWeek(o.endDate),
    ).length;
    this.quickFilters[3].count = this.objectives.filter(
      (o) => o.priority === 'high' || o.priority === 'critical',
    ).length;
    this.quickFilters[4].count = this.objectives.filter(
      (o) => o.isFavorite,
    ).length;
  }

  private isDateInThisWeek(date: Date): boolean {
    const today = new Date();
    const weekStart = new Date(today.setDate(today.getDate() - today.getDay()));
    const weekEnd = new Date(today.setDate(today.getDate() + 6));
    return date >= weekStart && date <= weekEnd;
  }

  private setupSearch() {
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });
  }

  private initializeTimeline() {
    const months = [
      'Ene',
      'Feb',
      'Mar',
      'Abr',
      'May',
      'Jun',
      'Jul',
      'Ago',
      'Sep',
      'Oct',
      'Nov',
      'Dic',
    ];
    const currentDate = new Date();
    this.currentMonth = months[currentDate.getMonth()];

    // Generar 3 meses de timeline
    for (let i = -1; i <= 1; i++) {
      const monthDate = new Date();
      monthDate.setMonth(currentDate.getMonth() + i);

      const month = {
        name: months[monthDate.getMonth()],
        days: [] as any[],
      };

      // Generar días del mes
      const daysInMonth = new Date(
        monthDate.getFullYear(),
        monthDate.getMonth() + 1,
        0,
      ).getDate();
      for (let day = 1; day <= daysInMonth; day++) {
        const dayDate = new Date(
          monthDate.getFullYear(),
          monthDate.getMonth(),
          day,
        );
        const dayObjectives = this.objectives
          .filter((obj) =>
            this.isDateInRange(dayDate, obj.startDate, obj.endDate),
          )
          .map((obj) => ({
            id: obj.id,
            title: obj.title,
            color: obj.color || '#6366F1',
            priority: obj.priority,
          }));

        month.days.push({
          date: dayDate,
          objectives: dayObjectives.slice(0, 2), // Limitar a 2 por día
        });
      }

      this.timelineMonths.push(month);
    }
  }

  private isDateInRange(date: Date, start: Date, end: Date): boolean {
    return date >= start && date <= end;
  }

  // Métodos de filtrado
  onFilterChange() {
    this.searchSubject.next('this.filter.search');
  }

  applyFilters() {
    let filtered = [...this.objectives];

    // Filtrar por búsqueda
    if (this.filter.search) {
      const searchLower = this.filter.search.toLowerCase();
      filtered = filtered.filter(
        (obj) =>
          obj.title.toLowerCase().includes(searchLower) ||
          obj.description.toLowerCase().includes(searchLower) ||
          obj.tags.some((tag) => tag.toLowerCase().includes(searchLower)),
      );
    }

    // Filtrar por estado
    if (this.filter.status.length > 0) {
      filtered = filtered.filter((obj) =>
        this.filter.status.includes(obj.status),
      );
    }

    // Filtrar por tipo
    if (this.filter.type.length > 0) {
      filtered = filtered.filter((obj) => this.filter.type.includes(obj.type));
    }

    // Filtrar por categoría
    if (this.filter.category.length > 0) {
      filtered = filtered.filter((obj) =>
        this.filter.category.includes(obj.category),
      );
    }

    // Filtrar por prioridad
    if (this.filter.priority.length > 0) {
      filtered = filtered.filter((obj) =>
        this.filter.priority.includes(obj.priority),
      );
    }

    // Filtrar por categoría activa
    if (this.activeCategory !== 'all') {
      filtered = filtered.filter((obj) => obj.category === this.activeCategory);
    }

    this.filteredObjectives = filtered;
    this.calculateStats();
  }

  applyQuickFilter(filterId: string) {
    this.quickFilters.forEach((f) => (f.active = f.id === filterId));

    switch (filterId) {
      case 'active':
        this.filter.status = ['active'];
        break;
      case 'high':
        this.filter.priority = ['high', 'critical'];
        break;
      case 'favorites':
        this.filteredObjectives = this.objectives.filter((o) => o.isFavorite);
        return;
      case 'today':
        const today = new Date();
        this.filteredObjectives = this.objectives.filter(
          (o) => new Date(o.endDate).toDateString() === today.toDateString(),
        );
        return;
      case 'week':
        this.filteredObjectives = this.objectives.filter((o) =>
          this.isDateInThisWeek(o.endDate),
        );
        return;
    }

    this.applyFilters();
  }

  toggleFilterStatus(status: string) {
    const index = this.filter.status.indexOf(status);
    if (index > -1) {
      this.filter.status.splice(index, 1);
    } else {
      this.filter.status.push(status);
    }
    this.applyFilters();
  }

  toggleFilterType(type: string) {
    const index = this.filter.type.indexOf(type);
    if (index > -1) {
      this.filter.type.splice(index, 1);
    } else {
      this.filter.type.push(type);
    }
    this.applyFilters();
  }

  toggleFilterPriority(priority: string) {
    const index = this.filter.priority.indexOf(priority);
    if (index > -1) {
      this.filter.priority.splice(index, 1);
    } else {
      this.filter.priority.push(priority);
    }
    this.applyFilters();
  }

  toggleAdvancedFilters() {
    this.showAdvancedFilters = !this.showAdvancedFilters;
  }

  clearFilters() {
    this.filter = {
      status: ['active', 'behind', 'atRisk'],
      type: ['okr', 'kpi', 'goal', 'project', 'personal'],
      category: [
        'business',
        'product',
        'marketing',
        'sales',
        'development',
        'personal',
      ],
      priority: ['low', 'medium', 'high', 'critical'],
    };
    this.activeCategory = 'all';
    this.applyFilters();
  }

  // Métodos de UI
  setActiveCategory(categoryId: string) {
    this.activeCategory = categoryId;
    this.applyFilters();
  }

  setActiveView(viewId: string) {
    this.activeView = viewId;
  }

  applySort() {
    this.filteredObjectives.sort((a, b) => {
      switch (this.sortBy) {
        case 'progress':
          return b.progress - a.progress;
        case 'priority':
          const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'dueDate':
          return new Date(a.endDate).getTime() - new Date(b.endDate).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'createdAt':
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        default:
          return 0;
      }
    });
  }

  // Métodos de objetivos
  selectObjective(id: string) {
    this.selectedObjective = id;
    this.selectedObjectiveData =
      this.objectives.find((o) => o.id === id) || null;
  }

  closeDetailsPanel() {
    this.selectedObjective = null;
    this.selectedObjectiveData = null;
  }

  getObjectiveIcon(objective: Objective): string {
    if (objective.icon) return objective.icon;

    const icons: Record<string, string> = {
      okr: 'track_changes',
      kpi: 'trending_up',
      goal: 'flag',
      project: 'rocket_launch',
      personal: 'person',
    };
    return icons[objective.type] || 'flag';
  }

  getProgressClass(progress: number): string {
    if (progress >= 75) return 'progress-on-track';
    if (progress >= 50) return 'progress-behind';
    return 'progress-at-risk';
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      active: 'Activo',
      completed: 'Completado',
      behind: 'Atrasado',
      atRisk: 'En Riesgo',
      cancelled: 'Cancelado',
    };
    return labels[status] || status;
  }

  getPriorityLabel(priority: string): string {
    const labels: Record<string, string> = {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
      critical: 'Crítica',
    };
    return labels[priority] || priority;
  }

  getTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      okr: 'OKR',
      kpi: 'KPI',
      goal: 'Meta',
      project: 'Proyecto',
      personal: 'Personal',
    };
    return labels[type] || type;
  }

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      business: 'Negocio',
      product: 'Producto',
      marketing: 'Marketing',
      sales: 'Ventas',
      development: 'Desarrollo',
      personal: 'Personal',
    };
    return labels[category] || category;
  }

  getConfidenceLabel(confidence: string): string {
    const labels: Record<string, string> = {
      low: 'Baja',
      medium: 'Media',
      high: 'Alta',
    };
    return labels[confidence] || confidence;
  }

  getKRStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      onTrack: 'En camino',
      offTrack: 'Fuera de camino',
      atRisk: 'En riesgo',
      completed: 'Completado',
    };
    return labels[status] || status;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatValue(value: number, format: string): string {
    switch (format) {
      case 'currency':
        return new Intl.NumberFormat('es-ES', {
          style: 'currency',
          currency: 'EUR',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(value);
      case 'percent':
        return `${value}%`;
      case 'number':
        return new Intl.NumberFormat('es-ES').format(value);
      case 'time':
        return `${value}h`;
      default:
        return value.toString();
    }
  }

  getRemainingDays(endDate: Date): string {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) {
      return `Hace ${Math.abs(diffDays)} días`;
    } else if (diffDays === 0) {
      return 'Hoy';
    } else if (diffDays === 1) {
      return 'Mañana';
    } else if (diffDays <= 7) {
      return `${diffDays} días`;
    } else if (diffDays <= 30) {
      return `${Math.floor(diffDays / 7)} semanas`;
    } else {
      return `${Math.floor(diffDays / 30)} meses`;
    }
  }

  getRemainingTimeClass(endDate: Date): string {
    const today = new Date();
    const end = new Date(endDate);
    const diffTime = end.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays < 0) return 'date-late';
    if (diffDays <= 7) return 'date-warning';
    return 'date-on-time';
  }

  // Métodos de acciones
  openNewObjectiveModal() {
    this.editingObjective = false;
    this.modalObjective = this.createEmptyObjective();
    this.modalKeyResults = [];
    this.showObjectiveModal = true;
  }

  editObjective(objective: Objective) {
    this.editingObjective = true;
    this.modalObjective = { ...objective };
    this.modalKeyResults = objective.keyResults
      ? [...objective.keyResults]
      : [];
    this.showObjectiveModal = true;
  }

  closeObjectiveModal() {
    this.showObjectiveModal = false;
    this.modalObjective = this.createEmptyObjective();
    this.modalKeyResults = [];
    this.newTag = '';
  }

  saveObjective() {
    if (this.editingObjective) {
      // Actualizar objetivo existente
      const index = this.objectives.findIndex(
        (o) => o.id === this.modalObjective.id,
      );
      if (index > -1) {
        this.modalObjective.lastUpdated = new Date();
        this.modalObjective.keyResults = this.modalKeyResults;
        this.objectives[index] = { ...this.modalObjective };
      }
    } else {
      // Crear nuevo objetivo
      const newObjective: Objective = {
        ...this.modalObjective,
        id: Date.now().toString(),
        createdAt: new Date(),
        lastUpdated: new Date(),
        keyResults: this.modalKeyResults,
      };
      this.objectives.unshift(newObjective);
    }

    this.applyFilters();
    this.calculateOverallProgress();
    this.calculateStats();
    this.closeObjectiveModal();
  }

  deleteObjective(id: string) {
    if (confirm('¿Estás seguro de que quieres eliminar este objetivo?')) {
      this.objectives = this.objectives.filter((o) => o.id !== id);
      if (this.selectedObjective === id) {
        this.closeDetailsPanel();
      }
      this.applyFilters();
      this.calculateOverallProgress();
      this.calculateStats();
    }
  }

  archiveObjective(id: string) {
    const objective = this.objectives.find((o) => o.id === id);
    if (objective) {
      objective.isArchived = !objective.isArchived;
      this.applyFilters();
    }
  }

  toggleFavorite(id: string) {
    const objective = this.objectives.find((o) => o.id === id);
    if (objective) {
      objective.isFavorite = !objective.isFavorite;
    }
  }

  openCardMenu(objective: Objective, event: Event) {
    event.stopPropagation();
    // Implementar menú contextual
    console.log('Abrir menú para:', objective.title);
  }

  // Métodos de formulario
  createEmptyObjective(): Objective {
    return {
      id: '',
      title: '',
      description: '',
      type: 'okr',
      category: 'business',
      status: 'active',
      priority: 'medium',
      currentValue: 0,
      targetValue: 100,
      startValue: 0,
      unit: '',
      format: 'number',
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 días desde hoy
      lastUpdated: new Date(),
      progress: 0,
      confidence: 'medium',
      trend: 'stable',
      tags: [],
      isFavorite: false,
      isArchived: false,
      createdAt: new Date(),
    };
  }

  addTag() {
    if (this.newTag.trim()) {
      this.modalObjective.tags.push(this.newTag.trim());
      this.newTag = '';
    }
  }

  removeTag(tag: string) {
    const index = this.modalObjective.tags.indexOf(tag);
    if (index > -1) {
      this.modalObjective.tags.splice(index, 1);
    }
  }

  addKeyResult() {
    this.modalKeyResults.push({
      id: Date.now().toString(),
      title: '',
      description: '',
      currentValue: 0,
      targetValue: 100,
      startValue: 0,
      unit: '',
      progress: 0,
      status: 'onTrack',
      weight: 0,
    });
  }

  removeKeyResult(index: number) {
    this.modalKeyResults.splice(index, 1);
  }

  // Métodos de actualizaciones
  addProgressUpdate() {
    if (!this.selectedObjectiveData || !this.newUpdateComment.trim()) return;

    const update: ProgressUpdate = {
      id: Date.now().toString(),
      objectiveId: this.selectedObjectiveData.id,
      date: new Date(),
      value: this.newUpdateValue || this.selectedObjectiveData.currentValue,
      progress: this.calculateNewProgress(
        this.selectedObjectiveData,
        this.newUpdateValue,
      ),
      comment: this.newUpdateComment,
      user: 'Usuario Actual', // En una app real, usaría el usuario autenticado
    };

    this.progressUpdates.unshift(update);

    // Actualizar objetivo
    const objective = this.objectives.find(
      (o) => o.id === this.selectedObjectiveData!.id,
    );
    if (objective) {
      objective.currentValue = update.value;
      objective.progress = update.progress;
      objective.lastUpdated = new Date();

      // Recalcular confianza basada en progreso
      if (update.progress >= 80) objective.confidence = 'high';
      else if (update.progress >= 50) objective.confidence = 'medium';
      else objective.confidence = 'low';

      // Actualizar UI
      this.selectedObjectiveData = { ...objective };
      this.applyFilters();
      this.calculateOverallProgress();
    }

    // Limpiar formulario
    this.newUpdateComment = '';
    this.newUpdateValue = 0;
  }

  private calculateNewProgress(objective: Objective, newValue: number): number {
    const range = objective.targetValue - objective.startValue;
    if (range === 0) return 100;

    const progress = ((newValue - objective.startValue) / range) * 100;
    return Math.min(Math.max(progress, 0), 100);
  }

  // Métodos de timeline
  previousMonth() {
    // Implementar navegación de meses
  }

  nextMonth() {
    // Implementar navegación de meses
  }
}
