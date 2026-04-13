import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

interface BudgetCategory {
  id: string;
  name: string;
  type: 'income' | 'expense' | 'savings' | 'investment';
  icon: string;
  color: string;
  budgeted: number;
  actual: number;
  remaining: number;
  percentage: number;
  status: 'under' | 'over' | 'on-track';
  subcategories: string[];
}

interface Transaction {
  id: string;
  date: Date;
  description: string;
  category: string;
  subcategory: string;
  amount: number;
  type: 'income' | 'expense';
  recurring: boolean;
  recurringType?: 'daily' | 'weekly' | 'monthly' | 'yearly';
  tags: string[];
  notes?: string;
  account: string;
}

interface FinancialGoal {
  id: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline: Date;
  priority: 'low' | 'medium' | 'high' | 'critical';
  progress: number;
  category:
    | 'emergency'
    | 'vacation'
    | 'car'
    | 'house'
    | 'education'
    | 'retirement'
    | 'other';
}

interface Tab {
  id: 'dashboard' | 'transactions' | 'reports';
  label: string;
  icon: string;
}

interface PeriodFilter {
  id: 'all' | 'week' | 'month' | 'quarter' | 'year';
  label: string;
}

interface SpendingTrend {
  label: string;
  value: number;
}

interface CategoryAnalysis {
  category: string;
  amount: number;
  percentage: number;
  trend: string;
}

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header -->
    <div class="budget-header">
      <div class="header-main">
        <div class="header-left">
          <h1>Presupuesto Financiero</h1>
          <p>Gestiona tus finanzas y controla tus gastos</p>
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
          <button class="btn-primary" (click)="addTransaction()">
            <span>+ Nueva Transacción</span>
          </button>
        </div>
      </div>

      <!-- Financial Summary -->
      <div class="summary-cards">
        <div class="summary-card income">
          <div class="summary-icon">💰</div>
          <div class="summary-content">
            <div class="summary-label">Ingresos</div>
            <div class="summary-value">{{ totalIncome | number: '1.2-2' }}</div>
            <div class="summary-change" *ngIf="incomeChange !== 0">
              <span
                [class.positive]="incomeChange > 0"
                [class.negative]="incomeChange < 0"
              >
                {{ incomeChange > 0 ? '↑' : '↓' }} {{ Math.abs(incomeChange) }}%
              </span>
              vs período anterior
            </div>
          </div>
        </div>

        <div class="summary-card expense">
          <div class="summary-icon">💸</div>
          <div class="summary-content">
            <div class="summary-label">Gastos</div>
            <div class="summary-value">
              {{ totalExpenses | number: '1.2-2' }}
            </div>
            <div class="summary-change" *ngIf="expenseChange !== 0">
              <span
                [class.positive]="expenseChange < 0"
                [class.negative]="expenseChange > 0"
              >
                {{ expenseChange > 0 ? '↑' : '↓' }}
                {{ Math.abs(expenseChange) }}%
              </span>
              vs período anterior
            </div>
          </div>
        </div>

        <div class="summary-card balance">
          <div class="summary-icon">⚖️</div>
          <div class="summary-content">
            <div class="summary-label">Balance</div>
            <div
              class="summary-value"
              [class.positive]="balance >= 0"
              [class.negative]="balance < 0"
            >
              {{ balance | number: '1.2-2' }}
            </div>
            <div class="summary-change">{{ savingsRate }}% tasa de ahorro</div>
          </div>
        </div>

        <div class="summary-card savings">
          <div class="summary-icon">🏦</div>
          <div class="summary-content">
            <div class="summary-label">Ahorro Objetivo</div>
            <div class="summary-value">
              {{ savingsTarget | number: '1.2-2' }}
            </div>
            <div class="summary-change">{{ savingsProgress }}% completado</div>
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="budget-container">
      <!-- Sidebar -->
      <div class="budget-sidebar">
        <!-- Budget Overview -->
        <div class="sidebar-section">
          <h3>Resumen Presupuesto</h3>
          <div class="budget-overview">
            <div class="overview-item">
              <div class="overview-label">Total Presupuestado</div>
              <div class="overview-value">
                {{ totalBudgeted | number: '1.2-2' }}
              </div>
            </div>
            <div class="overview-item">
              <div class="overview-label">Total Gastado</div>
              <div class="overview-value">
                {{ totalActual | number: '1.2-2' }}
              </div>
            </div>
            <div class="overview-item">
              <div class="overview-label">Disponible</div>
              <div
                class="overview-value"
                [class.positive]="totalRemaining >= 0"
                [class.negative]="totalRemaining < 0"
              >
                {{ totalRemaining | number: '1.2-2' }}
              </div>
            </div>
            <div class="overview-progress">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  [style.width.%]="budgetUsagePercentage"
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

        <!-- Filters -->
        <div class="sidebar-section">
          <h3>Filtros</h3>

          <div class="filter-group">
            <label>Tipo de Transacción</label>
            <div class="filter-options">
              <button
                [class.active]="activeTransactionType === 'all'"
                (click)="filterByType('all')"
              >
                Todos
              </button>
              <button
                [class.active]="activeTransactionType === 'income'"
                (click)="filterByType('income')"
              >
                Ingresos
              </button>
              <button
                [class.active]="activeTransactionType === 'expense'"
                (click)="filterByType('expense')"
              >
                Gastos
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>Categorías</label>
            <div class="category-filters">
              <button
                *ngFor="let category of categories"
                [class.active]="selectedCategory === category.id"
                (click)="filterByCategory(category.id)"
                [style.border-left-color]="category.color"
              >
                <span class="category-icon">{{ category.icon }}</span>
                {{ category.name }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>Período</label>
            <div class="period-filters">
              <button
                *ngFor="let period of periodFilters"
                [class.active]="activePeriodFilter === period.id"
                (click)="filterByPeriod(period.id)"
              >
                {{ period.label }}
              </button>
            </div>
          </div>

          <button class="btn-small clear-btn" (click)="clearFilters()">
            Limpiar Filtros
          </button>
        </div>

        <!-- Quick Stats -->
        <div class="sidebar-section">
          <h3>Estadísticas Rápidas</h3>
          <div class="quick-stats">
            <div class="stat-item">
              <div class="stat-label">Transacciones</div>
              <div class="stat-value">{{ filteredTransactions.length }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Gasto Promedio</div>
              <div class="stat-value">
                {{ averageExpense | number: '1.2-2' }}
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Mayor Gasto</div>
              <div class="stat-value">
                {{ largestExpense | number: '1.2-2' }}
              </div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Días Restantes</div>
              <div class="stat-value">{{ daysRemaining }}</div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="budget-main">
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

        <!-- Dashboard Tab -->
        <div
          *ngIf="activeTab === 'dashboard'"
          class="tab-content dashboard-tab"
        >
          <!-- Budget Categories -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Categorías de Presupuesto</h3>
              <button class="btn-small" (click)="editBudget()">
                Editar Presupuesto
              </button>
            </div>
            <div class="budget-categories">
              <div *ngFor="let category of categories" class="category-card">
                <div class="category-header">
                  <div class="category-info">
                    <span
                      class="category-icon"
                      [style.color]="category.color"
                      >{{ category.icon }}</span
                    >
                    <div>
                      <strong>{{ category.name }}</strong>
                      <small>{{ getCategoryTypeLabel(category.type) }}</small>
                    </div>
                  </div>
                  <span class="status-badge" [class]="category.status">
                    {{ getStatusLabel(category.status) }}
                  </span>
                </div>

                <div class="category-progress">
                  <div class="progress-info">
                    <span class="amount">{{
                      category.actual | number: '1.2-2'
                    }}</span>
                    <span class="total"
                      >/ {{ category.budgeted | number: '1.2-2' }}</span
                    >
                  </div>
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="category.percentage"
                      [style.background]="category.color"
                    ></div>
                  </div>
                  <div class="progress-details">
                    <span class="remaining"
                      >{{
                        category.remaining | number: '1.2-2'
                      }}
                      restantes</span
                    >
                    <span class="percentage"
                      >{{ category.percentage | number: '1.0-0' }}%</span
                    >
                  </div>
                </div>

                <div
                  class="category-subcategories"
                  *ngIf="category.subcategories.length > 0"
                >
                  <span
                    *ngFor="let sub of category.subcategories"
                    class="subcategory-tag"
                  >
                    {{ sub }}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <!-- Expense Chart -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Distribución de Gastos</h3>
              <div class="chart-legend">
                <div
                  *ngFor="let category of expenseCategories"
                  class="legend-item"
                >
                  <span
                    class="legend-color"
                    [style.background]="category.color"
                  ></span>
                  {{ category.name }}
                </div>
              </div>
            </div>
            <div class="expense-chart">
              <div class="chart-bars">
                <div
                  *ngFor="let category of expenseCategories"
                  class="chart-bar"
                  [style.height.%]="(category.actual / maxExpense) * 100"
                  [style.background]="category.color"
                  (mouseenter)="setHoverCategory(category)"
                  (mouseleave)="clearHoverCategory()"
                >
                  <div
                    class="bar-value"
                    *ngIf="hoverCategory?.id === category.id"
                  >
                    {{ category.actual | number: '1.2-2' }}
                  </div>
                </div>
              </div>
              <div class="chart-labels">
                <span
                  *ngFor="let category of expenseCategories"
                  class="chart-label"
                >
                  {{ category.name }}
                </span>
              </div>
            </div>
          </div>

          <!-- Recent Transactions -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Transacciones Recientes</h3>
              <button class="btn-small" (click)="setActiveTab('transactions')">
                Ver Todas
              </button>
            </div>
            <div class="recent-transactions">
              <div
                *ngFor="let transaction of recentTransactions"
                class="transaction-item"
              >
                <div class="transaction-icon" [class]="transaction.type">
                  {{ transaction.type === 'income' ? '💰' : '💸' }}
                </div>
                <div class="transaction-info">
                  <div class="transaction-header">
                    <strong>{{ transaction.description }}</strong>
                    <span class="transaction-amount" [class]="transaction.type">
                      {{ transaction.type === 'income' ? '+' : '-'
                      }}{{ transaction.amount | number: '1.2-2' }}
                    </span>
                  </div>
                  <div class="transaction-details">
                    <span class="category"
                      >{{ transaction.category }} •
                      {{ transaction.subcategory }}</span
                    >
                    <span class="date">{{ formatDate(transaction.date) }}</span>
                  </div>
                </div>
                <div class="transaction-actions">
                  <button
                    class="icon-btn-small"
                    (click)="editTransaction(transaction)"
                  >
                    ✏️
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- Financial Goals -->
          <div class="dashboard-card">
            <div class="card-header">
              <h3>Metas Financieras</h3>
              <button class="btn-small" (click)="addGoal()">
                + Nueva Meta
              </button>
            </div>
            <div class="financial-goals">
              <div *ngFor="let goal of financialGoals" class="goal-card">
                <div class="goal-header">
                  <h4>{{ goal.name }}</h4>
                  <span class="priority-badge" [class]="goal.priority">
                    {{ getPriorityLabel(goal.priority) }}
                  </span>
                </div>
                <div class="goal-progress">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="goal.progress"
                    ></div>
                  </div>
                  <div class="progress-info">
                    <span>{{ goal.currentAmount | number: '1.2-2' }}</span>
                    <span>/ {{ goal.targetAmount | number: '1.2-2' }}</span>
                    <span class="percentage"
                      >{{ goal.progress | number: '1.0-0' }}%</span
                    >
                  </div>
                </div>
                <div class="goal-details">
                  <div class="goal-category">
                    {{ getGoalCategoryLabel(goal.category) }}
                  </div>
                  <div class="goal-deadline">
                    {{ formatDate(goal.deadline) }}
                  </div>
                </div>
                <div class="goal-actions">
                  <button class="btn-small" (click)="addToGoal(goal)">
                    + Añadir
                  </button>
                  <button class="btn-small" (click)="viewGoal(goal)">
                    Ver
                  </button>
                </div>
              </div>
            </div>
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
              <h3>Transacciones ({{ filteredTransactions.length }})</h3>
              <div class="list-actions">
                <div class="search-box">
                  <input
                    type="text"
                    [(ngModel)]="searchQuery"
                    (ngModelChange)="onSearchChange()"
                    placeholder="Buscar transacciones..."
                  />
                  <span class="search-icon">🔍</span>
                </div>
                <button class="btn-small" (click)="exportTransactions()">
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
                    <th>Subcategoría</th>
                    <th>Cuenta</th>
                    <th>Monto</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let transaction of filteredTransactions">
                    <td>{{ formatDate(transaction.date) }}</td>
                    <td>
                      <div class="transaction-cell">
                        <span
                          class="transaction-icon-small"
                          [class]="transaction.type"
                        >
                          {{ transaction.type === 'income' ? '💰' : '💸' }}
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
                    <td>{{ transaction.subcategory }}</td>
                    <td>{{ transaction.account }}</td>
                    <td>
                      <span class="amount-cell" [class]="transaction.type">
                        {{ transaction.type === 'income' ? '+' : '-'
                        }}{{ transaction.amount | number: '1.2-2' }}
                      </span>
                    </td>
                    <td>
                      <div class="action-buttons">
                        <button
                          class="icon-btn-small"
                          (click)="editTransaction(transaction)"
                          title="Editar"
                        >
                          ✏️
                        </button>
                        <button
                          class="icon-btn-small"
                          (click)="deleteTransaction(transaction)"
                          title="Eliminar"
                        >
                          🗑️
                        </button>
                        <button
                          class="icon-btn-small"
                          (click)="duplicateTransaction(transaction)"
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
                <span class="summary-label">Total Gastos:</span>
                <span class="summary-value negative"
                  >-{{ filteredExpenses | number: '1.2-2' }}</span
                >
              </div>
              <div class="summary-item">
                <span class="summary-label">Balance Neto:</span>
                <span
                  class="summary-value"
                  [class.positive]="filteredBalance >= 0"
                  [class.negative]="filteredBalance < 0"
                >
                  {{ filteredBalance >= 0 ? '+' : ''
                  }}{{ filteredBalance | number: '1.2-2' }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Reports Tab -->
        <div *ngIf="activeTab === 'reports'" class="tab-content reports-tab">
          <div class="reports-grid">
            <!-- Spending Trends -->
            <div class="report-card">
              <div class="report-header">
                <h3>Tendencias de Gasto</h3>
                <button class="btn-small" (click)="generateSpendingReport()">
                  Generar Reporte
                </button>
              </div>
              <div class="report-content">
                <div class="trend-chart">
                  <div class="trend-bars">
                    <div *ngFor="let month of spendingTrends" class="trend-bar">
                      <div class="trend-label">{{ month.label }}</div>
                      <div class="trend-value">
                        {{ month.value | number: '1.2-2' }}
                      </div>
                      <div class="trend-indicator">
                        <div
                          class="indicator-bar"
                          [style.height.%]="(month.value / maxTrendValue) * 100"
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Category Analysis -->
            <div class="report-card">
              <div class="report-header">
                <h3>Análisis por Categoría</h3>
                <button class="btn-small" (click)="exportCategoryReport()">
                  Exportar
                </button>
              </div>
              <div class="report-content">
                <div class="category-analysis">
                  <div
                    *ngFor="let analysis of categoryAnalysis"
                    class="analysis-item"
                  >
                    <div class="analysis-header">
                      <span class="analysis-category">{{
                        analysis.category
                      }}</span>
                      <span class="analysis-percentage"
                        >{{ analysis.percentage }}%</span
                      >
                    </div>
                    <div class="progress-bar">
                      <div
                        class="progress-fill"
                        [style.width.%]="analysis.percentage"
                      ></div>
                    </div>
                    <div class="analysis-details">
                      <span>{{ analysis.amount | number: '1.2-2' }}</span>
                      <small>{{ analysis.trend }} vs período anterior</small>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Savings Progress -->
            <div class="report-card">
              <div class="report-header">
                <h3>Progreso de Ahorro</h3>
                <button class="btn-small" (click)="adjustSavingsGoal()">
                  Ajustar Meta
                </button>
              </div>
              <div class="report-content">
                <div class="savings-progress">
                  <div class="savings-circle">
                    <svg width="120" height="120" viewBox="0 0 100 100">
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="var(--btn-primary-border)"
                        stroke-width="8"
                      />
                      <circle
                        cx="50"
                        cy="50"
                        r="45"
                        fill="none"
                        stroke="var(--header-grad)"
                        stroke-width="8"
                        stroke-linecap="round"
                        [attr.stroke-dasharray]="283"
                        [attr.stroke-dashoffset]="
                          283 - (283 * savingsProgress) / 100
                        "
                        transform="rotate(-90 50 50)"
                      />
                      <text
                        x="50"
                        y="55"
                        text-anchor="middle"
                        font-size="20"
                        font-weight="bold"
                        fill="var(--text)"
                      >
                        {{ savingsProgress }}%
                      </text>
                    </svg>
                  </div>
                  <div class="savings-details">
                    <div class="savings-item">
                      <span class="savings-label">Meta:</span>
                      <span class="savings-value">{{
                        savingsTarget | number: '1.2-2'
                      }}</span>
                    </div>
                    <div class="savings-item">
                      <span class="savings-label">Actual:</span>
                      <span class="savings-value">{{
                        totalSavings | number: '1.2-2'
                      }}</span>
                    </div>
                    <div class="savings-item">
                      <span class="savings-label">Faltante:</span>
                      <span class="savings-value">{{
                        remainingSavings | number: '1.2-2'
                      }}</span>
                    </div>
                    <div class="savings-item">
                      <span class="savings-label">Proyección:</span>
                      <span class="savings-value">{{ savingsProjection }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Budget Health -->
            <div class="report-card">
              <div class="report-header">
                <h3>Salud del Presupuesto</h3>
                <span class="health-score" [class]="budgetHealth">
                  {{ budgetHealthScore }}/100
                </span>
              </div>
              <div class="report-content">
                <div class="health-indicators">
                  <div class="indicator">
                    <div class="indicator-label">Tasa de Ahorro</div>
                    <div class="indicator-value">{{ savingsRate }}%</div>
                    <div class="indicator-bar">
                      <div
                        class="indicator-fill"
                        [style.width.%]="savingsRate"
                      ></div>
                    </div>
                  </div>
                  <div class="indicator">
                    <div class="indicator-label">Uso Presupuesto</div>
                    <div class="indicator-value">
                      {{ budgetUsagePercentage }}%
                    </div>
                    <div class="indicator-bar">
                      <div
                        class="indicator-fill"
                        [class]="budgetUsageClass"
                        [style.width.%]="budgetUsagePercentage"
                      ></div>
                    </div>
                  </div>
                  <div class="indicator">
                    <div class="indicator-label">Deuda/Ingreso</div>
                    <div class="indicator-value">{{ debtToIncomeRatio }}%</div>
                    <div class="indicator-bar">
                      <div
                        class="indicator-fill"
                        [class]="debtRatioClass"
                        [style.width.%]="debtToIncomeRatio"
                      ></div>
                    </div>
                  </div>
                </div>
                <div class="health-recommendations">
                  <h4>Recomendaciones</h4>
                  <ul>
                    <li *ngFor="let rec of healthRecommendations">{{ rec }}</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Transaction Form Panel -->
    <div
      *ngIf="showTransactionForm"
      class="detail-panel-overlay"
      (click)="closeTransactionForm()"
    >
      <div class="detail-panel transaction-form" (click)="handleClick($event)">
        <button class="close-btn" (click)="closeTransactionForm()">×</button>

        <div class="transaction-form-content">
          <h2>
            {{
              editingTransaction ? 'Editar Transacción' : 'Nueva Transacción'
            }}
          </h2>

          <form (ngSubmit)="saveTransaction()">
            <div class="form-group">
              <label>Tipo</label>
              <div class="type-selector">
                <button
                  type="button"
                  [class.active]="transactionForm.type === 'income'"
                  (click)="transactionForm.type = 'income'"
                >
                  💰 Ingreso
                </button>
                <button
                  type="button"
                  [class.active]="transactionForm.type === 'expense'"
                  (click)="transactionForm.type = 'expense'"
                >
                  💸 Gasto
                </button>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Fecha</label>
                <input
                  type="date"
                  [(ngModel)]="transactionForm.date"
                  name="date"
                  required
                />
              </div>

              <div class="form-group">
                <label>Monto</label>
                <input
                  type="number"
                  [(ngModel)]="transactionForm.amount"
                  name="amount"
                  step="0.01"
                  min="0"
                  required
                  placeholder="0.00"
                />
              </div>
            </div>

            <div class="form-group">
              <label>Descripción</label>
              <input
                type="text"
                [(ngModel)]="transactionForm.description"
                name="description"
                required
                placeholder="Ej: Compra en supermercado"
              />
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Categoría</label>
                <select
                  [(ngModel)]="transactionForm.category"
                  name="category"
                  required
                >
                  <option value="">Seleccionar categoría</option>
                  <option
                    *ngFor="let category of categories"
                    [value]="category.name"
                  >
                    {{ category.icon }} {{ category.name }}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label>Subcategoría</label>
                <input
                  type="text"
                  [(ngModel)]="transactionForm.subcategory"
                  name="subcategory"
                  placeholder="Opcional"
                />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label>Cuenta</label>
                <select
                  [(ngModel)]="transactionForm.account"
                  name="account"
                  required
                >
                  <option value="Efectivo">Efectivo</option>
                  <option value="Banco A">Banco A</option>
                  <option value="Banco B">Banco B</option>
                  <option value="Tarjeta Crédito">Tarjeta Crédito</option>
                </select>
              </div>

              <div class="form-group">
                <label>Recurrente</label>
                <label class="toggle-label">
                  <input
                    type="checkbox"
                    [(ngModel)]="transactionForm.recurring"
                    name="recurring"
                  />
                  <span class="toggle-slider"></span>
                  Transacción recurrente
                </label>
              </div>
            </div>

            <div class="form-group" *ngIf="transactionForm.recurring">
              <label>Frecuencia</label>
              <select
                [(ngModel)]="transactionForm.recurringType"
                name="recurringType"
              >
                <option value="monthly">Mensual</option>
                <option value="weekly">Semanal</option>
                <option value="yearly">Anual</option>
              </select>
            </div>

            <div class="form-group">
              <label>Notas</label>
              <textarea
                [(ngModel)]="transactionForm.notes"
                name="notes"
                rows="3"
                placeholder="Notas adicionales..."
              ></textarea>
            </div>

            <div class="form-actions">
              <button
                type="button"
                class="btn"
                (click)="closeTransactionForm()"
              >
                Cancelar
              </button>
              <button type="submit" class="btn-primary">
                {{ editingTransaction ? 'Actualizar' : 'Guardar' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>

    <!-- Quick Actions -->
    <div class="quick-actions-panel">
      <button
        class="action-btn"
        (click)="addTransaction()"
        title="Nueva Transacción"
      >
        <span>+</span>
      </button>
      <button
        class="action-btn"
        (click)="quickBudget()"
        title="Presupuesto Rápido"
      >
        <span>💸</span>
      </button>
      <button
        class="action-btn"
        (click)="generateReport()"
        title="Generar Reporte"
      >
        <span>📊</span>
      </button>
    </div>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
      }

      /* Header */
      .budget-header {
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

      .summary-card.income {
        border-left: 4px solid #10b981;
      }
      .summary-card.expense {
        border-left: 4px solid #ef4444;
      }
      .summary-card.balance {
        border-left: 4px solid #3b82f6;
      }
      .summary-card.savings {
        border-left: 4px solid #8b5cf6;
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
      .budget-container {
        display: grid;
        grid-template-columns: 320px 1fr;
        gap: 1.5rem;
        padding: 1.5rem;
        min-height: calc(100vh - 250px);
      }

      @media (max-width: 1024px) {
        .budget-container {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .budget-sidebar {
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

      /* Budget Overview */
      .budget-overview {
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

      /* Filters */
      .filter-group {
        margin-bottom: 1.5rem;
      }

      .filter-group label {
        display: block;
        margin-bottom: 0.5rem;
        font-size: 0.875rem;
        color: var(--muted);
      }

      .filter-options,
      .category-filters,
      .period-filters {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .filter-options button,
      .category-filters button,
      .period-filters button {
        padding: 0.5rem 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        text-align: left;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .category-filters button {
        border-left-width: 4px;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .filter-options button:hover,
      .filter-options button.active,
      .category-filters button:hover,
      .category-filters button.active,
      .period-filters button:hover,
      .period-filters button.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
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

      /* Quick Stats */
      .quick-stats {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 1rem;
      }

      .stat-item {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 0.75rem;
        text-align: center;
      }

      .stat-label {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.25rem;
      }

      .stat-value {
        font-size: 1.125rem;
        font-weight: 700;
        color: var(--text);
      }

      /* Main Area */
      .budget-main {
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
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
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

      /* Budget Categories */
      .budget-categories {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
      }

      .category-card {
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        padding: 1rem;
      }

      .category-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .category-info {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .category-info strong {
        display: block;
        font-size: 0.875rem;
      }

      .category-info small {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .status-badge {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .status-badge.under {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .status-badge.over {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
      .status-badge.on-track {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }

      .category-progress {
        margin-bottom: 1rem;
      }

      .progress-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .progress-info .amount {
        font-size: 1rem;
        font-weight: 600;
        color: var(--text);
      }

      .progress-info .total {
        font-size: 0.875rem;
        color: var(--muted);
      }

      .progress-details {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 0.5rem;
        font-size: 0.75rem;
      }

      .remaining {
        color: var(--muted);
      }

      .percentage {
        font-weight: 600;
        color: var(--text);
      }

      .category-subcategories {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .subcategory-tag {
        padding: 0.125rem 0.375rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        font-size: 0.625rem;
      }

      /* Expense Chart */
      .expense-chart {
        height: 200px;
        position: relative;
      }

      .chart-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
        font-size: 0.75rem;
      }

      .legend-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        color: var(--muted);
      }

      .legend-color {
        width: 8px;
        height: 8px;
        border-radius: 2px;
      }

      .chart-bars {
        display: flex;
        align-items: flex-end;
        gap: 1rem;
        height: 120px;
        padding: 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .chart-bar {
        flex: 1;
        border-radius: 0.25rem 0.25rem 0 0;
        position: relative;
        transition: height 0.3s ease;
        min-height: 10px;
      }

      .bar-value {
        position: absolute;
        top: -25px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 0.75rem;
        color: var(--text);
        background: var(--dropdown-bg);
        padding: 0.25rem 0.5rem;
        border-radius: 0.25rem;
        border: 1px solid var(--btn-primary-border);
        white-space: nowrap;
      }

      .chart-labels {
        display: flex;
        justify-content: space-between;
        padding: 0.5rem 0;
      }

      .chart-label {
        font-size: 0.75rem;
        color: var(--muted);
        text-align: center;
        flex: 1;
      }

      /* Recent Transactions */
      .recent-transactions {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .transaction-item {
        display: flex;
        align-items: center;
        gap: 1rem;
        padding: 0.75rem;
        background: var(--dropdown-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
      }

      .transaction-icon {
        width: 32px;
        height: 32px;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.25rem;
      }

      .transaction-icon.income {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .transaction-icon.expense {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .transaction-info {
        flex: 1;
      }

      .transaction-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.25rem;
      }

      .transaction-amount {
        font-weight: 600;
      }

      .transaction-amount.income {
        color: #10b981;
      }
      .transaction-amount.expense {
        color: #ef4444;
      }

      .transaction-details {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .transaction-actions {
        display: flex;
        gap: 0.25rem;
      }

      /* Financial Goals */
      .financial-goals {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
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

      .priority-badge {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .priority-badge.low {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .priority-badge.medium {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
      .priority-badge.high {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .priority-badge.critical {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .goal-progress {
        margin-bottom: 1rem;
      }

      .progress-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: 0.5rem;
        font-size: 0.75rem;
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

      .amount-cell.income {
        color: #10b981;
      }
      .amount-cell.expense {
        color: #ef4444;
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
        justify-content: flex-end;
        gap: 2rem;
        padding: 1rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
      }

      .summary-item {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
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
      .summary-value.negative {
        color: #ef4444;
      }

      /* Reports Tab */
      .reports-tab {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .reports-grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
        gap: 1.5rem;
      }

      .report-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .report-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
      }

      .report-header h3 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .health-score {
        padding: 0.25rem 0.75rem;
        border-radius: 0.75rem;
        font-size: 0.875rem;
        font-weight: 600;
      }

      .health-score.good {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .health-score.warning {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .health-score.poor {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      /* Transaction Form */
      .transaction-form {
        max-width: 500px;
      }

      .transaction-form-content {
        padding: 2rem;
      }

      .transaction-form-content h2 {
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

      .type-selector {
        display: flex;
        gap: 0.5rem;
      }

      .type-selector button {
        flex: 1;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .type-selector button.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
      }

      .form-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.5rem;
        margin-top: 2rem;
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

      /* Responsive */
      @media (max-width: 768px) {
        .budget-container {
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

        .budget-categories {
          grid-template-columns: 1fr;
        }

        .financial-goals {
          grid-template-columns: 1fr;
        }

        .reports-grid {
          grid-template-columns: 1fr;
        }

        .transactions-summary {
          flex-direction: column;
          gap: 1rem;
          align-items: stretch;
        }

        .summary-item {
          align-items: stretch;
        }

        .form-row {
          grid-template-columns: 1fr;
        }

        .quick-actions-panel {
          bottom: 1rem;
          right: 1rem;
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
export class BudgetComponent implements OnInit, OnDestroy {
  // Datos de ejemplo - Categorías de presupuesto
  categories: BudgetCategory[] = [
    {
      id: '1',
      name: 'Vivienda',
      type: 'expense',
      icon: '🏠',
      color: '#6366F1',
      budgeted: 1200,
      actual: 1150,
      remaining: 50,
      percentage: 96,
      status: 'under',
      subcategories: ['Alquiler', 'Hipoteca', 'Mantenimiento', 'Seguro'],
    },
    {
      id: '2',
      name: 'Alimentación',
      type: 'expense',
      icon: '🛒',
      color: '#10B981',
      budgeted: 600,
      actual: 650,
      remaining: -50,
      percentage: 108,
      status: 'over',
      subcategories: ['Supermercado', 'Restaurantes', 'Delivery'],
    },
    {
      id: '3',
      name: 'Transporte',
      type: 'expense',
      icon: '🚗',
      color: '#3B82F6',
      budgeted: 400,
      actual: 380,
      remaining: 20,
      percentage: 95,
      status: 'under',
      subcategories: [
        'Gasolina',
        'Mantenimiento',
        'Transporte público',
        'Parking',
      ],
    },
    {
      id: '4',
      name: 'Salud',
      type: 'expense',
      icon: '🏥',
      color: '#EF4444',
      budgeted: 300,
      actual: 250,
      remaining: 50,
      percentage: 83,
      status: 'under',
      subcategories: ['Seguro médico', 'Medicamentos', 'Consultas'],
    },
    {
      id: '5',
      name: 'Entretenimiento',
      type: 'expense',
      icon: '🎬',
      color: '#8B5CF6',
      budgeted: 200,
      actual: 220,
      remaining: -20,
      percentage: 110,
      status: 'over',
      subcategories: ['Cine', 'Streaming', 'Eventos', 'Hobbies'],
    },
    {
      id: '6',
      name: 'Salario',
      type: 'income',
      icon: '💰',
      color: '#F59E0B',
      budgeted: 3000,
      actual: 3000,
      remaining: 0,
      percentage: 100,
      status: 'on-track',
      subcategories: ['Nómina', 'Bonus', 'Comisiones'],
    },
    {
      id: '7',
      name: 'Ahorro',
      type: 'savings',
      icon: '🏦',
      color: '#06B6D4',
      budgeted: 600,
      actual: 550,
      remaining: 50,
      percentage: 92,
      status: 'under',
      subcategories: ['Fondo emergencia', 'Vacaciones', 'Inversiones'],
    },
  ];

  // Datos de ejemplo - Transacciones
  transactions: Transaction[] = [
    {
      id: '1',
      date: new Date('2024-02-20'),
      description: 'Alquiler Febrero',
      category: 'Vivienda',
      subcategory: 'Alquiler',
      amount: 1150,
      type: 'expense',
      recurring: true,
      recurringType: 'monthly',
      tags: ['necesario', 'fijo'],
      account: 'Banco A',
    },
    {
      id: '2',
      date: new Date('2024-02-18'),
      description: 'Supermercado semanal',
      category: 'Alimentación',
      subcategory: 'Supermercado',
      amount: 150,
      type: 'expense',
      recurring: true,
      recurringType: 'weekly',
      tags: ['necesario'],
      account: 'Tarjeta Crédito',
    },
    {
      id: '3',
      date: new Date('2024-02-15'),
      description: 'Salario Febrero',
      category: 'Salario',
      subcategory: 'Nómina',
      amount: 3000,
      type: 'income',
      recurring: true,
      recurringType: 'monthly',
      tags: ['ingreso', 'principal'],
      account: 'Banco A',
    },
    {
      id: '4',
      date: new Date('2024-02-12'),
      description: 'Gasolina',
      category: 'Transporte',
      subcategory: 'Gasolina',
      amount: 80,
      type: 'expense',
      recurring: true,
      tags: ['necesario'],
      account: 'Efectivo',
    },
    {
      id: '5',
      date: new Date('2024-02-10'),
      description: 'Cena restaurante',
      category: 'Alimentación',
      subcategory: 'Restaurantes',
      amount: 75,
      type: 'expense',
      recurring: false,
      tags: ['ocio'],
      account: 'Tarjeta Crédito',
    },
    {
      id: '6',
      date: new Date('2024-02-08'),
      description: 'Seguro médico',
      category: 'Salud',
      subcategory: 'Seguro médico',
      amount: 150,
      type: 'expense',
      recurring: true,
      recurringType: 'monthly',
      tags: ['necesario', 'fijo'],
      account: 'Banco A',
    },
    {
      id: '7',
      date: new Date('2024-02-05'),
      description: 'Ahorro mensual',
      category: 'Ahorro',
      subcategory: 'Fondo emergencia',
      amount: 550,
      type: 'expense',
      recurring: true,
      recurringType: 'monthly',
      tags: ['ahorro'],
      account: 'Banco B',
    },
  ];

  // Datos de ejemplo - Metas financieras
  financialGoals: FinancialGoal[] = [
    {
      id: '1',
      name: 'Fondo de Emergencia',
      targetAmount: 10000,
      currentAmount: 6500,
      deadline: new Date('2024-12-31'),
      priority: 'high',
      progress: 65,
      category: 'emergency',
    },
    {
      id: '2',
      name: 'Vacaciones en Europa',
      targetAmount: 5000,
      currentAmount: 1200,
      deadline: new Date('2024-08-31'),
      priority: 'medium',
      progress: 24,
      category: 'vacation',
    },
    {
      id: '3',
      name: 'Nuevo Automóvil',
      targetAmount: 25000,
      currentAmount: 8000,
      deadline: new Date('2025-06-30'),
      priority: 'medium',
      progress: 32,
      category: 'car',
    },
  ];

  // Estado del componente
  searchQuery = '';
  filteredTransactions: Transaction[] = [];
  selectedCategory: string | null = null;
  activeTransactionType: 'all' | 'income' | 'expense' = 'all';
  activePeriodFilter: 'all' | 'week' | 'month' | 'quarter' | 'year' = 'month';
  selectedPeriod: 'monthly' | 'quarterly' | 'yearly' = 'monthly';
  currentPeriod = new Date();
  activeTab: 'dashboard' | 'transactions' | 'reports' = 'dashboard';
  viewMode: 'list' | 'chart' = 'list';
  showTransactionForm = false;
  editingTransaction: Transaction | null = null;
  hoverCategory: BudgetCategory | null = null;

  // Formulario de transacción
  transactionForm = {
    date: new Date().toISOString().split('T')[0],
    description: '',
    category: '',
    subcategory: '',
    amount: 0,
    type: 'expense' as 'income' | 'expense',
    recurring: false,
    recurringType: 'monthly' as 'daily' | 'weekly' | 'monthly' | 'yearly',
    tags: [] as string[],
    notes: '',
    account: 'Efectivo',
  };

  // Tabs
  tabs: Tab[] = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'transactions', label: 'Transacciones', icon: '📝' },
    { id: 'reports', label: 'Reportes', icon: '📈' },
  ];

  // Period filters
  periodFilters: PeriodFilter[] = [
    { id: 'all', label: 'Todo' },
    { id: 'week', label: 'Esta semana' },
    { id: 'month', label: 'Este mes' },
    { id: 'quarter', label: 'Este trimestre' },
    { id: 'year', label: 'Este año' },
  ];

  // Spending trends data
  spendingTrends: SpendingTrend[] = [
    { label: 'Ene', value: 1850 },
    { label: 'Feb', value: 2150 },
    { label: 'Mar', value: 1900 },
    { label: 'Abr', value: 2200 },
    { label: 'May', value: 2050 },
    { label: 'Jun', value: 2350 },
  ];

  // Category analysis data
  categoryAnalysis: CategoryAnalysis[] = [
    { category: 'Vivienda', amount: 1150, percentage: 35, trend: '+2%' },
    { category: 'Alimentación', amount: 650, percentage: 20, trend: '+5%' },
    { category: 'Transporte', amount: 380, percentage: 12, trend: '-3%' },
    { category: 'Salud', amount: 250, percentage: 8, trend: '-10%' },
    { category: 'Entretenimiento', amount: 220, percentage: 7, trend: '+15%' },
  ];

  // Health recommendations
  healthRecommendations: string[] = [
    'Reduce gastos en entretenimiento en un 15%',
    'Aumenta tu tasa de ahorro al 20%',
    'Considera refinanciar tu deuda',
  ];

  // Estadísticas
  totalIncome = 0;
  totalExpenses = 0;
  balance = 0;
  savingsRate = 0;
  savingsTarget = 10000;
  totalSavings = 6500;
  savingsProgress = 0;
  remainingSavings = 0;
  savingsProjection = '6 meses';

  incomeChange = 5;
  expenseChange = 3;

  totalBudgeted = 0;
  totalActual = 0;
  totalRemaining = 0;
  budgetUsagePercentage = 0;

  averageExpense = 0;
  largestExpense = 0;
  daysRemaining = 10;

  filteredIncome = 0;
  filteredExpenses = 0;
  filteredBalance = 0;

  maxExpense = 0;
  maxTrendValue = 0;

  budgetHealth: 'good' | 'warning' | 'poor' = 'good';
  budgetHealthScore = 75;
  debtToIncomeRatio = 15;

  // Categorías de gasto
  expenseCategories: BudgetCategory[] = [];

  // Transacciones recientes
  recentTransactions: Transaction[] = [];

  private destroy = new Subject<void>();
  private searchSubject = new Subject<string>();

  Math = Math;

  ngOnInit() {
    this.calculateStatistics();
    this.filteredTransactions = [...this.transactions];
    this.expenseCategories = this.categories.filter(
      (c) => c.type === 'expense',
    );
    this.recentTransactions = [...this.transactions]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);

    this.maxExpense = Math.max(...this.expenseCategories.map((c) => c.actual));
    this.maxTrendValue = Math.max(...this.spendingTrends.map((t) => t.value));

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

  // Métodos para manejar hoverCategory
  setHoverCategory(category: BudgetCategory) {
    this.hoverCategory = category;
  }

  clearHoverCategory() {
    this.hoverCategory = null;
  }

  // Método para manejar eventos de clic
  handleClick(event: Event) {
    event.stopPropagation();
  }

  // Método para cambiar tabs
  setActiveTab(tabId: 'dashboard' | 'transactions' | 'reports') {
    this.activeTab = tabId;
  }

  calculateStatistics() {
    // Totales por categoría
    this.totalIncome = this.categories
      .filter((c) => c.type === 'income')
      .reduce((sum, c) => sum + c.actual, 0);

    this.totalExpenses = this.categories
      .filter((c) => c.type === 'expense' || c.type === 'savings')
      .reduce((sum, c) => sum + c.actual, 0);

    this.balance = this.totalIncome - this.totalExpenses;
    this.savingsRate =
      this.totalIncome > 0
        ? Math.round((this.totalSavings / this.totalIncome) * 100)
        : 0;
    this.savingsProgress = Math.round(
      (this.totalSavings / this.savingsTarget) * 100,
    );
    this.remainingSavings = this.savingsTarget - this.totalSavings;

    // Totales presupuestados
    this.totalBudgeted = this.categories
      .filter((c) => c.type === 'expense')
      .reduce((sum, c) => sum + c.budgeted, 0);

    this.totalActual = this.categories
      .filter((c) => c.type === 'expense')
      .reduce((sum, c) => sum + c.actual, 0);

    this.totalRemaining = this.totalBudgeted - this.totalActual;
    this.budgetUsagePercentage =
      this.totalBudgeted > 0
        ? Math.round((this.totalActual / this.totalBudgeted) * 100)
        : 0;

    // Estadísticas de transacciones
    const expenses = this.transactions.filter((t) => t.type === 'expense');
    this.averageExpense =
      expenses.length > 0
        ? expenses.reduce((sum, t) => sum + t.amount, 0) / expenses.length
        : 0;

    this.largestExpense =
      expenses.length > 0 ? Math.max(...expenses.map((t) => t.amount)) : 0;
  }

  filterTransactions() {
    let filtered = [...this.transactions];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (transaction) =>
          transaction.description.toLowerCase().includes(query) ||
          transaction.category.toLowerCase().includes(query) ||
          transaction.subcategory.toLowerCase().includes(query) ||
          transaction.tags.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    // Filtro por tipo
    if (this.activeTransactionType !== 'all') {
      filtered = filtered.filter(
        (transaction) => transaction.type === this.activeTransactionType,
      );
    }

    // Filtro por categoría
    if (this.selectedCategory) {
      const categoryName = this.categories.find(
        (c) => c.id === this.selectedCategory,
      )?.name;
      if (categoryName) {
        filtered = filtered.filter(
          (transaction) => transaction.category === categoryName,
        );
      }
    }

    // Filtro por período
    const now = new Date();
    const startOfWeek = new Date(now.setDate(now.getDate() - now.getDay()));
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfQuarter = new Date(
      now.getFullYear(),
      Math.floor(now.getMonth() / 3) * 3,
      1,
    );
    const startOfYear = new Date(now.getFullYear(), 0, 1);

    switch (this.activePeriodFilter) {
      case 'week':
        filtered = filtered.filter((t) => t.date >= startOfWeek);
        break;
      case 'month':
        filtered = filtered.filter((t) => t.date >= startOfMonth);
        break;
      case 'quarter':
        filtered = filtered.filter((t) => t.date >= startOfQuarter);
        break;
      case 'year':
        filtered = filtered.filter((t) => t.date >= startOfYear);
        break;
    }

    this.filteredTransactions = filtered;
    this.calculateFilteredTotals();
  }

  calculateFilteredTotals() {
    this.filteredIncome = this.filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    this.filteredExpenses = this.filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    this.filteredBalance = this.filteredIncome - this.filteredExpenses;
  }

  filterByType(type: 'all' | 'income' | 'expense') {
    this.activeTransactionType = type;
    this.filterTransactions();
  }

  filterByCategory(categoryId: string) {
    this.selectedCategory =
      this.selectedCategory === categoryId ? null : categoryId;
    this.filterTransactions();
  }

  filterByPeriod(periodId: 'all' | 'week' | 'month' | 'quarter' | 'year') {
    this.activePeriodFilter = periodId;
    this.filterTransactions();
  }

  clearFilters() {
    this.searchQuery = '';
    this.selectedCategory = null;
    this.activeTransactionType = 'all';
    this.activePeriodFilter = 'month';
    this.filterTransactions();
  }

  // Métodos de utilidad
  getCategoryTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      income: 'Ingreso',
      expense: 'Gasto',
      savings: 'Ahorro',
      investment: 'Inversión',
    };
    return labels[type] || type;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      under: 'Por debajo',
      over: 'Por encima',
      'on-track': 'En objetivo',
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

  getGoalCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      emergency: 'Emergencia',
      vacation: 'Vacaciones',
      car: 'Automóvil',
      house: 'Casa',
      education: 'Educación',
      retirement: 'Jubilación',
      other: 'Otro',
    };
    return labels[category] || category;
  }

  getCategoryColor(categoryName: string): string {
    const category = this.categories.find((c) => c.name === categoryName);
    return category?.color || '#6366F1';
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

  // Propiedades computadas
  get budgetUsageClass(): string {
    if (this.budgetUsagePercentage <= 80) return 'good';
    if (this.budgetUsagePercentage <= 100) return 'warning';
    return 'poor';
  }

  get debtRatioClass(): string {
    if (this.debtToIncomeRatio <= 20) return 'good';
    if (this.debtToIncomeRatio <= 40) return 'warning';
    return 'poor';
  }

  // Métodos de interacción
  addTransaction() {
    this.editingTransaction = null;
    this.transactionForm = {
      date: new Date().toISOString().split('T')[0],
      description: '',
      category: '',
      subcategory: '',
      amount: 0,
      type: 'expense',
      recurring: false,
      recurringType: 'monthly',
      tags: [],
      notes: '',
      account: 'Efectivo',
    };
    this.showTransactionForm = true;
  }

  editTransaction(transaction: Transaction) {
    this.editingTransaction = transaction;
    this.transactionForm = {
      date: transaction.date.toISOString().split('T')[0],
      description: transaction.description,
      category: transaction.category,
      subcategory: transaction.subcategory,
      amount: transaction.amount,
      type: transaction.type,
      recurring: transaction.recurring,
      recurringType: transaction.recurringType || 'monthly',
      tags: [...transaction.tags],
      notes: transaction.notes || '',
      account: transaction.account,
    };
    this.showTransactionForm = true;
  }

  saveTransaction() {
    if (this.editingTransaction) {
      // Actualizar transacción existente
      const index = this.transactions.findIndex(
        (t) => t.id === this.editingTransaction!.id,
      );
      if (index !== -1) {
        this.transactions[index] = {
          ...this.transactions[index],
          ...this.transactionForm,
          date: new Date(this.transactionForm.date),
        };
      }
    } else {
      // Crear nueva transacción
      const newTransaction: Transaction = {
        id: Date.now().toString(),
        ...this.transactionForm,
        date: new Date(this.transactionForm.date),
        tags: this.transactionForm.tags,
      };
      this.transactions.unshift(newTransaction);
    }

    this.calculateStatistics();
    this.filterTransactions();
    this.recentTransactions = [...this.transactions]
      .sort((a, b) => b.date.getTime() - a.date.getTime())
      .slice(0, 5);
    this.closeTransactionForm();
  }

  deleteTransaction(transaction: Transaction) {
    if (confirm(`¿Eliminar la transacción "${transaction.description}"?`)) {
      this.transactions = this.transactions.filter(
        (t) => t.id !== transaction.id,
      );
      this.calculateStatistics();
      this.filterTransactions();
      this.recentTransactions = [...this.transactions]
        .sort((a, b) => b.date.getTime() - a.date.getTime())
        .slice(0, 5);
    }
  }

  duplicateTransaction(transaction: Transaction) {
    const duplicate: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      date: new Date(),
      description: `${transaction.description} (copia)`,
    };
    this.transactions.unshift(duplicate);
    this.filterTransactions();
  }

  closeTransactionForm() {
    this.showTransactionForm = false;
    this.editingTransaction = null;
  }

  // Métodos de período
  changePeriod() {
    console.log('Período cambiado:', this.selectedPeriod);
  }

  previousPeriod() {
    const newDate = new Date(this.currentPeriod);
    if (this.selectedPeriod === 'monthly') {
      newDate.setMonth(newDate.getMonth() - 1);
    } else if (this.selectedPeriod === 'quarterly') {
      newDate.setMonth(newDate.getMonth() - 3);
    } else {
      newDate.setFullYear(newDate.getFullYear() - 1);
    }
    this.currentPeriod = newDate;
  }

  nextPeriod() {
    const newDate = new Date(this.currentPeriod);
    if (this.selectedPeriod === 'monthly') {
      newDate.setMonth(newDate.getMonth() + 1);
    } else if (this.selectedPeriod === 'quarterly') {
      newDate.setMonth(newDate.getMonth() + 3);
    } else {
      newDate.setFullYear(newDate.getFullYear() + 1);
    }
    this.currentPeriod = newDate;
  }

  // Métodos de búsqueda
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  // Métodos de metas
  addGoal() {
    alert('Funcionalidad: Agregar nueva meta financiera');
  }

  addToGoal(goal: FinancialGoal) {
    const amount = prompt(`¿Cuánto quieres añadir a "${goal.name}"?`, '100');
    if (amount) {
      goal.currentAmount += parseFloat(amount);
      goal.progress = Math.round(
        (goal.currentAmount / goal.targetAmount) * 100,
      );
    }
  }

  viewGoal(goal: FinancialGoal) {
    alert(`Detalles de meta: ${goal.name}\nProgreso: ${goal.progress}%`);
  }

  // Métodos de reportes
  generateSpendingReport() {
    alert('Generando reporte de gastos...');
  }

  exportCategoryReport() {
    alert('Exportando análisis por categoría...');
  }

  adjustSavingsGoal() {
    const newTarget = prompt(
      'Nuevo objetivo de ahorro:',
      this.savingsTarget.toString(),
    );
    if (newTarget) {
      this.savingsTarget = parseFloat(newTarget);
      this.savingsProgress = Math.round(
        (this.totalSavings / this.savingsTarget) * 100,
      );
    }
  }

  // Métodos de presupuesto
  editBudget() {
    alert('Funcionalidad: Editar presupuesto');
  }

  quickBudget() {
    alert('Funcionalidad: Presupuesto rápido');
  }

  generateReport() {
    alert('Generando reporte financiero...');
  }

  exportTransactions() {
    alert('Exportando transacciones...');
  }
}
