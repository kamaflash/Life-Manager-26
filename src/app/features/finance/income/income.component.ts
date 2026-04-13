import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

interface IncomeCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  budgeted: number;
  actual: number;
  remaining: number;
  percentage: number;
  subcategories: string[];
}

interface IncomeTransaction {
  id: string;
  date: Date;
  description: string;
  category: string;
  subcategory: string;
  amount: number;
  recurring: boolean;
  recurringType?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  source: string;
  tags: string[];
  notes?: string;
  account: string;
}

interface IncomeSource {
  id: string;
  name: string;
  type: 'salary' | 'freelance' | 'investment' | 'rental' | 'business' | 'other';
  monthlyAverage: number;
  ytdTotal: number;
  reliability: 'high' | 'medium' | 'low';
  growth: number;
}

// Definir tipos para las tabs
type IncomeTab = 'transactions' | 'analysis' | 'sources';

interface Tab {
  id: IncomeTab;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-income',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header -->
    <div class="income-header">
      <div class="header-main">
        <div class="header-left">
          <h1>Gestión de Ingresos</h1>
          <p>Controla y optimiza tus fuentes de ingresos</p>
        </div>
        <div class="header-right">
          <div class="period-selector">
            <select [(ngModel)]="selectedPeriod" (change)="changePeriod()">
              <option value="monthly">Mes Actual</option>
              <option value="quarterly">Trimestre</option>
              <option value="yearly">Año</option>
            </select>
            <div class="date-navigation">
              <button (click)="previousPeriod()">←</button>
              <span>{{ currentPeriodLabel }}</span>
              <button (click)="nextPeriod()">→</button>
            </div>
          </div>
          <button class="btn-primary" (click)="addIncome()">
            <span>+ Nuevo Ingreso</span>
          </button>
        </div>
      </div>

      <!-- Income Summary -->
      <div class="summary-cards">
        <div class="summary-card total-income">
          <div class="summary-icon">💰</div>
          <div class="summary-content">
            <div class="summary-label">Ingreso Total</div>
            <div class="summary-value">{{ totalIncome | number: '1.2-2' }}</div>
            <div class="summary-change" *ngIf="incomeGrowth !== 0">
              <span
                [class.positive]="incomeGrowth > 0"
                [class.negative]="incomeGrowth < 0"
              >
                {{ incomeGrowth > 0 ? '↑' : '↓' }} {{ Math.abs(incomeGrowth) }}%
              </span>
              vs período anterior
            </div>
          </div>
        </div>

        <div class="summary-card average-income">
          <div class="summary-icon">📈</div>
          <div class="summary-content">
            <div class="summary-label">Promedio Mensual</div>
            <div class="summary-value">
              {{ averageMonthlyIncome | number: '1.2-2' }}
            </div>
            <div class="summary-change">{{ incomeFrequency }} ingresos/mes</div>
          </div>
        </div>

        <div class="summary-card projected-income">
          <div class="summary-icon">🎯</div>
          <div class="summary-content">
            <div class="summary-label">Proyección Anual</div>
            <div class="summary-value">
              {{ projectedAnnualIncome | number: '1.2-2' }}
            </div>
            <div class="summary-change">
              {{ projectionConfidence }}% confianza
            </div>
          </div>
        </div>

        <div class="summary-card income-goal">
          <div class="summary-icon">🏆</div>
          <div class="summary-content">
            <div class="summary-label">Meta de Ingreso</div>
            <div class="summary-value">
              {{ incomeTarget | number: '1.2-2' }}
            </div>
            <div class="summary-change">
              {{ incomeGoalProgress }}% completado
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="income-container">
      <!-- Sidebar -->
      <div class="income-sidebar">
        <!-- Income Overview -->
        <div class="sidebar-section">
          <h3>Resumen de Ingresos</h3>
          <div class="income-overview">
            <div class="overview-item">
              <div class="overview-label">Presupuestado</div>
              <div class="overview-value">
                {{ totalBudgetedIncome | number: '1.2-2' }}
              </div>
            </div>
            <div class="overview-item">
              <div class="overview-label">Recibido</div>
              <div class="overview-value">
                {{ totalActualIncome | number: '1.2-2' }}
              </div>
            </div>
            <div class="overview-item">
              <div class="overview-label">Pendiente</div>
              <div class="overview-value">
                {{ totalPendingIncome | number: '1.2-2' }}
              </div>
            </div>
            <div class="overview-progress">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  [style.width.%]="incomeProgressPercentage"
                ></div>
              </div>
              <div class="progress-labels">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Income Sources -->
        <div class="sidebar-section">
          <h3>Fuentes de Ingreso</h3>
          <div class="income-sources">
            <div *ngFor="let source of incomeSources" class="source-card">
              <div class="source-header">
                <span class="source-icon">{{
                  getSourceIcon(source.type)
                }}</span>
                <div class="source-info">
                  <strong>{{ source.name }}</strong>
                  <small>{{ getSourceTypeLabel(source.type) }}</small>
                </div>
              </div>
              <div class="source-stats">
                <div class="stat">
                  <span class="stat-label">Promedio:</span>
                  <span class="stat-value">{{
                    source.monthlyAverage | number: '1.2-2'
                  }}</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Acumulado:</span>
                  <span class="stat-value">{{
                    source.ytdTotal | number: '1.2-2'
                  }}</span>
                </div>
                <div class="stat">
                  <span class="stat-label">Crecimiento:</span>
                  <span
                    class="stat-value"
                    [class.positive]="source.growth > 0"
                    [class.negative]="source.growth < 0"
                  >
                    {{ source.growth > 0 ? '+' : '' }}{{ source.growth }}%
                  </span>
                </div>
              </div>
              <div class="source-reliability">
                <span class="reliability-badge" [class]="source.reliability">
                  {{ getReliabilityLabel(source.reliability) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Quick Actions -->
        <div class="sidebar-section">
          <h3>Acciones Rápidas</h3>
          <div class="quick-actions">
            <button class="action-btn" (click)="recordExpectedIncome()">
              <span>📋</span>
              Registrar Ingreso Esperado
            </button>
            <button class="action-btn" (click)="setIncomeGoal()">
              <span>🎯</span>
              Establecer Meta
            </button>
            <button class="action-btn" (click)="analyzeIncomeTrends()">
              <span>📊</span>
              Analizar Tendencias
            </button>
            <button class="action-btn" (click)="exportIncomeReport()">
              <span>📤</span>
              Exportar Reporte
            </button>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="income-main">
        <!-- Tabs -->
        <div class="tabs-header">
          <div class="tabs">
            <button
              *ngFor="let tab of tabs"
              [class.active]="activeTab === tab.id"
              (click)="setActiveTab(tab.id)"
            >
              {{ tab.icon }} {{ tab.label }}
            </button>
          </div>
          <div class="view-controls">
            <button
              [class.active]="viewMode === 'list'"
              (click)="viewMode = 'list'"
            >
              ☰
            </button>
            <button
              [class.active]="viewMode === 'chart'"
              (click)="viewMode = 'chart'"
            >
              📊
            </button>
          </div>
        </div>

        <!-- Transactions Tab -->
        <div
          *ngIf="activeTab === 'transactions'"
          class="tab-content transactions-tab"
        >
          <!-- Transactions List -->
          <div class="transactions-list">
            <div class="list-header">
              <h3>Ingresos Registrados ({{ filteredTransactions.length }})</h3>
              <div class="list-actions">
                <div class="search-box">
                  <input
                    type="text"
                    [(ngModel)]="searchQuery"
                    (ngModelChange)="onSearchChange()"
                    placeholder="Buscar ingresos..."
                  />
                  <span class="search-icon">🔍</span>
                </div>
                <div class="filter-options">
                  <select
                    [(ngModel)]="activeCategoryFilter"
                    (change)="filterTransactions()"
                  >
                    <option value="all">Todas las categorías</option>
                    <option
                      *ngFor="let category of incomeCategories"
                      [value]="category.id"
                    >
                      {{ category.name }}
                    </option>
                  </select>
                  <select
                    [(ngModel)]="activeSourceFilter"
                    (change)="filterTransactions()"
                  >
                    <option value="all">Todas las fuentes</option>
                    <option
                      *ngFor="let source of incomeSources"
                      [value]="source.id"
                    >
                      {{ source.name }}
                    </option>
                  </select>
                </div>
                <button class="btn-small" (click)="exportIncomeTransactions()">
                  Exportar
                </button>
              </div>
            </div>

            <div class="transactions-table">
              <table>
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Descripción</th>
                    <th>Categoría</th>
                    <th>Fuente</th>
                    <th>Cuenta</th>
                    <th>Monto</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let transaction of filteredTransactions">
                    <td>{{ formatDate(transaction.date) }}</td>
                    <td>
                      <div class="transaction-cell">
                        <span class="transaction-icon-small">
                          {{ getCategoryIcon(transaction.category) }}
                        </span>
                        {{ transaction.description }}
                        <span
                          class="recurring-badge"
                          *ngIf="transaction.recurring"
                          >🔄</span
                        >
                      </div>
                    </td>
                    <td>
                      <span
                        class="category-badge"
                        [style.background]="
                          getCategoryColor(transaction.category)
                        "
                      >
                        {{ transaction.category }}
                      </span>
                    </td>
                    <td>{{ transaction.source }}</td>
                    <td>{{ transaction.account }}</td>
                    <td>
                      <span class="amount-cell positive">
                        +{{ transaction.amount | number: '1.2-2' }}
                      </span>
                    </td>
                    <td>
                      <span
                        class="status-badge"
                        [class]="getTransactionStatus(transaction)"
                      >
                        {{ getTransactionStatusLabel(transaction) }}
                      </span>
                    </td>
                    <td>
                      <div class="action-buttons">
                        <button
                          class="icon-btn-small"
                          (click)="editIncome(transaction)"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          class="icon-btn-small"
                          (click)="deleteIncome(transaction)"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                        <button
                          class="icon-btn-small"
                          (click)="duplicateIncome(transaction)"
                          title="Duplicar"
                        >
                          📋
                        </button>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div class="transactions-summary">
              <div class="summary-item">
                <span class="summary-label">Total Ingresos:</span>
                <span class="summary-value positive"
                  >+{{ filteredIncome | number: '1.2-2' }}</span
                >
              </div>
              <div class="summary-item">
                <span class="summary-label">Promedio por Transacción:</span>
                <span class="summary-value">{{
                  averageTransactionAmount | number: '1.2-2'
                }}</span>
              </div>
              <div class="summary-item">
                <span class="summary-label">Transacciones Recurrentes:</span>
                <span class="summary-value">{{
                  recurringTransactionsCount
                }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Analysis Tab -->
        <div *ngIf="activeTab === 'analysis'" class="tab-content analysis-tab">
          <div class="analysis-grid">
            <!-- Income by Category -->
            <div class="analysis-card">
              <div class="analysis-header">
                <h3>Ingresos por Categoría</h3>
                <button class="btn-small" (click)="refreshCategoryAnalysis()">
                  Actualizar
                </button>
              </div>
              <div class="analysis-content">
                <div class="category-analysis">
                  <div
                    *ngFor="let item of incomeByCategory"
                    class="analysis-item"
                  >
                    <div class="analysis-header">
                      <span class="analysis-category">{{ item.category }}</span>
                      <span class="analysis-percentage"
                        >{{ item.percentage }}%</span
                      >
                    </div>
                    <div class="progress-bar">
                      <div
                        class="progress-fill"
                        [style.width.%]="item.percentage"
                        [style.background]="getCategoryColor(item.category)"
                      ></div>
                    </div>
                    <div class="analysis-details">
                      <span>{{ item.amount | number: '1.2-2' }}</span>
                      <small>{{ item.count }} transacciones</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Income Trends -->
            <div class="analysis-card">
              <div class="analysis-header">
                <h3>Tendencias de Ingresos</h3>
                <select [(ngModel)]="trendPeriod" (change)="updateTrends()">
                  <option value="6m">Últimos 6 meses</option>
                  <option value="1y">Último año</option>
                  <option value="2y">Últimos 2 años</option>
                </select>
              </div>
              <div class="analysis-content">
                <div class="trend-chart">
                  <div class="chart-bars">
                    <div *ngFor="let month of incomeTrends" class="chart-bar">
                      <div class="bar-label">{{ month.label }}</div>
                      <div class="bar-container">
                        <div
                          class="bar-fill"
                          [style.height.%]="(month.value / maxTrendValue) * 100"
                          [title]="month.value | number: '1.2-2'"
                        ></div>
                      </div>
                      <div class="bar-value">
                        {{ month.value | number: '1.0-0' }}
                      </div>
                    </div>
                  </div>
                </div>
                <div class="trend-summary">
                  <div class="trend-item">
                    <span class="trend-label">Crecimiento Mensual:</span>
                    <span
                      class="trend-value"
                      [class.positive]="monthlyGrowth > 0"
                      [class.negative]="monthlyGrowth < 0"
                    >
                      {{ monthlyGrowth > 0 ? '+' : '' }}{{ monthlyGrowth }}%
                    </span>
                  </div>
                  <div class="trend-item">
                    <span class="trend-label">Variabilidad:</span>
                    <span class="trend-value">{{ incomeVolatility }}%</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Income Predictions -->
            <div class="analysis-card">
              <div class="analysis-header">
                <h3>Predicciones de Ingresos</h3>
                <button class="btn-small" (click)="generatePredictions()">
                  Predecir
                </button>
              </div>
              <div class="analysis-content">
                <div class="predictions">
                  <div class="prediction-item">
                    <div class="prediction-label">Próximo Mes</div>
                    <div class="prediction-value">
                      {{ nextMonthPrediction | number: '1.2-2' }}
                    </div>
                    <div class="prediction-confidence">
                      <span
                        class="confidence-indicator"
                        [style.width.%]="predictionConfidence"
                      ></span>
                      {{ predictionConfidence }}% confianza
                    </div>
                  </div>
                  <div class="prediction-item">
                    <div class="prediction-label">Próximo Trimestre</div>
                    <div class="prediction-value">
                      {{ nextQuarterPrediction | number: '1.2-2' }}
                    </div>
                    <div class="prediction-confidence">
                      <span
                        class="confidence-indicator"
                        [style.width.%]="quarterPredictionConfidence"
                      ></span>
                      {{ quarterPredictionConfidence }}% confianza
                    </div>
                  </div>
                  <div class="prediction-item">
                    <div class="prediction-label">Próximo Año</div>
                    <div class="prediction-value">
                      {{ nextYearPrediction | number: '1.2-2' }}
                    </div>
                    <div class="prediction-confidence">
                      <span
                        class="confidence-indicator"
                        [style.width.%]="yearPredictionConfidence"
                      ></span>
                      {{ yearPredictionConfidence }}% confianza
                    </div>
                  </div>
                </div>
                <div class="prediction-notes">
                  <h4>Factores Considerados</h4>
                  <ul>
                    <li *ngFor="let factor of predictionFactors">
                      {{ factor }}
                    </li>
                  </ul>
                </div>
              </div>
            </div>

            <!-- Income Goals -->
            <div class="analysis-card">
              <div class="analysis-header">
                <h3>Metas de Ingresos</h3>
                <button class="btn-small" (click)="addIncomeGoal()">
                  + Nueva Meta
                </button>
              </div>
              <div class="analysis-content">
                <div class="income-goals">
                  <div *ngFor="let goal of incomeGoals" class="goal-card">
                    <div class="goal-header">
                      <h4>{{ goal.name }}</h4>
                      <span class="goal-priority" [class]="goal.priority">
                        {{ getPriorityLabel(goal.priority) }}
                      </span>
                    </div>
                    <div class="goal-progress">
                      <div class="progress-info">
                        <span>{{ goal.current | number: '1.2-2' }}</span>
                        <span>/ {{ goal.target | number: '1.2-2' }}</span>
                        <span class="percentage">{{ goal.progress }}%</span>
                      </div>
                      <div class="progress-bar">
                        <div
                          class="progress-fill"
                          [style.width.%]="goal.progress"
                        ></div>
                      </div>
                    </div>
                    <div class="goal-details">
                      <div class="goal-deadline">
                        {{ formatDate(goal.deadline) }}
                      </div>
                      <div class="goal-status">{{ getGoalStatus(goal) }}</div>
                    </div>
                    <div class="goal-actions">
                      <button
                        class="btn-small"
                        (click)="updateGoalProgress(goal)"
                      >
                        Actualizar
                      </button>
                      <button class="btn-small" (click)="viewGoalDetails(goal)">
                        Detalles
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Sources Tab -->
        <div *ngIf="activeTab === 'sources'" class="tab-content sources-tab">
          <div class="sources-grid">
            <!-- Source Management -->
            <div class="sources-card">
              <div class="sources-header">
                <h3>Gestión de Fuentes</h3>
                <button class="btn-small" (click)="addIncomeSource()">
                  + Nueva Fuente
                </button>
              </div>
              <div class="sources-content">
                <div class="source-management">
                  <div
                    *ngFor="let source of incomeSources"
                    class="source-management-card"
                  >
                    <div class="source-management-header">
                      <div class="source-info">
                        <span class="source-icon-large">{{
                          getSourceIcon(source.type)
                        }}</span>
                        <div>
                          <strong>{{ source.name }}</strong>
                          <small>{{ getSourceTypeLabel(source.type) }}</small>
                        </div>
                      </div>
                      <div class="source-actions">
                        <button
                          class="icon-btn-small"
                          (click)="editSource(source)"
                        >
                          ✏️
                        </button>
                        <button
                          class="icon-btn-small"
                          (click)="deleteSource(source)"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>

                    <div class="source-stats-detailed">
                      <div class="stat-row">
                        <div class="stat-item">
                          <div class="stat-label">Ingreso Mensual</div>
                          <div class="stat-value">
                            {{ source.monthlyAverage | number: '1.2-2' }}
                          </div>
                        </div>
                        <div class="stat-item">
                          <div class="stat-label">Acumulado YTD</div>
                          <div class="stat-value">
                            {{ source.ytdTotal | number: '1.2-2' }}
                          </div>
                        </div>
                      </div>
                      <div class="stat-row">
                        <div class="stat-item">
                          <div class="stat-label">Crecimiento</div>
                          <div
                            class="stat-value"
                            [class.positive]="source.growth > 0"
                            [class.negative]="source.growth < 0"
                          >
                            {{ source.growth > 0 ? '+' : ''
                            }}{{ source.growth }}%
                          </div>
                        </div>
                        <div class="stat-item">
                          <div class="stat-label">Confiabilidad</div>
                          <div class="stat-value">
                            <span
                              class="reliability-badge"
                              [class]="source.reliability"
                            >
                              {{ getReliabilityLabel(source.reliability) }}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div class="source-timeline">
                      <div class="timeline-header">
                        <span>Últimos 3 meses</span>
                      </div>
                      <div class="timeline-months">
                        <div
                          *ngFor="let month of getSourceTimeline(source)"
                          class="timeline-month"
                        >
                          <div class="month-label">{{ month.label }}</div>
                          <div class="month-value">
                            {{ month.value | number: '1.2-2' }}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Source Analysis -->
            <div class="sources-card">
              <div class="sources-header">
                <h3>Análisis de Fuentes</h3>
                <button class="btn-small" (click)="generateSourceReport()">
                  Generar Reporte
                </button>
              </div>
              <div class="sources-content">
                <div class="source-analysis">
                  <div class="analysis-metrics">
                    <div class="metric-card">
                      <div class="metric-label">Fuentes Activas</div>
                      <div class="metric-value">{{ activeSourcesCount }}</div>
                      <div class="metric-change">
                        {{ sourcesGrowth }}% vs período anterior
                      </div>
                    </div>
                    <div class="metric-card">
                      <div class="metric-label">Diversificación</div>
                      <div class="metric-value">
                        {{ incomeDiversification }}%
                      </div>
                      <div class="metric-change">Ideal: >70%</div>
                    </div>
                    <div class="metric-card">
                      <div class="metric-label">Fuente Principal</div>
                      <div class="metric-value">
                        {{ mainSourcePercentage }}%
                      </div>
                      <div class="metric-change">
                        {{ mainSourceName }}
                      </div>
                    </div>
                  </div>

                  <div class="source-recommendations">
                    <h4>Recomendaciones</h4>
                    <ul>
                      <li *ngFor="let rec of sourceRecommendations">
                        <span class="rec-icon">💡</span>
                        {{ rec }}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Income Form Panel -->
    <div
      *ngIf="showIncomeForm"
      class="detail-panel-overlay"
      (click)="closeIncomeForm()"
    >
      <div class="detail-panel income-form" (click)="handleClick($event)">
        <button class="close-btn" (click)="closeIncomeForm()">×</button>

        <div class="income-form-content">
          <h2>{{ editingIncome ? 'Editar Ingreso' : 'Nuevo Ingreso' }}</h2>

          <form (ngSubmit)="saveIncome()">
            <div class="form-group">
              <label>Fecha</label>
              <input
                type="date"
                [(ngModel)]="incomeForm.date"
                name="date"
                required
              />
            </div>

            <div class="form-group">
              <label>Descripción</label>
              <input
                type="text"
                [(ngModel)]="incomeForm.description"
                name="description"
                required
                placeholder="Ej: Pago por proyecto, Salario mensual..."
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Monto</label>
                <input
                  type="number"
                  [(ngModel)]="incomeForm.amount"
                  name="amount"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                />
              </div>

              <div class="form-group">
                <label>Categoría</label>
                <select
                  [(ngModel)]="incomeForm.category"
                  name="category"
                  required
                >
                  <option value="">Seleccionar categoría</option>
                  <option
                    *ngFor="let category of incomeCategories"
                    [value]="category.name"
                  >
                    {{ category.icon }} {{ category.name }}
                  </option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Fuente</label>
                <select [(ngModel)]="incomeForm.source" name="source" required>
                  <option value="">Seleccionar fuente</option>
                  <option
                    *ngFor="let source of incomeSources"
                    [value]="source.name"
                  >
                    {{ getSourceIcon(source.type) }} {{ source.name }}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label>Cuenta Destino</label>
                <select
                  [(ngModel)]="incomeForm.account"
                  name="account"
                  required
                >
                  <option value="Efectivo">Efectivo</option>
                  <option value="Banco A">Banco A</option>
                  <option value="Banco B">Banco B</option>
                  <option value="Inversiones">Inversiones</option>
                </select>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Recurrente</label>
                <label class="toggle-label">
                  <input
                    type="checkbox"
                    [(ngModel)]="incomeForm.recurring"
                    name="recurring"
                  />
                  <span class="toggle-slider"></span>
                  Ingreso recurrente
                </label>
              </div>

              <div class="form-group" *ngIf="incomeForm.recurring">
                <label>Frecuencia</label>
                <select
                  [(ngModel)]="incomeForm.recurringType"
                  name="recurringType"
                >
                  <option value="monthly">Mensual</option>
                  <option value="weekly">Semanal</option>
                  <option value="yearly">Anual</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label>Subcategoría (Opcional)</label>
              <input
                type="text"
                [(ngModel)]="incomeForm.subcategory"
                name="subcategory"
                placeholder="Ej: Proyecto X, Cliente Y..."
              />
            </div>

            <div class="form-group">
              <label>Etiquetas</label>
              <div class="tags-input">
                <input
                  type="text"
                  [(ngModel)]="newTag"
                  (keyup.enter)="addTag()"
                  placeholder="Escribe y presiona Enter para agregar"
                />
                <div class="tags-list">
                  <span *ngFor="let tag of incomeForm.tags" class="tag">
                    {{ tag }}
                    <button
                      type="button"
                      class="tag-remove"
                      (click)="removeTag(tag)"
                    >
                      ×
                    </button>
                  </span>
                </div>
              </div>
            </div>

            <div class="form-group">
              <label>Notas Adicionales</label>
              <textarea
                [(ngModel)]="incomeForm.notes"
                name="notes"
                rows="3"
                placeholder="Información adicional sobre este ingreso..."
              ></textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn" (click)="closeIncomeForm()">
                Cancelar
              </button>
              <button type="submit" class="btn-primary">
                {{ editingIncome ? 'Actualizar' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Quick Stats -->
    <div class="quick-stats-panel">
      <div class="stats-card">
        <h4>Resumen Rápido</h4>
        <div class="stats-list">
          <div class="stat-item">
            <span class="stat-label">Ingreso Hoy:</span>
            <span class="stat-value positive">{{
              todaysIncome | number: '1.2-2'
            }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Ingreso Esta Semana:</span>
            <span class="stat-value positive">{{
              thisWeeksIncome | number: '1.2-2'
            }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Meta Mensual:</span>
            <span class="stat-value">{{ monthlyGoalProgress }}%</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">Próximo Ingreso:</span>
            <span class="stat-value">{{ nextIncomeDate | date: 'dd/MM' }}</span>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      /* Estilos (mismo que antes) - mantén todos los estilos que ya tenías */
      :host {
        display: block;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
      }

      /* Header */
      .income-header {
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
        margin-bottom: 1.5rem;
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

      .period-selector {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .period-selector select {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
      }

      .date-navigation {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.25rem;
      }

      .date-navigation button {
        padding: 0.25rem 0.5rem;
        background: transparent;
        border: none;
        color: var(--text);
        cursor: pointer;
        border-radius: 0.25rem;
      }

      .date-navigation button:hover {
        background: var(--btn-bg-hover);
      }

      .date-navigation span {
        padding: 0 0.5rem;
        font-size: 0.875rem;
        font-weight: 500;
      }

      /* Summary Cards */
      .summary-cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
        gap: 1rem;
      }

      .summary-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .summary-card.total-income {
        border-left: 4px solid #10b981;
      }
      .summary-card.average-income {
        border-left: 4px solid #3b82f6;
      }
      .summary-card.projected-income {
        border-left: 4px solid #8b5cf6;
      }
      .summary-card.income-goal {
        border-left: 4px solid #f59e0b;
      }

      .summary-icon {
        font-size: 2rem;
      }

      .summary-content {
        flex: 1;
      }

      .summary-label {
        font-size: 0.875rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
      }

      .summary-value {
        font-size: 1.5rem;
        font-weight: 700;
        margin-bottom: 0.25rem;
      }

      .summary-value.positive {
        color: #10b981;
      }
      .summary-value.negative {
        color: #ef4444;
      }

      .summary-change {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .summary-change span.positive {
        color: #10b981;
      }
      .summary-change span.negative {
        color: #ef4444;
      }

      /* Main Container */
      .income-container {
        display: grid;
        grid-template-columns: 320px 1fr;
        gap: 1.5rem;
        padding: 1.5rem;
        min-height: calc(100vh - 250px);
      }

      @media (max-width: 1024px) {
        .income-container {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .income-sidebar {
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

      /* Income Overview */
      .income-overview {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
      }

      .overview-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.75rem;
      }

      .overview-label {
        font-size: 0.875rem;
        color: var(--muted);
      }

      .overview-value {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
      }

      .overview-value.positive {
        color: #10b981;
      }
      .overview-value.negative {
        color: #ef4444;
      }

      .overview-progress {
        margin-top: 1rem;
      }

      /* Income Sources */
      .income-sources {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .source-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.75rem;
      }

      .source-header {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        margin-bottom: 0.75rem;
      }

      .source-icon {
        font-size: 1.5rem;
      }

      .source-info strong {
        display: block;
        font-size: 0.875rem;
      }

      .source-info small {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .source-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 0.5rem;
        margin-bottom: 0.75rem;
      }

      .stat {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }

      .stat-label {
        font-size: 0.625rem;
        color: var(--muted);
        margin-bottom: 0.125rem;
      }

      .stat-value {
        font-size: 0.75rem;
        font-weight: 600;
      }

      .source-reliability {
        text-align: center;
      }

      .reliability-badge {
        padding: 0.125rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.625rem;
        font-weight: 500;
      }

      .reliability-badge.high {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .reliability-badge.medium {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .reliability-badge.low {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      /* Quick Actions */
      .quick-actions {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .action-btn {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        text-align: left;
        transition: all 0.2s ease;
      }

      .action-btn:hover {
        background: var(--btn-bg-hover);
      }

      .action-btn span {
        font-size: 1.25rem;
      }

      /* Main Area */
      .income-main {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
      }

      /* Tabs */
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
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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

      /* Transactions Tab */
      .transactions-tab {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .list-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .list-header h3 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .list-actions {
        display: flex;
        align-items: center;
        gap: 1rem;
        flex-wrap: wrap;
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

      .filter-options {
        display: flex;
        gap: 0.5rem;
      }

      .filter-options select {
        padding: 0.5rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        min-width: 150px;
      }

      .transactions-table {
        overflow-x: auto;
      }

      .transactions-table table {
        width: 100%;
        border-collapse: collapse;
      }

      .transactions-table th {
        padding: 0.75rem 1rem;
        text-align: left;
        font-weight: 600;
        color: var(--text);
        border-bottom: 2px solid var(--btn-primary-border);
        font-size: 0.875rem;
        white-space: nowrap;
      }

      .transactions-table td {
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .transaction-cell {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .transaction-icon-small {
        font-size: 1rem;
      }

      .recurring-badge {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .category-badge {
        padding: 0.25rem 0.5rem;
        color: white;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .amount-cell {
        font-weight: 600;
      }

      .amount-cell.positive {
        color: #10b981;
      }

      .status-badge {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .status-badge.received {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .status-badge.pending {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .status-badge.expected {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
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

      .transactions-summary {
        display: flex;
        justify-content: space-between;
        padding: 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
      }

      .summary-item {
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .summary-label {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
      }

      .summary-value {
        font-size: 1rem;
        font-weight: 600;
      }

      .summary-value.positive {
        color: #10b981;
      }

      /* Analysis Tab */
      .analysis-tab {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .analysis-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 1.5rem;
      }

      .analysis-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .analysis-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .analysis-header h3 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      /* Category Analysis */
      .category-analysis {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .analysis-item {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.75rem;
      }

      .analysis-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .analysis-category {
        font-weight: 600;
        font-size: 0.875rem;
      }

      .analysis-percentage {
        font-weight: 600;
        color: var(--text);
      }

      .analysis-details {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--muted);
        margin-top: 0.5rem;
      }

      /* Trend Chart */
      .trend-chart {
        height: 200px;
        position: relative;
      }

      .chart-bars {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        height: 150px;
        padding: 1rem 0;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .chart-bar {
        display: flex;
        flex-direction: column;
        align-items: center;
        flex: 1;
        gap: 0.5rem;
      }

      .bar-label {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .bar-container {
        width: 30px;
        height: 100%;
        position: relative;
      }

      .bar-fill {
        position: absolute;
        bottom: 0;
        left: 0;
        right: 0;
        background: linear-gradient(to top, #10b981, #34d399);
        border-radius: 0.25rem 0.25rem 0 0;
        transition: height 0.3s ease;
      }

      .bar-value {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text);
      }

      .trend-summary {
        display: flex;
        justify-content: space-between;
        margin-top: 1rem;
        padding-top: 1rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .trend-item {
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .trend-label {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
      }

      .trend-value {
        font-size: 0.875rem;
        font-weight: 600;
      }

      /* Predictions */
      .predictions {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .prediction-item {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
      }

      .prediction-label {
        font-size: 0.875rem;
        color: var(--muted);
        margin-bottom: 0.5rem;
      }

      .prediction-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: #10b981;
        margin-bottom: 0.5rem;
      }

      .prediction-confidence {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .confidence-indicator {
        height: 4px;
        background: #10b981;
        border-radius: 2px;
        flex: 1;
      }

      .prediction-notes {
        margin-top: 1.5rem;
        padding-top: 1rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .prediction-notes h4 {
        margin: 0 0 0.5rem 0;
        font-size: 0.875rem;
        color: var(--text);
      }

      .prediction-notes ul {
        margin: 0;
        padding-left: 1rem;
      }

      .prediction-notes li {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
      }

      /* Income Goals */
      .income-goals {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .goal-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
      }

      .goal-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .goal-header h4 {
        margin: 0;
        font-size: 0.875rem;
        color: var(--text);
      }

      .goal-priority {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .goal-priority.high {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
      .goal-priority.medium {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .goal-priority.low {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }

      .goal-progress {
        margin-bottom: 1rem;
      }

      .progress-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
        font-size: 0.75rem;
      }

      .progress-info .percentage {
        font-weight: 600;
        color: var(--text);
      }

      .goal-details {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 1rem;
      }

      .goal-actions {
        display: flex;
        gap: 0.5rem;
      }

      /* Sources Tab */
      .sources-tab {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .sources-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 1.5rem;
      }

      .sources-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .sources-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .sources-header h3 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      /* Source Management */
      .source-management {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .source-management-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
      }

      .source-management-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .source-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .source-icon-large {
        font-size: 2rem;
      }

      .source-info strong {
        display: block;
        font-size: 0.875rem;
      }

      .source-info small {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .source-stats-detailed {
        margin-bottom: 1rem;
      }

      .stat-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 0.75rem;
      }

      .stat-item {
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.75rem;
        text-align: center;
      }

      .stat-label {
        font-size: 0.625rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
        text-transform: uppercase;
      }

      .stat-value {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .source-timeline {
        border-top: 1px solid var(--btn-primary-border);
        padding-top: 0.75rem;
      }

      .timeline-header {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.5rem;
      }

      .timeline-months {
        display: flex;
        justify-content: space-between;
      }

      .timeline-month {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.25rem;
      }

      .month-label {
        font-size: 0.625rem;
        color: var(--muted);
      }

      .month-value {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text);
      }

      /* Source Analysis */
      .source-analysis {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .analysis-metrics {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 1rem;
      }

      .metric-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
        text-align: center;
      }

      .metric-label {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.5rem;
      }

      .metric-value {
        font-size: 1.5rem;
        font-weight: 700;
        color: var(--text);
        margin-bottom: 0.25rem;
      }

      .metric-change {
        font-size: 0.625rem;
        color: var(--muted);
      }

      .source-recommendations ul {
        margin: 0;
        padding-left: 1rem;
      }

      .source-recommendations li {
        display: flex;
        align-items: flex-start;
        gap: 0.5rem;
        font-size: 0.875rem;
        color: var(--text);
        margin-bottom: 0.5rem;
      }

      .rec-icon {
        font-size: 1rem;
        color: #f59e0b;
        flex-shrink: 0;
      }

      /* Income Form */
      .income-form {
        max-width: 500px;
      }

      .income-form-content {
        padding: 2rem;
      }

      .income-form-content h2 {
        margin: 0 0 1.5rem 0;
        font-size: 1.5rem;
        color: var(--text);
      }

      .form-group {
        margin-bottom: 1rem;
      }

      .form-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-size: 0.875rem;
        color: var(--text);
        font-weight: 500;
      }

      .form-group input,
      .form-group select,
      .form-group textarea {
        width: 100%;
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        font-size: 0.875rem;
      }

      .form-group textarea {
        resize: vertical;
      }

      .form-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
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

      .toggle-slider::after {
        content: '';
        position: absolute;
        width: 16px;
        height: 16px;
        background: var(--text);
        border-radius: 50%;
        top: 1px;
        left: 2px;
        transition: all 0.3s ease;
      }

      .toggle-label input:checked + .toggle-slider {
        background: #10b981;
        border-color: #10b981;
      }

      .toggle-label input:checked + .toggle-slider::after {
        transform: translateX(16px);
        background: white;
      }

      .tags-input {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.5rem;
      }

      .tags-input input {
        width: 100%;
        padding: 0.25rem 0;
        background: transparent;
        border: none;
        color: var(--text);
        font-size: 0.875rem;
        margin-bottom: 0.5rem;
      }

      .tags-input input:focus {
        outline: none;
      }

      .tags-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .tag {
        display: inline-flex;
        align-items: center;
        gap: 0.25rem;
        padding: 0.125rem 0.5rem;
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .tag-remove {
        width: 16px;
        height: 16px;
        display: flex;
        align-items: center;
        justify-content: center;
        background: transparent;
        border: none;
        color: #10b981;
        cursor: pointer;
        font-size: 1rem;
        line-height: 1;
        padding: 0;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
        margin-top: 2rem;
      }

      /* Quick Stats Panel */
      .quick-stats-panel {
        position: fixed;
        bottom: 2rem;
        left: 2rem;
        width: 250px;
        z-index: 90;
      }

      .stats-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      .stats-card h4 {
        margin: 0 0 1rem 0;
        font-size: 0.875rem;
        color: var(--text);
        font-weight: 600;
      }

      .stats-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .stat-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .stat-label {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .stat-value {
        font-size: 0.875rem;
        font-weight: 600;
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
        background: linear-gradient(135deg, #10b981 0%, #059669 100%);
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

      /* Progress Bar */
      .progress-bar {
        height: 6px;
        background: var(--btn-bg);
        border-radius: 3px;
        overflow: hidden;
      }

      .progress-fill {
        height: 100%;
        background: linear-gradient(90deg, #10b981, #34d399);
        border-radius: 3px;
        transition: width 0.3s ease;
      }

      .progress-labels {
        display: flex;
        justify-content: space-between;
        font-size: 0.625rem;
        color: var(--muted);
        margin-top: 0.25rem;
      }

      /* Responsive */
      @media (max-width: 768px) {
        .income-container {
          padding: 1rem;
        }

        .header-main {
          flex-direction: column;
          align-items: stretch;
        }

        .header-right {
          flex-direction: column;
          align-items: stretch;
        }

        .period-selector {
          flex-direction: column;
          align-items: stretch;
        }

        .summary-cards {
          grid-template-columns: 1fr 1fr;
        }

        .analysis-grid,
        .sources-grid {
          grid-template-columns: 1fr;
        }

        .list-actions {
          flex-direction: column;
          align-items: stretch;
        }

        .search-box input {
          width: 100%;
        }

        .filter-options {
          flex-direction: column;
        }

        .form-row {
          grid-template-columns: 1fr;
        }

        .quick-stats-panel {
          position: static;
          width: 100%;
          margin-top: 1rem;
        }

        .analysis-metrics {
          grid-template-columns: 1fr;
        }

        .stat-row {
          grid-template-columns: 1fr;
        }
      }

      /* Utility Classes */
      .positive {
        color: #10b981;
      }
      .negative {
        color: #ef4444;
      }
      .warning {
        color: #f59e0b;
      }
    `,
  ],
})
export class IncomeComponent implements OnInit, OnDestroy {
  // Datos de ejemplo - Categorías de ingresos
  incomeCategories: IncomeCategory[] = [
    {
      id: '1',
      name: 'Salario',
      icon: '💰',
      color: '#10B981',
      budgeted: 3000,
      actual: 3000,
      remaining: 0,
      percentage: 100,
      subcategories: ['Nómina', 'Bonus', 'Comisiones'],
    },
    {
      id: '2',
      name: 'Freelance',
      icon: '💼',
      color: '#3B82F6',
      budgeted: 1500,
      actual: 1200,
      remaining: 300,
      percentage: 80,
      subcategories: ['Proyectos', 'Consultoría', 'Diseño'],
    },
    {
      id: '3',
      name: 'Inversiones',
      icon: '📈',
      color: '#8B5CF6',
      budgeted: 500,
      actual: 650,
      remaining: -150,
      percentage: 130,
      subcategories: ['Dividendos', 'Intereses', 'Ganancias'],
    },
    {
      id: '4',
      name: 'Alquiler',
      icon: '🏠',
      color: '#F59E0B',
      budgeted: 800,
      actual: 800,
      remaining: 0,
      percentage: 100,
      subcategories: ['Propiedad A', 'Propiedad B'],
    },
    {
      id: '5',
      name: 'Negocio',
      icon: '🏪',
      color: '#EF4444',
      budgeted: 2000,
      actual: 1800,
      remaining: 200,
      percentage: 90,
      subcategories: ['Ventas', 'Servicios', 'Productos'],
    },
    {
      id: '6',
      name: 'Otros',
      icon: '🎁',
      color: '#06B6D4',
      budgeted: 200,
      actual: 350,
      remaining: -150,
      percentage: 175,
      subcategories: ['Regalos', 'Reembolsos', 'Premios'],
    },
  ];

  // Datos de ejemplo - Transacciones de ingresos
  incomeTransactions: IncomeTransaction[] = [
    {
      id: '1',
      date: new Date('2024-02-15'),
      description: 'Salario Febrero',
      category: 'Salario',
      subcategory: 'Nómina',
      amount: 3000,
      recurring: true,
      recurringType: 'monthly',
      source: 'Empresa XYZ',
      tags: ['fijo', 'principal'],
      account: 'Banco A',
    },
    {
      id: '2',
      date: new Date('2024-02-10'),
      description: 'Pago proyecto Freelance',
      category: 'Freelance',
      subcategory: 'Proyectos',
      amount: 800,
      recurring: false,
      source: 'Cliente ABC',
      tags: ['variable', 'proyecto'],
      notes: 'Proyecto de desarrollo web',
      account: 'Banco B',
    },
    {
      id: '3',
      date: new Date('2024-02-05'),
      description: 'Dividendos inversiones',
      category: 'Inversiones',
      subcategory: 'Dividendos',
      amount: 450,
      recurring: true,
      recurringType: 'monthly',
      source: 'Broker XYZ',
      tags: ['inversión', 'pasivo'],
      account: 'Inversiones',
    },
    {
      id: '4',
      date: new Date('2024-02-01'),
      description: 'Alquiler propiedad',
      category: 'Alquiler',
      subcategory: 'Propiedad A',
      amount: 800,
      recurring: true,
      recurringType: 'monthly',
      source: 'Inquilino A',
      tags: ['renta', 'pasivo'],
      account: 'Banco A',
    },
    {
      id: '5',
      date: new Date('2024-01-28'),
      description: 'Venta productos negocio',
      category: 'Negocio',
      subcategory: 'Ventas',
      amount: 1200,
      recurring: false,
      source: 'Tienda Online',
      tags: ['negocio', 'ventas'],
      account: 'Banco C',
    },
    {
      id: '6',
      date: new Date('2024-01-20'),
      description: 'Bonus por desempeño',
      category: 'Salario',
      subcategory: 'Bonus',
      amount: 500,
      recurring: false,
      source: 'Empresa XYZ',
      tags: ['extra', 'incentivo'],
      account: 'Banco A',
    },
    {
      id: '7',
      date: new Date('2024-01-15'),
      description: 'Consultoría técnica',
      category: 'Freelance',
      subcategory: 'Consultoría',
      amount: 400,
      recurring: false,
      source: 'Empresa DEF',
      tags: ['consultoría', 'horas'],
      account: 'Banco B',
    },
  ];

  // Datos de ejemplo - Fuentes de ingreso
  incomeSources: IncomeSource[] = [
    {
      id: '1',
      name: 'Empresa XYZ',
      type: 'salary',
      monthlyAverage: 3000,
      ytdTotal: 6000,
      reliability: 'high',
      growth: 5,
    },
    {
      id: '2',
      name: 'Cliente ABC',
      type: 'freelance',
      monthlyAverage: 600,
      ytdTotal: 1200,
      reliability: 'medium',
      growth: 15,
    },
    {
      id: '3',
      name: 'Broker XYZ',
      type: 'investment',
      monthlyAverage: 450,
      ytdTotal: 900,
      reliability: 'medium',
      growth: 8,
    },
    {
      id: '4',
      name: 'Inquilino A',
      type: 'rental',
      monthlyAverage: 800,
      ytdTotal: 1600,
      reliability: 'high',
      growth: 3,
    },
    {
      id: '5',
      name: 'Tienda Online',
      type: 'business',
      monthlyAverage: 900,
      ytdTotal: 1800,
      reliability: 'low',
      growth: 25,
    },
  ];

  // Datos de ejemplo - Metas de ingresos
  incomeGoals = [
    {
      id: '1',
      name: 'Ingreso Pasivo Mensual',
      target: 2000,
      current: 1250,
      progress: 63,
      deadline: new Date('2024-12-31'),
      priority: 'high' as 'high' | 'medium' | 'low',
    },
    {
      id: '2',
      name: 'Diversificación Fuentes',
      target: 5,
      current: 3,
      progress: 60,
      deadline: new Date('2024-06-30'),
      priority: 'medium' as 'high' | 'medium' | 'low',
    },
    {
      id: '3',
      name: 'Aumento Ingreso Principal',
      target: 3500,
      current: 3000,
      progress: 86,
      deadline: new Date('2024-09-30'),
      priority: 'high' as 'high' | 'medium' | 'low',
    },
  ];

  // Estado del componente
  searchQuery = '';
  filteredTransactions: IncomeTransaction[] = [];
  selectedCategory: string | null = null;
  activeCategoryFilter = 'all';
  activeSourceFilter = 'all';
  selectedPeriod: 'monthly' | 'quarterly' | 'yearly' = 'monthly';
  currentPeriod = new Date();
  activeTab: IncomeTab = 'transactions';
  viewMode: 'list' | 'chart' = 'list';
  showIncomeForm = false;
  editingIncome: IncomeTransaction | null = null;
  newTag = '';

  // Formulario de ingreso
  incomeForm = {
    date: new Date().toISOString().split('T')[0],
    description: '',
    category: '',
    subcategory: '',
    amount: 0,
    recurring: false,
    recurringType: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    source: '',
    tags: [] as string[],
    notes: '',
    account: 'Efectivo',
  };

  // Tabs - Ahora con tipado específico
  tabs: Tab[] = [
    { id: 'transactions', label: 'Transacciones', icon: '💰' },
    { id: 'analysis', label: 'Análisis', icon: '📊' },
    { id: 'sources', label: 'Fuentes', icon: '🏢' },
  ];

  // Análisis por categoría
  incomeByCategory: {
    category: string;
    amount: number;
    percentage: number;
    count: number;
  }[] = [];

  // Tendencias de ingresos
  incomeTrends: { label: string; value: number }[] = [
    { label: 'Sep', value: 5800 },
    { label: 'Oct', value: 6200 },
    { label: 'Nov', value: 5900 },
    { label: 'Dic', value: 6500 },
    { label: 'Ene', value: 6800 },
    { label: 'Feb', value: 7050 },
  ];
  trendPeriod = '6m';
  maxTrendValue = 0;

  // Predicciones
  nextMonthPrediction = 7200;
  nextQuarterPrediction = 22500;
  nextYearPrediction = 84000;
  predictionConfidence = 85;
  quarterPredictionConfidence = 75;
  yearPredictionConfidence = 65;
  predictionFactors = [
    'Crecimiento histórico del 5% mensual',
    'Nuevas fuentes de ingreso en marzo',
    'Estacionalidad del negocio',
    'Condiciones económicas actuales',
  ];

  // Estadísticas
  totalIncome = 0;
  averageMonthlyIncome = 0;
  projectedAnnualIncome = 0;
  incomeTarget = 100000;
  incomeGoalProgress = 0;
  totalBudgetedIncome = 0;
  totalActualIncome = 0;
  totalPendingIncome = 0;
  incomeProgressPercentage = 0;

  incomeGrowth = 8;
  incomeFrequency = 12;
  projectionConfidence = 82;

  filteredIncome = 0;
  averageTransactionAmount = 0;
  recurringTransactionsCount = 0;

  monthlyGrowth = 5;
  incomeVolatility = 12;

  activeSourcesCount = 0;
  incomeDiversification = 65;
  mainSourcePercentage = 45;
  mainSourceName = 'Empresa XYZ';
  sourcesGrowth = 10;

  sourceRecommendations = [
    'Diversifica en al menos 2 fuentes más',
    'Incrementa ingresos pasivos al 30%',
    'Establece contratos a largo plazo',
    'Automatiza procesos de facturación',
  ];

  // Estadísticas rápidas
  todaysIncome = 0;
  thisWeeksIncome = 0;
  monthlyGoalProgress = 0;
  nextIncomeDate = new Date();

  private destroy = new Subject<void>();
  private searchSubject = new Subject<string>();

  Math = Math;

  ngOnInit() {
    this.calculateStatistics();
    this.filteredTransactions = [...this.incomeTransactions];
    this.maxTrendValue = Math.max(...this.incomeTrends.map((t) => t.value));
    this.updateCategoryAnalysis();

    this.activeSourcesCount = this.incomeSources.length;
    this.nextIncomeDate.setDate(this.nextIncomeDate.getDate() + 7);

    this.searchSubject
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntil(this.destroy))
      .subscribe(() => {
        this.filterTransactions();
      });
  }

  ngOnDestroy() {
    this.destroy.next();
    this.destroy.complete();
  }

  // Método para manejar eventos de clic
  handleClick(event: Event) {
    event.stopPropagation();
  }

  // Método para cambiar tabs - Ahora con tipado correcto
  setActiveTab(tabId: IncomeTab) {
    this.activeTab = tabId;
  }

  calculateStatistics() {
    // Totales por categoría
    this.totalBudgetedIncome = this.incomeCategories.reduce(
      (sum, c) => sum + c.budgeted,
      0,
    );
    this.totalActualIncome = this.incomeCategories.reduce(
      (sum, c) => sum + c.actual,
      0,
    );
    this.totalPendingIncome = this.incomeCategories.reduce(
      (sum, c) => sum + c.remaining,
      0,
    );
    this.incomeProgressPercentage =
      this.totalBudgetedIncome > 0
        ? Math.round((this.totalActualIncome / this.totalBudgetedIncome) * 100)
        : 0;

    // Ingreso total y promedios
    this.totalIncome = this.incomeTransactions.reduce(
      (sum, t) => sum + t.amount,
      0,
    );
    this.averageMonthlyIncome = this.totalIncome / 2; // Asumiendo datos de 2 meses
    this.projectedAnnualIncome = this.averageMonthlyIncome * 12;
    this.incomeGoalProgress = Math.round(
      (this.totalIncome / this.incomeTarget) * 100,
    );

    // Estadísticas de transacciones
    this.averageTransactionAmount =
      this.incomeTransactions.length > 0
        ? this.totalIncome / this.incomeTransactions.length
        : 0;
    this.recurringTransactionsCount = this.incomeTransactions.filter(
      (t) => t.recurring,
    ).length;

    // Estadísticas rápidas
    const today = new Date();
    const startOfWeek = new Date(
      today.setDate(today.getDate() - today.getDay()),
    );

    this.todaysIncome = this.incomeTransactions
      .filter((t) => t.date.toDateString() === new Date().toDateString())
      .reduce((sum, t) => sum + t.amount, 0);

    this.thisWeeksIncome = this.incomeTransactions
      .filter((t) => t.date >= startOfWeek)
      .reduce((sum, t) => sum + t.amount, 0);

    this.monthlyGoalProgress = Math.round(
      (this.totalActualIncome / this.totalBudgetedIncome) * 100,
    );
  }

  updateCategoryAnalysis() {
    const categoryMap = new Map<string, { amount: number; count: number }>();

    this.incomeTransactions.forEach((transaction) => {
      const current = categoryMap.get(transaction.category) || {
        amount: 0,
        count: 0,
      };
      current.amount += transaction.amount;
      current.count += 1;
      categoryMap.set(transaction.category, current);
    });

    const total = Array.from(categoryMap.values()).reduce(
      (sum, item) => sum + item.amount,
      0,
    );

    this.incomeByCategory = Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        percentage: total > 0 ? Math.round((data.amount / total) * 100) : 0,
        count: data.count,
      }))
      .sort((a, b) => b.amount - a.amount);
  }

  filterTransactions() {
    let filtered = [...this.incomeTransactions];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (transaction) =>
          transaction.description.toLowerCase().includes(query) ||
          transaction.category.toLowerCase().includes(query) ||
          transaction.source.toLowerCase().includes(query) ||
          transaction.tags.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    // Filtro por categoría
    if (this.activeCategoryFilter !== 'all') {
      const category = this.incomeCategories.find(
        (c) => c.id === this.activeCategoryFilter,
      );
      if (category) {
        filtered = filtered.filter(
          (transaction) => transaction.category === category.name,
        );
      }
    }

    // Filtro por fuente
    if (this.activeSourceFilter !== 'all') {
      const source = this.incomeSources.find(
        (s) => s.id === this.activeSourceFilter,
      );
      if (source) {
        filtered = filtered.filter(
          (transaction) => transaction.source === source.name,
        );
      }
    }

    this.filteredTransactions = filtered;
    this.calculateFilteredTotals();
  }

  calculateFilteredTotals() {
    this.filteredIncome = this.filteredTransactions.reduce(
      (sum, t) => sum + t.amount,
      0,
    );
  }

  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  // Métodos de utilidad
  getSourceIcon(type: string): string {
    const icons: Record<string, string> = {
      salary: '💰',
      freelance: '💼',
      investment: '📈',
      rental: '🏠',
      business: '🏪',
      other: '🎁',
    };
    return icons[type] || '💰';
  }

  getSourceTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      salary: 'Salario',
      freelance: 'Freelance',
      investment: 'Inversión',
      rental: 'Alquiler',
      business: 'Negocio',
      other: 'Otro',
    };
    return labels[type] || type;
  }

  getReliabilityLabel(reliability: string): string {
    const labels: Record<string, string> = {
      high: 'Alta',
      medium: 'Media',
      low: 'Baja',
    };
    return labels[reliability] || reliability;
  }

  getCategoryIcon(categoryName: string): string {
    const category = this.incomeCategories.find((c) => c.name === categoryName);
    return category?.icon || '💰';
  }

  getCategoryColor(categoryName: string): string {
    const category = this.incomeCategories.find((c) => c.name === categoryName);
    return category?.color || '#10B981';
  }

  getTransactionStatus(transaction: IncomeTransaction): string {
    const today = new Date();
    const transactionDate = new Date(transaction.date);

    if (transactionDate > today) return 'expected';
    if (transactionDate.toDateString() === today.toDateString())
      return 'received';
    return 'pending';
  }

  getTransactionStatusLabel(transaction: IncomeTransaction): string {
    const status = this.getTransactionStatus(transaction);
    const labels: Record<string, string> = {
      received: 'Recibido',
      pending: 'Pendiente',
      expected: 'Esperado',
    };
    return labels[status] || status;
  }

  getPriorityLabel(priority: string): string {
    const labels: Record<string, string> = {
      high: 'Alta',
      medium: 'Media',
      low: 'Baja',
    };
    return labels[priority] || priority;
  }

  getGoalStatus(goal: any): string {
    if (goal.progress >= 100) return 'Completada';
    if (goal.progress >= 75) return 'En progreso';
    if (goal.progress >= 50) return 'En curso';
    return 'Iniciando';
  }

  getSourceTimeline(source: IncomeSource): { label: string; value: number }[] {
    return [
      { label: 'Nov', value: source.monthlyAverage * 0.9 },
      { label: 'Dic', value: source.monthlyAverage * 1.1 },
      { label: 'Ene', value: source.monthlyAverage },
    ];
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  get currentPeriodLabel(): string {
    const month = this.currentPeriod.toLocaleDateString('es-ES', {
      month: 'long',
    });
    const year = this.currentPeriod.getFullYear();
    return `${month.charAt(0).toUpperCase() + month.slice(1)} ${year}`;
  }

  // Métodos de interacción
  addIncome() {
    this.editingIncome = null;
    this.incomeForm = {
      date: new Date().toISOString().split('T')[0],
      description: '',
      category: '',
      subcategory: '',
      amount: 0,
      recurring: false,
      recurringType: 'monthly',
      source: '',
      tags: [],
      notes: '',
      account: 'Efectivo',
    };
    this.showIncomeForm = true;
  }

  editIncome(transaction: IncomeTransaction) {
    this.editingIncome = transaction;
    this.incomeForm = {
      date: transaction.date.toISOString().split('T')[0],
      description: transaction.description,
      category: transaction.category,
      subcategory: transaction.subcategory,
      amount: transaction.amount,
      recurring: transaction.recurring,
      recurringType: transaction.recurringType || 'monthly',
      source: transaction.source,
      tags: [...transaction.tags],
      notes: transaction.notes || '',
      account: transaction.account,
    };
    this.showIncomeForm = true;
  }

  saveIncome() {
    if (this.editingIncome) {
      // Actualizar ingreso existente
      const index = this.incomeTransactions.findIndex(
        (t) => t.id === this.editingIncome!.id,
      );
      if (index !== -1) {
        this.incomeTransactions[index] = {
          ...this.incomeTransactions[index],
          ...this.incomeForm,
          date: new Date(this.incomeForm.date),
        };
      }
    } else {
      // Crear nuevo ingreso
      const newTransaction: IncomeTransaction = {
        id: Date.now().toString(),
        ...this.incomeForm,
        date: new Date(this.incomeForm.date),
        tags: this.incomeForm.tags,
      };
      this.incomeTransactions.unshift(newTransaction);
    }

    this.calculateStatistics();
    this.updateCategoryAnalysis();
    this.filterTransactions();
    this.closeIncomeForm();
  }

  deleteIncome(transaction: IncomeTransaction) {
    if (confirm(`¿Eliminar el ingreso "${transaction.description}"?`)) {
      this.incomeTransactions = this.incomeTransactions.filter(
        (t) => t.id !== transaction.id,
      );
      this.calculateStatistics();
      this.updateCategoryAnalysis();
      this.filterTransactions();
    }
  }

  duplicateIncome(transaction: IncomeTransaction) {
    const duplicate: IncomeTransaction = {
      ...transaction,
      id: Date.now().toString(),
      date: new Date(),
      description: `${transaction.description} (copia)`,
    };
    this.incomeTransactions.unshift(duplicate);
    this.filterTransactions();
  }

  closeIncomeForm() {
    this.showIncomeForm = false;
    this.editingIncome = null;
  }

  addTag() {
    if (
      this.newTag.trim() &&
      !this.incomeForm.tags.includes(this.newTag.trim())
    ) {
      this.incomeForm.tags.push(this.newTag.trim());
      this.newTag = '';
    }
  }

  removeTag(tag: string) {
    this.incomeForm.tags = this.incomeForm.tags.filter((t) => t !== tag);
  }

  // Métodos de período
  changePeriod() {
    console.log('Período cambiado:', this.selectedPeriod);
  }

  previousPeriod() {
    const newDate = new Date(this.currentPeriod);
    newDate.setMonth(newDate.getMonth() - 1);
    this.currentPeriod = newDate;
  }

  nextPeriod() {
    const newDate = new Date(this.currentPeriod);
    newDate.setMonth(newDate.getMonth() + 1);
    this.currentPeriod = newDate;
  }

  // Métodos de acciones rápidas
  recordExpectedIncome() {
    alert('Funcionalidad: Registrar ingreso esperado');
  }

  setIncomeGoal() {
    const newTarget = prompt(
      'Nueva meta de ingreso anual:',
      this.incomeTarget.toString(),
    );
    if (newTarget) {
      this.incomeTarget = parseFloat(newTarget);
      this.incomeGoalProgress = Math.round(
        (this.totalIncome / this.incomeTarget) * 100,
      );
    }
  }

  analyzeIncomeTrends() {
    alert('Analizando tendencias de ingresos...');
  }

  exportIncomeReport() {
    alert('Exportando reporte de ingresos...');
  }

  // Métodos de análisis
  refreshCategoryAnalysis() {
    this.updateCategoryAnalysis();
    alert('Análisis por categoría actualizado');
  }

  updateTrends() {
    alert(`Actualizando tendencias para período: ${this.trendPeriod}`);
  }

  generatePredictions() {
    alert('Generando predicciones de ingresos...');
  }

  addIncomeGoal() {
    alert('Funcionalidad: Agregar nueva meta de ingreso');
  }

  updateGoalProgress(goal: any) {
    const newProgress = prompt(
      `Progreso actual para "${goal.name}":`,
      goal.current.toString(),
    );
    if (newProgress) {
      goal.current = parseFloat(newProgress);
      goal.progress = Math.round((goal.current / goal.target) * 100);
    }
  }

  viewGoalDetails(goal: any) {
    alert(
      `Detalles de meta: ${goal.name}\nProgreso: ${goal.progress}%\nObjetivo: ${goal.target}`,
    );
  }

  // Métodos de fuentes
  addIncomeSource() {
    alert('Funcionalidad: Agregar nueva fuente de ingreso');
  }

  editSource(source: IncomeSource) {
    alert(`Editando fuente: ${source.name}`);
  }

  deleteSource(source: IncomeSource) {
    if (confirm(`¿Eliminar la fuente de ingreso "${source.name}"?`)) {
      this.incomeSources = this.incomeSources.filter((s) => s.id !== source.id);
      this.activeSourcesCount = this.incomeSources.length;
    }
  }

  generateSourceReport() {
    alert('Generando reporte de fuentes de ingreso...');
  }

  exportIncomeTransactions() {
    alert('Exportando transacciones de ingresos...');
  }
}
