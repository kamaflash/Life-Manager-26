import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import {
  ActivityItem,
  ChartData,
  MetricCard,
  QuickStat,
  TopItem,
} from '../../../core/interfaces';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header del dashboard -->
    <div class="dashboard-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="dashboard-title">Análisis General</h1>
          <p class="dashboard-subtitle">
            Resumen de métricas y rendimiento del sistema
          </p>
        </div>

        <div class="header-right">
          <!-- Filtro de rango de fechas -->
          <div class="date-filter">
            <div class="date-input-group">
              <span class="date-icon material-icons">calendar_today</span>
              <select
                [(ngModel)]="selectedDateRange"
                (ngModelChange)="onDateRangeChange($event)"
                class="date-select"
              >
                <option value="today">Hoy</option>
                <option value="yesterday">Ayer</option>
                <option value="last7">Últimos 7 días</option>
                <option value="last30">Últimos 30 días</option>
                <option value="month">Este mes</option>
                <option value="lastMonth">Mes pasado</option>
                <option value="year">Este año</option>
                <option value="custom">Personalizado</option>
              </select>
            </div>

            <div
              class="date-custom-range"
              *ngIf="selectedDateRange === 'custom'"
            >
              <input
                type="date"
                [(ngModel)]="customStartDate"
                class="date-input"
              />
              <span class="date-separator">-</span>
              <input
                type="date"
                [(ngModel)]="customEndDate"
                class="date-input"
              />
              <button class="date-apply-btn" (click)="applyCustomDate()">
                <span class="material-icons">check</span>
              </button>
            </div>
          </div>

          <!-- Filtros rápidos -->
          <div class="quick-filters">
            <button
              *ngFor="let filter of quickFilters"
              class="quick-filter-btn"
              [class.active]="filter.active"
              (click)="toggleQuickFilter(filter)"
            >
              <span class="material-icons">{{ filter.icon }}</span>
              <span>{{ filter.label }}</span>
            </button>
          </div>

          <!-- Botón refresh -->
          <button
            class="refresh-btn"
            [class.loading]="refreshing"
            (click)="refreshDashboard()"
            title="Actualizar datos"
          >
            <span class="material-icons">{{
              refreshing ? 'refresh' : 'sync'
            }}</span>
            <span class="refresh-text">{{
              refreshing ? 'Actualizando...' : 'Actualizar'
            }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Métricas principales -->
    <div class="metrics-grid">
      <div
        *ngFor="let metric of metrics"
        class="metric-card"
        [class]="'metric-' + metric.color"
      >
        <div class="metric-header">
          <div class="metric-icon">
            <span class="material-icons">{{ metric.icon }}</span>
          </div>
          <div class="metric-info">
            <h3 class="metric-title">{{ metric.title }}</h3>
            <p *ngIf="metric.description" class="metric-description">
              {{ metric.description }}
            </p>
          </div>
          <div class="metric-menu">
            <button class="menu-btn">
              <span class="material-icons">more_vert</span>
            </button>
          </div>
        </div>

        <div class="metric-body">
          <div class="metric-value">
            <span class="value-prefix" *ngIf="metric.prefix">{{
              metric.prefix
            }}</span>
            <span class="value-number">{{ formatMetricValue(metric) }}</span>
            <span class="value-suffix" *ngIf="metric.suffix">{{
              metric.suffix
            }}</span>
          </div>

          <div class="metric-change" [class]="'change-' + metric.changeType">
            <span class="change-icon material-icons">
              {{ getChangeIcon(metric.changeType) }}
            </span>
            <span class="change-value">
              {{ metric.change > 0 ? '+' : '' }}{{ metric.change }}%
            </span>
            <span class="change-period">vs período anterior</span>
          </div>
        </div>

        <div class="metric-footer">
          <div class="metric-progress" *ngIf="!metric.loading">
            <div
              class="progress-bar"
              [style.width.%]="getProgressValue(metric)"
            ></div>
          </div>
          <div class="metric-loading" *ngIf="metric.loading">
            <div class="loading-spinner"></div>
            <span>Cargando...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Gráficos y visualizaciones -->
    <div class="charts-section">
      <div class="chart-main">
        <div class="chart-header">
          <h3 class="chart-title">Rendimiento general</h3>
          <div class="chart-legend">
            <div
              class="legend-item"
              *ngFor="let dataset of performanceChart.datasets"
            >
              <span
                class="legend-color"
                [style.background]="getDatasetColor(dataset)"
              ></span>
              <span class="legend-label">{{ dataset.label }}</span>
            </div>
          </div>
          <div class="chart-controls">
            <select [(ngModel)]="selectedChartType" class="chart-type-select">
              <option value="line">Línea</option>
              <option value="bar">Barras</option>
              <option value="area">Área</option>
            </select>
            <button class="chart-export-btn" (click)="exportChart()">
              <span class="material-icons">download</span>
            </button>
          </div>
        </div>

        <div class="chart-container">
          <!-- Gráfico de rendimiento (simulado) -->
          <div class="chart-placeholder" #performanceChartCanvas>
            <div class="chart-grid">
              <div class="grid-line" *ngFor="let line of gridLines"></div>
            </div>

            <div
              class="chart-data"
              *ngIf="
                selectedChartType === 'line' || selectedChartType === 'area'
              "
            >
              <div
                *ngFor="let dataset of performanceChart.datasets; let i = index"
                class="chart-line-container"
              >
                <svg class="chart-line" [attr.data-index]="i">
                  <polyline
                    [attr.points]="getLinePoints(dataset.data)"
                    [style.stroke]="getDatasetColor(dataset)"
                    [style.fill]="
                      selectedChartType === 'area'
                        ? getDatasetColor(dataset) + '40'
                        : 'none'
                    "
                    stroke-width="2"
                  />
                </svg>
              </div>
            </div>

            <div class="chart-data" *ngIf="selectedChartType === 'bar'">
              <div
                *ngFor="let dataset of performanceChart.datasets; let i = index"
                class="chart-bars-container"
              >
                <div
                  *ngFor="let value of dataset.data; let j = index"
                  class="chart-bar"
                  [style.left.%]="(j / (dataset.data.length - 1)) * 100"
                  [style.height.%]="(value / maxChartValue) * 80"
                  [style.background]="getDatasetColor(dataset)"
                  [attr.data-value]="value"
                ></div>
              </div>
            </div>

            <div class="chart-labels">
              <div
                *ngFor="let label of performanceChart.labels; let i = index"
                class="chart-label"
                [style.left.%]="
                  (i / (performanceChart.labels.length - 1)) * 100
                "
              >
                {{ label }}
              </div>
            </div>

            <div class="chart-tooltip" #chartTooltip></div>
          </div>
        </div>

        <div class="chart-footer">
          <div class="chart-stats">
            <div class="chart-stat" *ngFor="let stat of chartStats">
              <span class="stat-label">{{ stat.label }}</span>
              <span class="stat-value">{{ stat.value }}</span>
              <span class="stat-change" [class]="'change-' + stat.changeType">
                {{ stat.change > 0 ? '+' : '' }}{{ stat.change }}%
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="chart-side">
        <!-- Distribución por categorías -->
        <div class="chart-mini">
          <div class="mini-chart-header">
            <h4 class="mini-title">Distribución</h4>
            <button class="mini-menu-btn">
              <span class="material-icons">more_vert</span>
            </button>
          </div>

          <div class="distribution-chart">
            <div class="donut-chart">
              <div
                class="donut-segment"
                *ngFor="let segment of distributionData; let i = index"
                [style.--segment-color]="segment.color"
                [style.--segment-percentage]="segment.percentage"
                [style.--segment-index]="i"
              >
                <div class="segment-tooltip">
                  <span class="segment-name">{{ segment.name }}</span>
                  <span class="segment-value"
                    >{{ segment.value }} ({{ segment.percentage }}%)</span
                  >
                </div>
              </div>
            </div>

            <div class="distribution-legend">
              <div class="legend-item" *ngFor="let segment of distributionData">
                <span
                  class="legend-color"
                  [style.background]="segment.color"
                ></span>
                <span class="legend-name">{{ segment.name }}</span>
                <span class="legend-percentage">{{ segment.percentage }}%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Top performers -->
        <div class="top-performers">
          <div class="top-header">
            <h4 class="top-title">Top 5 - Rendimiento</h4>
            <select [(ngModel)]="topItemsCategory" class="top-select">
              <option value="users">Usuarios</option>
              <option value="projects">Proyectos</option>
              <option value="teams">Equipos</option>
              <option value="products">Productos</option>
            </select>
          </div>

          <div class="top-list">
            <div
              *ngFor="let item of topItems; let i = index"
              class="top-item"
              [class.selected]="selectedTopItem === item.id"
              (click)="selectTopItem(item.id)"
            >
              <div class="item-rank">
                <span class="rank-number">#{{ i + 1 }}</span>
                <div
                  class="rank-change"
                  [class]="
                    'change-' + (item.change >= 0 ? 'positive' : 'negative')
                  "
                >
                  <span class="material-icons">
                    {{ item.change >= 0 ? 'trending_up' : 'trending_down' }}
                  </span>
                  <span class="change-value">{{ Math.abs(item.change) }}%</span>
                </div>
              </div>

              <div class="item-info">
                <div class="item-avatar" *ngIf="item.avatar">
                  <img [src]="item.avatar" [alt]="item.name" />
                </div>
                <div class="item-icon" *ngIf="item.icon && !item.avatar">
                  <span class="material-icons">{{ item.icon }}</span>
                </div>
                <div class="item-details">
                  <h5 class="item-name">{{ item.name }}</h5>
                  <div class="item-metric">
                    <span class="metric-label">Valor:</span>
                    <span class="metric-value">{{ item.value | number }}</span>
                  </div>
                </div>
              </div>

              <div class="item-actions">
                <button class="item-action-btn" (click)="viewItemDetails(item)">
                  <span class="material-icons">visibility</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Tabla de actividad reciente -->
    <div class="recent-activity">
      <div class="activity-header">
        <h3 class="activity-title">Actividad Reciente</h3>
        <div class="activity-controls">
          <div class="search-activity">
            <span class="search-icon material-icons">search</span>
            <input
              type="text"
              [(ngModel)]="activitySearch"
              (ngModelChange)="filterActivities()"
              placeholder="Buscar actividad..."
              class="search-input"
            />
          </div>
          <select [(ngModel)]="activityFilter" class="activity-filter-select">
            <option value="all">Todas</option>
            <option value="success">Éxitos</option>
            <option value="error">Errores</option>
            <option value="warning">Advertencias</option>
            <option value="update">Actualizaciones</option>
          </select>
        </div>
      </div>

      <div class="activity-table">
        <div class="activity-list">
          <div
            *ngFor="let activity of filteredActivities"
            class="activity-item"
            [class]="'activity-' + activity.type"
          >
            <div class="activity-icon">
              <span class="material-icons">{{
                getActivityIcon(activity.type)
              }}</span>
            </div>

            <div class="activity-content">
              <div class="activity-header-row">
                <h4 class="activity-item-title">{{ activity.title }}</h4>
                <span class="activity-time">{{
                  formatTimeAgo(activity.timestamp)
                }}</span>
              </div>

              <p class="activity-description">{{ activity.description }}</p>

              <div
                class="activity-footer"
                *ngIf="activity.user || activity.metadata"
              >
                <div class="activity-user" *ngIf="activity.user">
                  <div class="user-avatar" *ngIf="activity.userAvatar">
                    <img [src]="activity.userAvatar" [alt]="activity.user" />
                  </div>
                  <span class="user-name">{{ activity.user }}</span>
                </div>

                <div class="activity-metadata" *ngIf="activity.metadata">
                  <span
                    class="metadata-badge"
                    *ngFor="let meta of getMetadataArray(activity.metadata)"
                  >
                    {{ meta }}
                  </span>
                </div>
              </div>
            </div>

            <div class="activity-actions">
              <button
                class="activity-action-btn"
                (click)="viewActivityDetails(activity)"
              >
                <span class="material-icons">open_in_new</span>
              </button>
            </div>
          </div>
        </div>

        <div class="activity-empty" *ngIf="filteredActivities.length === 0">
          <div class="empty-content">
            <span class="material-icons">event_note</span>
            <p>No hay actividades para mostrar</p>
            <button class="empty-action" (click)="resetActivityFilters()">
              Limpiar filtros
            </button>
          </div>
        </div>
      </div>

      <div class="activity-footer">
        <div class="pagination-controls">
          <button
            class="pagination-btn"
            [disabled]="currentPage === 1"
            (click)="previousPage()"
          >
            <span class="material-icons">chevron_left</span>
          </button>

          <div class="page-numbers">
            <span class="current-page"
              >Página {{ currentPage }} de {{ totalPages }}</span
            >
          </div>

          <button
            class="pagination-btn"
            [disabled]="currentPage === totalPages"
            (click)="nextPage()"
          >
            <span class="material-icons">chevron_right</span>
          </button>
        </div>

        <div class="activity-summary">
          <span class="summary-text">
            Mostrando {{ getDisplayedActivitiesCount() }} de
            {{ activities.length }} actividades
          </span>
        </div>
      </div>
    </div>

    <!-- Quick stats footer -->
    <div class="quick-stats">
      <div class="stats-grid">
        <div *ngFor="let stat of quickStats" class="quick-stat-card">
          <div class="stat-icon" [style.background]="stat.color + '20'">
            <span class="material-icons" [style.color]="stat.color">{{
              stat.icon
            }}</span>
          </div>
          <div class="stat-content">
            <span class="stat-value">{{ formatQuickStat(stat) }}</span>
            <span class="stat-label">{{ stat.label }}</span>
          </div>
          <div class="stat-trend" [class]="'trend-' + stat.trend">
            <span class="material-icons">
              {{
                stat.trend === 'up'
                  ? 'arrow_upward'
                  : stat.trend === 'down'
                    ? 'arrow_downward'
                    : 'remove'
              }}
            </span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      /* Dashboard base */
      :host {
        display: block;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
      }

      /* Header */
      .dashboard-header {
        background: var(--dropdown-bg);
        border-bottom: 1px solid var(--btn-primary-border);
        padding: 1.5rem 2rem;
        margin-bottom: 1.5rem;
      }

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1.5rem;
      }

      .header-left {
        flex: 1;
        min-width: 300px;
      }

      .dashboard-title {
        font-size: 1.875rem;
        font-weight: 700;
        color: var(--text);
        margin: 0 0 0.25rem 0;
      }

      .dashboard-subtitle {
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

      /* Filtros de fecha */
      .date-filter {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        min-width: 200px;
      }

      .date-input-group {
        display: flex;
        align-items: center;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.5rem 0.75rem;
      }

      .date-icon {
        color: var(--muted);
        margin-right: 0.5rem;
        font-size: 1.125rem;
      }

      .date-select {
        flex: 1;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.875rem;
        outline: none;
        cursor: pointer;
      }

      .date-select option {
        background: var(--dropdown-bg);
        color: var(--text);
      }

      .date-custom-range {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
      }

      .date-input {
        flex: 1;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.875rem;
        padding: 0.25rem;
        outline: none;
        min-width: 0;
      }

      .date-separator {
        color: var(--muted);
        font-weight: 600;
      }

      .date-apply-btn {
        background: var(--header-grad);
        color: white;
        border: none;
        border-radius: 0.375rem;
        padding: 0.25rem 0.5rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .date-apply-btn:hover {
        opacity: 0.9;
        transform: translateY(-1px);
      }

      /* Filtros rápidos */
      .quick-filters {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .quick-filter-btn {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.5rem 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.75rem;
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

      .quick-filter-btn .material-icons {
        font-size: 1rem;
      }

      /* Botón refresh */
      .refresh-btn {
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

      .refresh-btn:hover {
        background: var(--btn-bg-hover);
      }

      .refresh-btn.loading {
        opacity: 0.7;
        cursor: not-allowed;
      }

      .refresh-btn.loading .material-icons {
        animation: spin 1s linear infinite;
      }

      .refresh-text {
        display: none;
      }

      @media (min-width: 768px) {
        .refresh-text {
          display: inline;
        }
      }

      /* Métricas grid */
      .metrics-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.5rem;
        margin-bottom: 2rem;
        padding: 0 2rem;
      }

      .metric-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 1rem;
        padding: 1.5rem;
        transition: all 0.3s ease;
        position: relative;
        overflow: hidden;
      }

      .metric-card:hover {
        transform: translateY(-4px);
        box-shadow: 0 10px 30px rgba(2, 6, 23, 0.15);
      }

      .metric-card::before {
        content: '';
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        height: 4px;
        border-radius: 1rem 1rem 0 0;
      }

      .metric-primary::before {
        background: linear-gradient(90deg, #6366f1, #8b5cf6);
      }
      .metric-success::before {
        background: linear-gradient(90deg, #10b981, #34d399);
      }
      .metric-warning::before {
        background: linear-gradient(90deg, #f59e0b, #fbbf24);
      }
      .metric-danger::before {
        background: linear-gradient(90deg, #ef4444, #f97316);
      }
      .metric-info::before {
        background: linear-gradient(90deg, #3b82f6, #60a5fa);
      }
      .metric-indigo::before {
        background: linear-gradient(90deg, #4f46e5, #7c3aed);
      }
      .metric-purple::before {
        background: linear-gradient(90deg, #8b5cf6, #a78bfa);
      }

      .metric-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 1.5rem;
      }

      .metric-icon {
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

      .metric-primary .metric-icon {
        background: linear-gradient(135deg, #6366f1, #8b5cf6);
      }
      .metric-success .metric-icon {
        background: linear-gradient(135deg, #10b981, #34d399);
      }
      .metric-warning .metric-icon {
        background: linear-gradient(135deg, #f59e0b, #fbbf24);
      }
      .metric-danger .metric-icon {
        background: linear-gradient(135deg, #ef4444, #f97316);
      }
      .metric-info .metric-icon {
        background: linear-gradient(135deg, #3b82f6, #60a5fa);
      }
      .metric-indigo .metric-icon {
        background: linear-gradient(135deg, #4f46e5, #7c3aed);
      }
      .metric-purple .metric-icon {
        background: linear-gradient(135deg, #8b5cf6, #a78bfa);
      }

      .metric-info {
        flex: 1;
        margin: 0 1rem;
        min-width: 0;
      }

      .metric-title {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.25rem 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .metric-description {
        font-size: 0.75rem;
        color: var(--muted);
        margin: 0;
        line-height: 1.4;
      }

      .menu-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        transition: all 0.2s ease;
        flex-shrink: 0;
      }

      .menu-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      .metric-body {
        margin-bottom: 1.5rem;
      }

      .metric-value {
        display: flex;
        align-items: baseline;
        gap: 0.25rem;
        margin-bottom: 0.75rem;
      }

      .value-prefix,
      .value-suffix {
        font-size: 1rem;
        color: var(--muted);
        font-weight: 500;
      }

      .value-number {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text);
        line-height: 1;
      }

      .metric-change {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.875rem;
      }

      .change-positive {
        color: #10b981;
      }

      .change-negative {
        color: #ef4444;
      }

      .change-neutral {
        color: var(--muted);
      }

      .change-icon {
        font-size: 1rem;
      }

      .change-value {
        font-weight: 600;
      }

      .change-period {
        color: var(--muted);
        font-size: 0.75rem;
        margin-left: 0.25rem;
      }

      .metric-footer {
        height: 4px;
        background: var(--btn-bg);
        border-radius: 2px;
        overflow: hidden;
      }

      .metric-progress {
        height: 100%;
        transition: width 1s ease-in-out;
      }

      .progress-bar {
        height: 100%;
        background: var(--header-grad);
        border-radius: 2px;
      }

      .metric-loading {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .loading-spinner {
        width: 12px;
        height: 12px;
        border: 2px solid var(--btn-primary-border);
        border-top-color: var(--header-grad);
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      /* Sección de gráficos */
      .charts-section {
        display: grid;
        grid-template-columns: 1fr 350px;
        gap: 1.5rem;
        margin: 0 2rem 2rem;
      }

      @media (max-width: 1200px) {
        .charts-section {
          grid-template-columns: 1fr;
        }
      }

      .chart-main {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 1rem;
        overflow: hidden;
      }

      .chart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
        flex-wrap: wrap;
        gap: 1rem;
      }

      .chart-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .chart-legend {
        display: flex;
        gap: 1rem;
        flex-wrap: wrap;
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .legend-color {
        width: 12px;
        height: 12px;
        border-radius: 50%;
        flex-shrink: 0;
      }

      .legend-label {
        font-size: 0.875rem;
        color: var(--text);
        white-space: nowrap;
      }

      .chart-controls {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .chart-type-select {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        cursor: pointer;
        outline: none;
      }

      .chart-export-btn {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.5rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .chart-export-btn:hover {
        background: var(--btn-bg-hover);
      }

      .chart-container {
        padding: 1.5rem;
        height: 400px;
      }

      .chart-placeholder {
        width: 100%;
        height: 100%;
        position: relative;
        background: var(--btn-bg);
        border-radius: 0.75rem;
        overflow: hidden;
      }

      .chart-grid {
        position: absolute;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
      }

      .grid-line {
        flex: 1;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      .dark .grid-line,
      .theme-indigo .grid-line,
      .theme-rose .grid-line,
      .theme-teal .grid-line {
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      }

      .theme-emerald .grid-line,
      .theme-sapphire .grid-line,
      .theme-amber .grid-line {
        border-bottom: 1px solid rgba(0, 0, 0, 0.1);
      }

      .chart-data {
        position: absolute;
        top: 10%;
        left: 5%;
        right: 5%;
        bottom: 15%;
      }

      .chart-line-container {
        width: 100%;
        height: 100%;
        position: absolute;
      }

      .chart-line {
        width: 100%;
        height: 100%;
      }

      .chart-bars-container {
        display: flex;
        justify-content: space-around;
        align-items: flex-end;
        width: 100%;
        height: 100%;
        position: absolute;
      }

      .chart-bar {
        width: 20px;
        border-radius: 4px 4px 0 0;
        position: absolute;
        bottom: 0;
        transform: translateX(-50%);
        transition: height 0.3s ease;
      }

      .chart-labels {
        position: absolute;
        bottom: 0;
        left: 5%;
        right: 5%;
        display: flex;
        justify-content: space-between;
      }

      .chart-label {
        position: absolute;
        bottom: -25px;
        transform: translateX(-50%);
        font-size: 0.75rem;
        color: var(--muted);
        white-space: nowrap;
      }

      .chart-tooltip {
        position: absolute;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.75rem;
        font-size: 0.875rem;
        color: var(--text);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.15);
        pointer-events: none;
        opacity: 0;
        transition: opacity 0.2s ease;
        z-index: 100;
      }

      .chart-footer {
        padding: 1.5rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .chart-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 1rem;
      }

      .chart-stat {
        text-align: center;
      }

      .stat-label {
        display: block;
        font-size: 0.875rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
      }

      .stat-value {
        display: block;
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 0.25rem;
      }

      .stat-change {
        display: block;
        font-size: 0.75rem;
        font-weight: 500;
      }

      /* Side charts */
      .chart-side {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .chart-mini {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 1rem;
        padding: 1.5rem;
      }

      .mini-chart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .mini-title {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .mini-menu-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.25rem;
        border-radius: 0.375rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .mini-menu-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      .distribution-chart {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1.5rem;
      }

      .donut-chart {
        width: 200px;
        height: 200px;
        position: relative;
        border-radius: 50%;
        background: conic-gradient(
          var(--segment-color) 0% calc(var(--segment-percentage) * 1%),
          transparent calc(var(--segment-percentage) * 1%) 100%
        );
        animation: rotate 20s linear infinite paused;
      }

      .donut-chart:hover {
        animation-play-state: running;
      }

      .donut-chart::before {
        content: '';
        position: absolute;
        top: 20px;
        left: 20px;
        right: 20px;
        bottom: 20px;
        background: var(--dropdown-bg);
        border-radius: 50%;
      }

      .donut-segment {
        position: absolute;
        width: 100%;
        height: 100%;
        border-radius: 50%;
        clip-path: polygon(50% 50%, 50% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%);
        transform: rotate(calc(var(--segment-index) * (360deg / 7)));
      }

      .segment-tooltip {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.5rem;
        font-size: 0.75rem;
        color: var(--text);
        opacity: 0;
        transition: opacity 0.2s ease;
        pointer-events: none;
        white-space: nowrap;
      }

      .donut-segment:hover .segment-tooltip {
        opacity: 1;
      }

      .distribution-legend {
        width: 100%;
      }

      .distribution-legend .legend-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .distribution-legend .legend-item:last-child {
        border-bottom: none;
      }

      .legend-name {
        flex: 1;
        margin: 0 0.5rem;
        font-size: 0.875rem;
        color: var(--text);
      }

      .legend-percentage {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      /* Top performers */
      .top-performers {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 1rem;
        padding: 1.5rem;
      }

      .top-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .top-title {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .top-select {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.375rem 0.75rem;
        font-size: 0.875rem;
        cursor: pointer;
        outline: none;
      }

      .top-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .top-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .top-item:hover {
        background: var(--dropdown-hover);
        transform: translateX(4px);
      }

      .top-item.selected {
        border-color: #6366f1;
        background: rgba(99, 102, 241, 0.1);
      }

      .item-rank {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
        min-width: 40px;
      }

      .rank-number {
        font-size: 1.25rem;
        font-weight: 700;
        color: var(--text);
      }

      .rank-change {
        display: flex;
        align-items: center;
        gap: 0.125rem;
        font-size: 0.625rem;
        padding: 0.125rem 0.375rem;
        border-radius: 9999px;
      }

      .rank-change.change-positive {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      .rank-change.change-negative {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .rank-change .material-icons {
        font-size: 0.75rem;
      }

      .item-info {
        flex: 1;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        min-width: 0;
      }

      .item-avatar {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        overflow: hidden;
        flex-shrink: 0;
      }

      .item-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .item-icon {
        width: 36px;
        height: 36px;
        border-radius: 50%;
        background: var(--header-grad);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        flex-shrink: 0;
      }

      .item-details {
        flex: 1;
        min-width: 0;
      }

      .item-name {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
        margin: 0 0 0.125rem 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .item-metric {
        display: flex;
        align-items: center;
        gap: 0.25rem;
        font-size: 0.75rem;
      }

      .metric-label {
        color: var(--muted);
      }

      .metric-value {
        color: var(--text);
        font-weight: 500;
      }

      .item-actions {
        flex-shrink: 0;
      }

      .item-action-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.375rem;
        border-radius: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .item-action-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      /* Actividad reciente */
      .recent-activity {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 1rem;
        margin: 0 2rem 2rem;
        overflow: hidden;
      }

      .activity-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
        flex-wrap: wrap;
        gap: 1rem;
      }

      .activity-title {
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .activity-controls {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .search-activity {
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
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.875rem;
        outline: none;
        min-width: 200px;
      }

      .activity-filter-select {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.5rem 0.75rem;
        font-size: 0.875rem;
        cursor: pointer;
        outline: none;
      }

      .activity-table {
        padding: 1.5rem;
      }

      .activity-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .activity-item {
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        padding: 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        transition: all 0.2s ease;
      }

      .activity-item:hover {
        background: var(--dropdown-hover);
        transform: translateX(4px);
      }

      .activity-icon {
        width: 40px;
        height: 40px;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        font-size: 1.25rem;
        color: white;
      }

      .activity-success .activity-icon {
        background: #10b981;
      }
      .activity-error .activity-icon {
        background: #ef4444;
      }
      .activity-warning .activity-icon {
        background: #f59e0b;
      }
      .activity-info .activity-icon {
        background: #3b82f6;
      }
      .activity-update .activity-icon {
        background: #8b5cf6;
      }

      .activity-content {
        flex: 1;
        min-width: 0;
      }

      .activity-header-row {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 0.5rem;
        gap: 1rem;
      }

      .activity-item-title {
        font-size: 0.95rem;
        font-weight: 600;
        color: var(--text);
        margin: 0;
      }

      .activity-time {
        font-size: 0.75rem;
        color: var(--muted);
        white-space: nowrap;
      }

      .activity-description {
        font-size: 0.875rem;
        color: var(--text);
        opacity: 0.9;
        margin: 0 0 0.75rem 0;
        line-height: 1.4;
      }

      .activity-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 0.75rem;
      }

      .activity-user {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .user-avatar {
        width: 24px;
        height: 24px;
        border-radius: 50%;
        overflow: hidden;
        flex-shrink: 0;
      }

      .user-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .user-name {
        font-size: 0.75rem;
        color: var(--text);
      }

      .activity-metadata {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .metadata-badge {
        font-size: 0.625rem;
        padding: 0.125rem 0.5rem;
        background: var(--btn-primary-border);
        color: var(--text);
        border-radius: 9999px;
      }

      .activity-actions {
        flex-shrink: 0;
      }

      .activity-action-btn {
        background: transparent;
        border: none;
        color: var(--muted);
        padding: 0.375rem;
        border-radius: 0.375rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
      }

      .activity-action-btn:hover {
        background: var(--btn-bg-hover);
        color: var(--text);
      }

      .activity-empty {
        text-align: center;
        padding: 3rem 1rem;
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

      .empty-action {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .empty-action:hover {
        background: var(--btn-bg-hover);
      }

      .activity-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1.5rem;
        border-top: 1px solid var(--btn-primary-border);
        flex-wrap: wrap;
        gap: 1rem;
      }

      .pagination-controls {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .pagination-btn {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        padding: 0.5rem;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.2s ease;
        min-width: 36px;
      }

      .pagination-btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .pagination-btn:not(:disabled):hover {
        background: var(--btn-bg-hover);
      }

      .page-numbers {
        font-size: 0.875rem;
        color: var(--text);
      }

      .current-page {
        font-weight: 500;
      }

      .activity-summary {
        font-size: 0.875rem;
        color: var(--muted);
      }

      /* Quick stats */
      .quick-stats {
        margin: 0 2rem 2rem;
      }

      .stats-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 1rem;
      }

      .quick-stat-card {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 1rem;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        transition: all 0.2s ease;
      }

      .quick-stat-card:hover {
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
        font-size: 1.25rem;
        font-weight: 600;
        color: var(--text);
        margin-bottom: 0.125rem;
      }

      .stat-label {
        display: block;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .stat-trend {
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
      }

      .trend-up {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      .trend-down {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .trend-stable {
        background: rgba(100, 116, 139, 0.1);
        color: #64748b;
      }

      /* Animaciones */
      @keyframes spin {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }

      @keyframes rotate {
        from {
          transform: rotate(0deg);
        }
        to {
          transform: rotate(360deg);
        }
      }

      /* Responsive */
      @media (max-width: 768px) {
        .dashboard-header,
        .metrics-grid,
        .charts-section,
        .recent-activity,
        .quick-stats {
          padding: 1rem;
        }

        .metrics-grid {
          grid-template-columns: 1fr;
        }

        .stats-grid {
          grid-template-columns: repeat(2, 1fr);
        }

        .header-content {
          flex-direction: column;
          align-items: stretch;
        }

        .header-right {
          justify-content: stretch;
        }

        .activity-header {
          flex-direction: column;
          align-items: stretch;
        }

        .activity-controls {
          flex-direction: column;
        }

        .search-input {
          min-width: 0;
        }
      }

      @media (max-width: 480px) {
        .stats-grid {
          grid-template-columns: 1fr;
        }

        .chart-stats {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export class AnalyticsComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('performanceChartCanvas') chartCanvas!: ElementRef;
  @ViewChild('chartTooltip') chartTooltip!: ElementRef;

  // Datos de ejemplo para métricas
  metrics: MetricCard[] = [
    {
      id: 'users',
      title: 'Usuarios Activos',
      value: 1248,
      change: 12.5,
      changeType: 'positive',
      icon: 'people',
      color: 'primary',
      format: 'number',
      description: 'Usuarios activos en los últimos 30 días',
    },
    {
      id: 'revenue',
      title: 'Ingresos Totales',
      value: 45678,
      change: 8.3,
      changeType: 'positive',
      icon: 'attach_money',
      color: 'success',
      format: 'currency',
      prefix: '$',
      description: 'Ingresos acumulados este mes',
    },
    {
      id: 'conversion',
      title: 'Tasa de Conversión',
      value: 4.2,
      change: -2.1,
      changeType: 'negative',
      icon: 'trending_up',
      color: 'warning',
      format: 'percent',
      suffix: '%',
      description: 'Conversión promedio',
    },
    {
      id: 'engagement',
      title: 'Compromiso',
      value: 78,
      change: 5.7,
      changeType: 'positive',
      icon: 'engagement',
      color: 'info',
      format: 'percent',
      suffix: '%',
      description: 'Tasa de compromiso del usuario',
    },
  ];

  // Gráfico de rendimiento
  performanceChart: ChartData = {
    labels: [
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
    ],
    datasets: [
      {
        label: 'Usuarios',
        data: [65, 59, 80, 81, 56, 55, 40, 72, 85, 90, 95, 98],
        type: 'line',
        fill: true,
      },
      {
        label: 'Ingresos',
        data: [28, 48, 40, 19, 86, 27, 90, 55, 40, 65, 80, 85],
        type: 'line',
        fill: true,
      },
    ],
  };

  // Datos de distribución
  distributionData = [
    { name: 'Marketing', value: 35, percentage: 35, color: '#6366F1' },
    { name: 'Ventas', value: 25, percentage: 25, color: '#10B981' },
    { name: 'Desarrollo', value: 20, percentage: 20, color: '#F59E0B' },
    { name: 'Soporte', value: 15, percentage: 15, color: '#EF4444' },
    { name: 'Otros', value: 5, percentage: 5, color: '#8B5CF6' },
  ];

  // Top performers
  topItems: TopItem[] = [
    {
      id: '1',
      name: 'Juan Pérez',
      value: 45000,
      change: 12,
      avatar: '',
      icon: 'person',
      color: '#6366F1',
    },
    {
      id: '2',
      name: 'María López',
      value: 38000,
      change: 8,
      avatar: '',
      icon: 'person',
      color: '#10B981',
    },
    {
      id: '3',
      name: 'Proyecto Alpha',
      value: 120000,
      change: 15,
      icon: 'folder',
      color: '#F59E0B',
    },
    {
      id: '4',
      name: 'Equipo Beta',
      value: 75000,
      change: -3,
      icon: 'groups',
      color: '#EF4444',
    },
    {
      id: '5',
      name: 'Carlos Ruiz',
      value: 29000,
      change: 5,
      avatar: '',
      icon: 'person',
      color: '#8B5CF6',
    },
  ];

  // Actividades recientes
  activities: ActivityItem[] = [
    {
      id: '1',
      title: 'Nuevo usuario registrado',
      description: 'Se ha registrado un nuevo usuario en el sistema',
      timestamp: new Date(Date.now() - 3600000), // 1 hora atrás
      type: 'success',
      user: 'Juan Pérez',
      metadata: { action: 'registro', source: 'web' },
    },
    {
      id: '2',
      title: 'Error en procesamiento de pago',
      description: 'Se detectó un error al procesar el pago #12345',
      timestamp: new Date(Date.now() - 7200000), // 2 horas atrás
      type: 'error',
      user: 'María López',
      metadata: { transactionId: '12345', amount: 150 },
    },
    {
      id: '3',
      title: 'Actualización del sistema completada',
      description:
        'La actualización a la versión 2.5 se ha completado exitosamente',
      timestamp: new Date(Date.now() - 10800000), // 3 horas atrás
      type: 'update',
      metadata: { version: '2.5.0', duration: '45min' },
    },
    {
      id: '4',
      title: 'Alerta de rendimiento',
      description: 'El servidor muestra un uso elevado de CPU',
      timestamp: new Date(Date.now() - 14400000), // 4 horas atrás
      type: 'warning',
      metadata: { metric: 'CPU', value: '95%' },
    },
  ];

  // Quick stats
  quickStats: QuickStat[] = [
    {
      id: '1',
      label: 'Sesiones',
      value: 2450,
      icon: 'visibility',
      trend: 'up',
      color: '#6366F1',
      format: 'number',
    },
    {
      id: '2',
      label: 'Tiempo promedio',
      value: '4:32',
      icon: 'schedule',
      trend: 'stable',
      color: '#10B981',
      format: 'duration',
    },
    {
      id: '3',
      label: 'Rebote',
      value: 32,
      icon: 'exit_to_app',
      trend: 'down',
      color: '#EF4444',
      format: 'percent',
    },
    {
      id: '4',
      label: 'Nuevos leads',
      value: 156,
      icon: 'person_add',
      trend: 'up',
      color: '#8B5CF6',
      format: 'number',
    },
  ];

  // Filtros rápidos
  quickFilters = [
    { id: 'today', label: 'Hoy', icon: 'today', active: true },
    { id: 'week', label: 'Semana', icon: 'date_range', active: false },
    { id: 'month', label: 'Mes', icon: 'calendar_month', active: false },
    { id: 'quarter', label: 'Trimestre', icon: 'query_stats', active: false },
  ];

  // Estado del componente
  selectedDateRange = 'last7';
  customStartDate = '';
  customEndDate = '';
  selectedChartType = 'line';
  selectedTopItem?: string;
  topItemsCategory = 'users';
  activitySearch = '';
  activityFilter = 'all';
  filteredActivities: ActivityItem[] = [];
  currentPage = 1;
  pageSize = 10;
  totalPages = 1;
  refreshing = false;
  gridLines = Array(6).fill(0);

  // Chart stats
  chartStats = [
    { label: 'Promedio', value: '82.5%', change: 3.2, changeType: 'positive' },
    { label: 'Máximo', value: '98%', change: 1.5, changeType: 'positive' },
    { label: 'Mínimo', value: '40%', change: -2.1, changeType: 'negative' },
    { label: 'Desviación', value: '12.3%', change: 0.5, changeType: 'neutral' },
  ];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  Math = Math;

  ngOnInit() {
    this.filteredActivities = [...this.activities];
    this.totalPages = Math.ceil(this.activities.length / this.pageSize);

    // Configurar debounce para búsqueda
    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy$))
      .subscribe((query) => {
        this.filterActivities();
      });
  }

  ngAfterViewInit() {
    this.setupChartInteractions();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Métodos de utilidad
  formatMetricValue(metric: MetricCard): string {
    switch (metric.format) {
      case 'currency':
        return new Intl.NumberFormat('es-ES', {
          style: 'currency',
          currency: 'USD',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0,
        }).format(Number(metric.value));
      case 'percent':
        return `${metric.value}%`;
      case 'duration':
        return metric.value.toString();
      default:
        return new Intl.NumberFormat('es-ES').format(Number(metric.value));
    }
  }

  formatQuickStat(stat: QuickStat): string {
    switch (stat.format) {
      case 'percent':
        return `${stat.value}%`;
      case 'currency':
        return `$${new Intl.NumberFormat('es-ES').format(Number(stat.value))}`;
      default:
        return stat.value.toString();
    }
  }

  getChangeIcon(changeType: 'positive' | 'negative' | 'neutral'): string {
    return changeType === 'positive'
      ? 'trending_up'
      : changeType === 'negative'
        ? 'trending_down'
        : 'remove';
  }

  getProgressValue(metric: MetricCard): number {
    const value = Number(metric.value);
    const max = metric.format === 'percent' ? 100 : value * 1.5;
    return Math.min((value / max) * 100, 100);
  }

  // Métodos del gráfico
  get maxChartValue(): number {
    return Math.max(...this.performanceChart.datasets.flatMap((d) => d.data));
  }

  getDatasetColor(dataset: any): string {
    const colors = ['#6366F1', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'];
    const index = this.performanceChart.datasets.indexOf(dataset);
    return colors[index] || '#6366F1';
  }

  getLinePoints(data: number[]): string {
    const points: string[] = [];
    const width = 100;
    const height = 80;

    data.forEach((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = 100 - (value / this.maxChartValue) * height;
      points.push(`${x},${y}`);
    });

    return points.join(' ');
  }

  setupChartInteractions() {
    const chartElement = this.chartCanvas?.nativeElement;
    const tooltip = this.chartTooltip?.nativeElement;

    if (!chartElement || !tooltip) return;

    chartElement.addEventListener('mousemove', (event: MouseEvent) => {
      const rect = chartElement.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const width = rect.width;
      const index = Math.round(
        (x / width) * (this.performanceChart.labels.length - 1),
      );

      if (index >= 0 && index < this.performanceChart.labels.length) {
        const label = this.performanceChart.labels[index];
        let html = `<div class="tooltip-header">${label}</div>`;

        this.performanceChart.datasets.forEach((dataset) => {
          const value = dataset.data[index];
          html += `
            <div class="tooltip-row">
              <span class="tooltip-color" style="background:${this.getDatasetColor(dataset)}"></span>
              <span class="tooltip-label">${dataset.label}:</span>
              <span class="tooltip-value">${value}</span>
            </div>
          `;
        });

        tooltip.innerHTML = html;
        tooltip.style.left = `${x}px`;
        tooltip.style.top = '50%';
        tooltip.style.opacity = '1';
      }
    });

    chartElement.addEventListener('mouseleave', () => {
      tooltip.style.opacity = '0';
    });
  }

  // Métodos de filtrado
  onDateRangeChange(range: string) {
    console.log('Rango de fecha seleccionado:', range);
    // Aquí iría la lógica para actualizar los datos según el rango
  }

  applyCustomDate() {
    console.log(
      'Fecha personalizada aplicada:',
      this.customStartDate,
      this.customEndDate,
    );
    this.selectedDateRange = 'custom';
  }

  toggleQuickFilter(filter: any) {
    this.quickFilters.forEach((f) => (f.active = f.id === filter.id));
    console.log('Filtro aplicado:', filter.id);
  }

  refreshDashboard() {
    this.refreshing = true;

    // Simular refresco de datos
    setTimeout(() => {
      this.refreshing = false;
      console.log('Dashboard actualizado');
    }, 2000);
  }

  selectTopItem(id: string) {
    this.selectedTopItem = this.selectedTopItem === id ? undefined : id;
  }

  viewItemDetails(item: TopItem) {
    console.log('Ver detalles de:', item);
  }

  // Métodos de actividad
  onActivitySearchChange() {
    this.searchSubject.next(this.activitySearch);
  }

  filterActivities() {
    let filtered = [...this.activities];

    // Filtrar por texto de búsqueda
    if (this.activitySearch.trim()) {
      const searchLower = this.activitySearch.toLowerCase();
      filtered = filtered.filter(
        (activity) =>
          activity.title.toLowerCase().includes(searchLower) ||
          activity.description.toLowerCase().includes(searchLower) ||
          activity.user?.toLowerCase().includes(searchLower),
      );
    }

    // Filtrar por tipo
    if (this.activityFilter !== 'all') {
      filtered = filtered.filter(
        (activity) => activity.type === this.activityFilter,
      );
    }

    this.filteredActivities = filtered;
    this.totalPages = Math.ceil(filtered.length / this.pageSize);
    this.currentPage = 1;
  }

  getActivityIcon(type: string): string {
    const icons: Record<string, string> = {
      success: 'check_circle',
      error: 'error',
      warning: 'warning',
      info: 'info',
      update: 'system_update',
    };
    return icons[type] || 'info';
  }

  formatTimeAgo(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes} min`;
    if (hours < 24) return `${hours} h`;
    return `${days} d`;
  }

  getMetadataArray(metadata: any): string[] {
    return Object.entries(metadata).map(([key, value]) => `${key}: ${value}`);
  }

  viewActivityDetails(activity: ActivityItem) {
    console.log('Ver detalles de actividad:', activity);
  }

  resetActivityFilters() {
    this.activitySearch = '';
    this.activityFilter = 'all';
    this.filterActivities();
  }

  previousPage() {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage() {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  getDisplayedActivitiesCount(): number {
    const start = (this.currentPage - 1) * this.pageSize;
    const end = Math.min(start + this.pageSize, this.filteredActivities.length);
    return end - start;
  }

  exportChart() {
    console.log('Exportando gráfico...');
    // Implementar lógica de exportación
  }
}
