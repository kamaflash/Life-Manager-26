import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

export interface Report {
  id: string;
  title: string;
  type: 'sales' | 'marketing' | 'finance' | 'operations' | 'custom';
  category: string;
  createdAt: Date;
  updatedAt: Date;
  favorite: boolean;
  tags: string[];
  dataSource: string;
  config: {
    chartType: 'line' | 'bar' | 'pie' | 'donut' | 'table';
    metrics: string[];
    timeRange: 'today' | 'week' | 'month' | 'quarter' | 'year' | 'custom';
  };
}

export interface ReportData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color: string;
  }[];
  summary: {
    total: number;
    change: number;
    trend: 'up' | 'down' | 'stable';
  };
}

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header -->
    <div class="reports-header">
      <div class="header-main">
        <div class="header-left">
          <h1>Reportes</h1>
          <p>Análisis y visualización de datos</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              placeholder="Buscar reportes..."
            />
            <span class="search-icon">🔍</span>
          </div>
          <button class="btn-primary" (click)="createNewReport()">
            <span>+ Nuevo Reporte</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="reports-container">
      <!-- Sidebar -->
      <div class="reports-sidebar">
        <div class="sidebar-section">
          <h3>Filtros</h3>
          <div class="filter-group">
            <label>Tipo de Reporte</label>
            <div class="filter-options">
              <button
                *ngFor="let type of reportTypes"
                [class.active]="activeType === type.id"
                (click)="filterByType(type.id)"
              >
                {{ type.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>Frecuencia</label>
            <div class="filter-options">
              <button
                *ngFor="let freq of frequencies"
                [class.active]="activeFrequency === freq.id"
                (click)="filterByFrequency(freq.id)"
              >
                {{ freq.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>Favoritos</label>
            <button
              class="favorite-filter"
              [class.active]="showFavoritesOnly"
              (click)="toggleFavorites()"
            >
              <span class="star">{{ showFavoritesOnly ? '★' : '☆' }}</span>
              Solo Favoritos
            </button>
          </div>
        </div>

        <div class="sidebar-section">
          <h3>Reportes Recientes</h3>
          <div class="recent-list">
            <div
              *ngFor="let report of recentReports"
              class="recent-item"
              [class.active]="selectedReport?.id === report.id"
              (click)="selectReport(report)"
            >
              <div class="recent-icon">{{ getReportIcon(report.type) }}</div>
              <div class="recent-info">
                <strong>{{ report.title }}</strong>
                <small>{{ formatDate(report.updatedAt) }}</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="reports-main">
        <!-- Report List -->
        <div *ngIf="!selectedReport" class="reports-list">
          <div class="list-header">
            <h2>Todos los Reportes ({{ filteredReports.length }})</h2>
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

          <!-- Grid View -->
          <div *ngIf="viewMode === 'grid'" class="reports-grid">
            <div
              *ngFor="let report of filteredReports"
              class="report-card"
              (click)="selectReport(report)"
            >
              <div class="card-header">
                <span class="report-type">{{ report.type }}</span>
                <button
                  class="favorite-btn"
                  (click)="toggleFavorite(report.id); $event.stopPropagation()"
                >
                  {{ report.favorite ? '★' : '☆' }}
                </button>
              </div>
              <div class="card-body">
                <h3>{{ report.title }}</h3>
                <p>{{ report.tags.join(', ') }}</p>
                <div class="card-meta">
                  <span>Actualizado: {{ formatDate(report.updatedAt) }}</span>
                  <span>{{ report.dataSource }}</span>
                </div>
              </div>
              <div class="card-footer">
                <button
                  class="btn-small"
                  (click)="previewReport(report); $event.stopPropagation()"
                >
                  Vista Previa
                </button>
                <button
                  class="btn-small"
                  (click)="
                    exportReport(report, 'pdf'); $event.stopPropagation()
                  "
                >
                  Exportar
                </button>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div *ngIf="viewMode === 'list'" class="reports-table">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Tipo</th>
                  <th>Última Actualización</th>
                  <th>Fuente</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let report of filteredReports">
                  <td>
                    <div class="report-title">
                      <span class="report-icon">{{
                        getReportIcon(report.type)
                      }}</span>
                      <strong>{{ report.title }}</strong>
                      <button
                        class="favorite-btn-small"
                        (click)="toggleFavorite(report.id)"
                      >
                        {{ report.favorite ? '★' : '☆' }}
                      </button>
                    </div>
                  </td>
                  <td>
                    <span class="badge">{{ report.type }}</span>
                  </td>
                  <td>{{ formatDate(report.updatedAt) }}</td>
                  <td>{{ report.dataSource }}</td>
                  <td>
                    <button class="btn-small" (click)="selectReport(report)">
                      Ver
                    </button>
                    <button
                      class="btn-small"
                      (click)="exportReport(report, 'csv')"
                    >
                      CSV
                    </button>
                    <button
                      class="btn-small"
                      (click)="exportReport(report, 'pdf')"
                    >
                      PDF
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <!-- Report Viewer -->
        <div *ngIf="selectedReport" class="report-viewer">
          <div class="viewer-header">
            <button class="back-btn" (click)="selectedReport = null">
              ← Volver
            </button>
            <div class="header-content">
              <h2>{{ selectedReport.title }}</h2>
              <div class="header-actions">
                <button class="btn" (click)="toggleFavorite(selectedReport.id)">
                  {{
                    selectedReport.favorite ? '★ Favorito' : '☆ Marcar Favorito'
                  }}
                </button>
                <button class="btn" (click)="refreshReport()">
                  ↻ Actualizar
                </button>
                <button
                  class="btn-primary"
                  (click)="exportReport(selectedReport, 'pdf')"
                >
                  Exportar PDF
                </button>
              </div>
            </div>
            <div class="report-meta">
              <span>Tipo: {{ selectedReport.type }}</span>
              <span
                >Actualizado: {{ formatDate(selectedReport.updatedAt) }}</span
              >
              <span>Fuente: {{ selectedReport.dataSource }}</span>
            </div>
          </div>

          <div class="viewer-controls">
            <div class="controls-left">
              <select [(ngModel)]="timeRange" (change)="updateTimeRange()">
                <option value="today">Hoy</option>
                <option value="week">Esta semana</option>
                <option value="month">Este mes</option>
                <option value="quarter">Este trimestre</option>
                <option value="year">Este año</option>
              </select>

              <div class="chart-type-selector">
                <button
                  *ngFor="let type of chartTypes"
                  [class.active]="selectedChartType === type.id"
                  (click)="selectedChartType = type.id"
                >
                  {{ type.label }}
                </button>
              </div>
            </div>
            <div class="controls-right">
              <button class="btn" (click)="shareReport()">Compartir</button>
              <button class="btn" (click)="scheduleReport()">Programar</button>
              <button class="btn-danger" (click)="deleteReport()">
                Eliminar
              </button>
            </div>
          </div>

          <div class="viewer-content">
            <!-- Summary Stats -->
            <div class="summary-stats">
              <div *ngFor="let stat of summaryStats" class="stat-card">
                <div class="stat-value">{{ stat.value }}</div>
                <div class="stat-label">{{ stat.label }}</div>
                <div class="stat-change" [class]="stat.trend">
                  {{ stat.change > 0 ? '+' : '' }}{{ stat.change }}%
                </div>
              </div>
            </div>

            <!-- Chart Area -->
            <div class="chart-container">
              <div class="chart-header">
                <h3>Visualización</h3>
                <div class="chart-legend">
                  <div
                    *ngFor="let dataset of chartData.datasets"
                    class="legend-item"
                  >
                    <span
                      class="legend-color"
                      [style.background]="dataset.color"
                    ></span>
                    {{ dataset.label }}
                  </div>
                </div>
              </div>

              <div class="chart-placeholder">
                <!-- Simplified chart visualization -->
                <div class="chart-bars" *ngIf="selectedChartType === 'bar'">
                  <div
                    *ngFor="
                      let data of chartData.datasets[0].data;
                      let i = index
                    "
                    class="bar"
                    [style.height.%]="(data / maxValue) * 100"
                    [style.background]="chartData.datasets[0].color"
                  >
                    <div class="bar-value">{{ data }}</div>
                  </div>
                </div>

                <div class="chart-labels">
                  <span *ngFor="let label of chartData.labels">{{
                    label
                  }}</span>
                </div>
              </div>
            </div>

            <!-- Data Table -->
            <div class="data-table">
              <h3>Datos Detallados</h3>
              <table>
                <thead>
                  <tr>
                    <th *ngFor="let label of chartData.labels">{{ label }}</th>
                    <th>Total</th>
                    <th>% Cambio</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let dataset of chartData.datasets">
                    <td *ngFor="let value of dataset.data">{{ value }}</td>
                    <td>{{ 2 }}</td>
                    <td [class]="getChangeClass(dataset.data)">
                      {{ calculateChange(dataset.data) }}%
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick Actions Panel -->
    <div class="quick-actions-panel">
      <button
        class="action-btn"
        (click)="createNewReport()"
        title="Nuevo Reporte"
      >
        <span>+</span>
      </button>
      <button class="action-btn" (click)="exportAll()" title="Exportar Todo">
        <span>↓</span>
      </button>
      <button class="action-btn" (click)="refreshAll()" title="Actualizar Todo">
        <span>↻</span>
      </button>
    </div>
  `,
  styles: [
    `
      /* Variables del theme */
      :host {
        display: block;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
      }

      /* Header */
      .reports-header {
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
        width: 200px;
      }

      .search-icon {
        position: absolute;
        left: 0.5rem;
        top: 50%;
        transform: translateY(-50%);
        color: var(--muted);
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
        padding: 0.25rem 0.75rem;
        font-size: 0.8rem;
      }

      .btn-danger {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
        border: 1px solid rgba(239, 68, 68, 0.2);
      }

      /* Main Container */
      .reports-container {
        display: grid;
        grid-template-columns: 280px 1fr;
        gap: 1.5rem;
        padding: 1.5rem;
        min-height: calc(100vh - 120px);
      }

      @media (max-width: 1024px) {
        .reports-container {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .reports-sidebar {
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
        border-radius: 0.5rem;
        color: var(--text);
        text-align: left;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .filter-options button:hover,
      .filter-options button.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .favorite-filter {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        width: 100%;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
      }

      .favorite-filter.active {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
        border-color: rgba(245, 158, 11, 0.2);
      }

      .star {
        color: #f59e0b;
      }

      .recent-list {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .recent-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .recent-item:hover {
        background: var(--btn-bg-hover);
      }

      .recent-item.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .recent-icon {
        width: 32px;
        height: 32px;
        background: var(--header-grad);
        color: white;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
      }

      .recent-info {
        flex: 1;
      }

      .recent-info strong {
        display: block;
        font-size: 0.875rem;
        margin-bottom: 0.25rem;
      }

      .recent-info small {
        font-size: 0.75rem;
        opacity: 0.7;
      }

      /* Main Area */
      .reports-main {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
      }

      .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .list-header h2 {
        margin: 0;
        font-size: 1.25rem;
        color: var(--text);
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

      /* Grid View */
      .reports-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1rem;
        padding: 1.5rem;
      }

      .report-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
        transition: all 0.3s ease;
        cursor: pointer;
      }

      .report-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        background: var(--header-grad);
        color: white;
      }

      .report-type {
        font-size: 0.75rem;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      .favorite-btn {
        background: transparent;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1.25rem;
      }

      .card-body {
        padding: 1rem;
      }

      .card-body h3 {
        margin: 0 0 0.5rem 0;
        font-size: 1rem;
        color: var(--text);
      }

      .card-body p {
        margin: 0 0 1rem 0;
        font-size: 0.875rem;
        color: var(--muted);
        line-height: 1.4;
      }

      .card-meta {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .card-footer {
        display: flex;
        gap: 0.5rem;
        padding: 1rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      /* Table View */
      .reports-table {
        padding: 1.5rem;
      }

      .reports-table table {
        width: 100%;
        border-collapse: collapse;
      }

      .reports-table th {
        padding: 0.75rem 1rem;
        text-align: left;
        font-weight: 600;
        color: var(--text);
        border-bottom: 2px solid var(--btn-primary-border);
        font-size: 0.875rem;
      }

      .reports-table td {
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .report-title {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .report-icon {
        width: 24px;
        height: 24px;
        background: var(--header-grad);
        color: white;
        border-radius: 0.375rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.875rem;
      }

      .badge {
        display: inline-block;
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      /* Report Viewer */
      .report-viewer {
        display: flex;
        flex-direction: column;
        height: 100%;
      }

      .viewer-header {
        padding: 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .back-btn {
        background: none;
        border: none;
        color: var(--muted);
        cursor: pointer;
        padding: 0.5rem 0;
        margin-bottom: 0.5rem;
      }

      .back-btn:hover {
        color: var(--text);
      }

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .header-content h2 {
        margin: 0;
        font-size: 1.5rem;
        color: var(--text);
      }

      .header-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .report-meta {
        display: flex;
        gap: 1rem;
        font-size: 0.875rem;
        color: var(--muted);
      }

      .viewer-controls {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem 1.5rem;
        border-bottom: 1px solid var(--btn-primary-border);
        flex-wrap: wrap;
        gap: 1rem;
      }

      .controls-left {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .viewer-controls select {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
      }

      .chart-type-selector {
        display: flex;
        gap: 0.25rem;
        background: var(--btn-bg);
        padding: 0.25rem;
        border-radius: 0.5rem;
      }

      .chart-type-selector button {
        padding: 0.5rem 1rem;
        background: transparent;
        border: none;
        color: var(--text);
        cursor: pointer;
        border-radius: 0.375rem;
        font-size: 0.875rem;
      }

      .chart-type-selector button.active {
        background: var(--header-grad);
        color: white;
      }

      .controls-right {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }

      .viewer-content {
        flex: 1;
        overflow-y: auto;
        padding: 1.5rem;
      }

      /* Summary Stats */
      .summary-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
        margin-bottom: 2rem;
      }

      .stat-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
        text-align: center;
      }

      .stat-value {
        font-size: 2rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.5rem;
      }

      .stat-label {
        font-size: 0.875rem;
        color: var(--muted);
        margin-bottom: 0.5rem;
      }

      .stat-change {
        font-size: 0.875rem;
        font-weight: 600;
      }

      .stat-change.up {
        color: #10b981;
      }

      .stat-change.down {
        color: #ef4444;
      }

      /* Chart */
      .chart-container {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
        margin-bottom: 2rem;
      }

      .chart-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .chart-header h3 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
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
        font-size: 0.875rem;
        color: var(--text);
      }

      .legend-color {
        width: 12px;
        height: 12px;
        border-radius: 2px;
      }

      .chart-placeholder {
        height: 300px;
        position: relative;
      }

      .chart-bars {
        display: flex;
        align-items: flex-end;
        gap: 1rem;
        height: 80%;
        padding: 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .bar {
        flex: 1;
        border-radius: 0.25rem 0.25rem 0 0;
        position: relative;
        transition: height 0.3s ease;
        min-height: 20px;
      }

      .bar-value {
        position: absolute;
        top: -25px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 0.75rem;
        color: var(--text);
        white-space: nowrap;
      }

      .chart-labels {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
      }

      .chart-labels span {
        font-size: 0.75rem;
        color: var(--muted);
        text-align: center;
        flex: 1;
      }

      /* Data Table */
      .data-table {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .data-table h3 {
        margin: 0 0 1rem 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .data-table table {
        width: 100%;
        border-collapse: collapse;
      }

      .data-table th {
        padding: 0.75rem 1rem;
        text-align: left;
        font-weight: 600;
        color: var(--text);
        border-bottom: 2px solid var(--btn-primary-border);
        font-size: 0.875rem;
      }

      .data-table td {
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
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
        .reports-container {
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

        .reports-grid {
          grid-template-columns: 1fr;
        }

        .summary-stats {
          grid-template-columns: 1fr;
        }

        .chart-legend {
          justify-content: flex-start;
        }

        .quick-actions-panel {
          bottom: 1rem;
          right: 1rem;
        }
      }
    `,
  ],
})
export class ReportsComponent implements OnInit, OnDestroy {
  // Datos de ejemplo
  reports: Report[] = [
    {
      id: '1',
      title: 'Reporte de Ventas Diarias',
      type: 'sales',
      category: 'daily',
      createdAt: new Date('2024-01-01'),
      updatedAt: new Date('2024-02-20'),
      favorite: true,
      tags: ['ventas', 'diario', 'dashboard'],
      dataSource: 'Sistema de Ventas',
      config: {
        chartType: 'bar',
        metrics: ['total_ventas', 'unidades_vendidas', 'ticket_promedio'],
        timeRange: 'month',
      },
    },
    {
      id: '2',
      title: 'Análisis de Marketing',
      type: 'marketing',
      category: 'weekly',
      createdAt: new Date('2024-01-15'),
      updatedAt: new Date('2024-02-19'),
      favorite: false,
      tags: ['marketing', 'campañas', 'roi'],
      dataSource: 'Google Analytics',
      config: {
        chartType: 'line',
        metrics: ['conversiones', 'cpc', 'ctr'],
        timeRange: 'week',
      },
    },
    {
      id: '3',
      title: 'Estado Financiero',
      type: 'finance',
      category: 'monthly',
      createdAt: new Date('2024-01-10'),
      updatedAt: new Date('2024-02-18'),
      favorite: true,
      tags: ['finanzas', 'ingresos', 'gastos'],
      dataSource: 'Contabilidad',
      config: {
        chartType: 'pie',
        metrics: ['ingresos', 'gastos', 'utilidad'],
        timeRange: 'quarter',
      },
    },
    {
      id: '4',
      title: 'Reporte de Operaciones',
      type: 'operations',
      category: 'daily',
      createdAt: new Date('2024-02-01'),
      updatedAt: new Date('2024-02-20'),
      favorite: false,
      tags: ['operaciones', 'eficiencia', 'producción'],
      dataSource: 'ERP',
      config: {
        chartType: 'donut',
        metrics: ['productividad', 'tiempos', 'calidad'],
        timeRange: 'month',
      },
    },
  ];

  // Estado del componente
  searchQuery = '';
  filteredReports: Report[] = [];
  selectedReport: Report | null = null;
  viewMode: 'grid' | 'list' = 'grid';

  // Filtros
  reportTypes = [
    { id: 'all', label: 'Todos' },
    { id: 'sales', label: 'Ventas' },
    { id: 'marketing', label: 'Marketing' },
    { id: 'finance', label: 'Finanzas' },
    { id: 'operations', label: 'Operaciones' },
  ];

  frequencies = [
    { id: 'all', label: 'Todas' },
    { id: 'daily', label: 'Diario' },
    { id: 'weekly', label: 'Semanal' },
    { id: 'monthly', label: 'Mensual' },
    { id: 'quarterly', label: 'Trimestral' },
  ];

  activeType = 'all';
  activeFrequency = 'all';
  showFavoritesOnly = false;

  // Datos para visualización
  chartTypes = [
    { id: 'bar', label: 'Barras' },
    { id: 'line', label: 'Líneas' },
    { id: 'pie', label: 'Pastel' },
    { id: 'donut', label: 'Donut' },
    { id: 'table', label: 'Tabla' },
  ];

  selectedChartType = 'bar';
  timeRange = 'month';

  // Datos de ejemplo para gráficos
  chartData: ReportData = {
    labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
    datasets: [
      {
        label: 'Ventas',
        data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
        color: '#6366F1',
      },
      {
        label: 'Meta',
        data: [15000, 15000, 15000, 15000, 15000, 15000, 15000],
        color: '#10B981',
      },
    ],
    summary: {
      total: 161000,
      change: 12.5,
      trend: 'up',
    },
  };

  summaryStats = [
    { label: 'Ventas Totales', value: '$161,000', change: 12.5, trend: 'up' },
    { label: 'Unidades Vendidas', value: '1,250', change: 8.3, trend: 'up' },
    { label: 'Ticket Promedio', value: '$128.80', change: 3.9, trend: 'up' },
    { label: 'Conversiones', value: '45%', change: -2.1, trend: 'down' },
  ];

  recentReports: Report[] = [];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.filteredReports = [...this.reports];
    this.recentReports = [...this.reports]
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime())
      .slice(0, 5);

    // Configurar búsqueda con debounce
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

  // Métodos de filtrado
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  applyFilters() {
    let filtered = [...this.reports];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (report) =>
          report.title.toLowerCase().includes(query) ||
          report.tags.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    // Filtro por tipo
    if (this.activeType !== 'all') {
      filtered = filtered.filter((report) => report.type === this.activeType);
    }

    // Filtro por frecuencia
    if (this.activeFrequency !== 'all') {
      filtered = filtered.filter(
        (report) => report.category === this.activeFrequency,
      );
    }

    // Filtro por favoritos
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((report) => report.favorite);
    }

    this.filteredReports = filtered;
  }

  filterByType(type: string) {
    this.activeType = type;
    this.applyFilters();
  }

  filterByFrequency(freq: string) {
    this.activeFrequency = freq;
    this.applyFilters();
  }

  toggleFavorites() {
    this.showFavoritesOnly = !this.showFavoritesOnly;
    this.applyFilters();
  }

  clearAllFilters() {
    this.searchQuery = '';
    this.activeType = 'all';
    this.activeFrequency = 'all';
    this.showFavoritesOnly = false;
    this.applyFilters();
  }

  // Métodos de reportes
  selectReport(report: Report) {
    this.selectedReport = report;
    // En una app real, aquí cargaríamos los datos del reporte
    this.updateChartData();
  }

  toggleFavorite(reportId: string) {
    const report = this.reports.find((r) => r.id === reportId);
    if (report) {
      report.favorite = !report.favorite;
      this.applyFilters();
    }
  }

  createNewReport() {
    alert(
      'Funcionalidad: Crear nuevo reporte\nEn una implementación real, se abriría un formulario.',
    );
  }

  previewReport(report: Report) {
    alert(`Vista previa: ${report.title}`);
  }

  exportReport(report: Report, format: string) {
    alert(`Exportando ${report.title} en formato ${format.toUpperCase()}`);
  }

  exportAll() {
    alert('Exportando todos los reportes');
  }

  refreshAll() {
    alert('Actualizando todos los reportes');
  }

  refreshReport() {
    if (this.selectedReport) {
      alert(`Actualizando reporte: ${this.selectedReport.title}`);
      this.selectedReport.updatedAt = new Date();
    }
  }

  shareReport() {
    if (this.selectedReport) {
      alert(`Compartiendo reporte: ${this.selectedReport.title}`);
    }
  }

  scheduleReport() {
    if (this.selectedReport) {
      alert(`Programando reporte: ${this.selectedReport.title}`);
    }
  }

  deleteReport() {
    if (this.selectedReport && confirm('¿Eliminar este reporte?')) {
      this.reports = this.reports.filter(
        (r) => r.id !== this.selectedReport!.id,
      );
      this.selectedReport = null;
      this.applyFilters();
    }
  }

  // Métodos de utilidad
  getReportIcon(type: string): string {
    const icons: Record<string, string> = {
      sales: '💰',
      marketing: '📈',
      finance: '📊',
      operations: '⚙️',
      custom: '📋',
    };
    return icons[type] || '📋';
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  updateTimeRange() {
    // En una app real, actualizaríamos los datos según el rango de tiempo
    console.log('Rango de tiempo actualizado:', this.timeRange);
  }

  updateChartData() {
    // En una app real, cargaríamos datos reales según el reporte seleccionado
    if (this.selectedReport) {
      // Simular datos diferentes según el tipo de reporte
      switch (this.selectedReport.type) {
        case 'sales':
          this.chartData = {
            labels: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
            datasets: [
              {
                label: 'Ventas',
                data: [12000, 19000, 15000, 25000, 22000, 30000, 28000],
                color: '#6366F1',
              },
            ],
            summary: { total: 161000, change: 12.5, trend: 'up' },
          };
          break;
        case 'marketing':
          this.chartData = {
            labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
            datasets: [
              {
                label: 'Conversiones',
                data: [450, 520, 480, 600, 580, 650],
                color: '#10B981',
              },
              {
                label: 'Costo',
                data: [1200, 1500, 1400, 1800, 1700, 2000],
                color: '#EF4444',
              },
            ],
            summary: { total: 3280, change: 8.3, trend: 'up' },
          };
          break;
        default:
          this.chartData = {
            labels: ['Q1', 'Q2', 'Q3', 'Q4'],
            datasets: [
              {
                label: 'Ingresos',
                data: [150000, 180000, 170000, 200000],
                color: '#8B5CF6',
              },
            ],
            summary: { total: 700000, change: 15.2, trend: 'up' },
          };
      }
    }
  }

  get maxValue(): number {
    return Math.max(...this.chartData.datasets.flatMap((d) => d.data));
  }

  getChangeClass(data: number[]): string {
    if (data.length < 2) return 'stable';
    const first = data[0];
    const last = data[data.length - 1];
    return last > first ? 'up' : last < first ? 'down' : 'stable';
  }

  calculateChange(data: number[]): number {
    if (data.length < 2) return 0;
    const first = data[0];
    const last = data[data.length - 1];
    return ((last - first) / first) * 100;
  }
}
