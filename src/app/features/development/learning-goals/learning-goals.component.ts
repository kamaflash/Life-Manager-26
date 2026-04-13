import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';

interface LearningGoal {
  id: string;
  title: string;
  description: string;
  category: 'technical' | 'certification' | 'project' | 'soft-skills' | 'other';
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'not-started' | 'in-progress' | 'completed' | 'blocked';
  progress: number; // 0-100
  dueDate: Date;
  createdAt: Date;
  tags: string[];
  relatedSkills: string[];
  estimatedHours: number;
  completedHours?: number;
}

@Component({
  selector: 'app-learning-goals',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    <!-- Header -->
    <div class="goals-header">
      <div class="header-main">
        <div class="header-left">
          <h1>{{ 'learningGoals.title' | translate }}</h1>
          <p>{{ 'learningGoals.subtitle' | translate }}</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              placeholder="{{ 'learningGoals.searchPlaceholder' | translate }}"
            />
            <span class="search-icon">🔍</span>
          </div>
          <button class="btn-primary" (click)="addNewGoal()">
            <span>{{ 'learningGoals.addNewGoal' | translate }}</span>
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-bar">
        <div class="stat-item">
          <div class="stat-value">{{ totalGoals }}</div>
          <div class="stat-label">
            {{ 'learningGoals.stats.total' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ completedGoals }}</div>
          <div class="stat-label">
            {{ 'learningGoals.stats.completed' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ inProgressGoals }}</div>
          <div class="stat-label">
            {{ 'learningGoals.stats.inProgress' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ overdueGoals }}</div>
          <div class="stat-label">
            {{ 'learningGoals.stats.overdue' | translate }}
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="goals-container">
      <!-- Sidebar -->
      <div class="goals-sidebar">
        <div class="sidebar-section">
          <h3>{{ 'learningGoals.filters.title' | translate }}</h3>

          <div class="filter-group">
            <label>{{ 'learningGoals.filters.status' | translate }}</label>
            <div class="filter-options">
              <button
                *ngFor="let status of statuses"
                [class.active]="activeStatus === status.id"
                (click)="filterByStatus(status.id)"
              >
                {{ status.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>{{ 'learningGoals.filters.priority' | translate }}</label>
            <div class="filter-options">
              <button
                *ngFor="let priority of priorities"
                [class.active]="activePriority === priority.id"
                (click)="filterByPriority(priority.id)"
              >
                {{ priority.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>{{ 'learningGoals.filters.category' | translate }}</label>
            <div class="filter-options">
              <button
                *ngFor="let category of categories"
                [class.active]="activeCategory === category.id"
                (click)="filterByCategory(category.id)"
              >
                {{ category.label }}
              </button>
            </div>
          </div>

          <button class="btn-small clear-btn" (click)="clearFilters()">
            {{ 'learningGoals.filters.clear' | translate }}
          </button>
        </div>

        <!-- Upcoming Deadlines -->
        <div class="sidebar-section">
          <h3>{{ 'learningGoals.upcoming.title' | translate }}</h3>
          <div class="deadline-list">
            <div *ngFor="let goal of upcomingDeadlines" class="deadline-item">
              <div class="deadline-date">
                {{ formatDate(goal.dueDate) }}
              </div>
              <div class="deadline-info">
                <strong>{{ goal.title }}</strong>
                <small>{{ getPriorityLabel(goal.priority) }}</small>
              </div>
              <div class="deadline-progress">
                <div class="progress-bar-small">
                  <div
                    class="progress-fill-small"
                    [style.width.%]="goal.progress"
                  ></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="goals-main">
        <!-- Goals List -->
        <div class="goals-list">
          <div class="list-header">
            <h2>
              {{ 'learningGoals.list.title' | translate }} ({{
                filteredGoals.length
              }})
            </h2>
            <div class="view-controls">
              <button
                [class.active]="viewMode === 'grid'"
                (click)="viewMode = 'grid'"
              >
                {{ 'learningGoals.view.grid' | translate }}
              </button>
              <button
                [class.active]="viewMode === 'list'"
                (click)="viewMode = 'list'"
              >
                {{ 'learningGoals.view.list' | translate }}
              </button>
            </div>
          </div>

          <!-- Grid View -->
          <div *ngIf="viewMode === 'grid'" class="goals-grid">
            <div
              *ngFor="let goal of filteredGoals"
              class="goal-card"
              [class.overdue]="isOverdue(goal)"
              (click)="selectGoal(goal)"
            >
              <div class="card-header">
                <span class="priority-badge" [class]="goal.priority">
                  {{ getPriorityLabel(goal.priority) }}
                </span>
                <span class="status-badge" [class]="goal.status">
                  {{ getStatusLabel(goal.status) }}
                </span>
              </div>

              <div class="card-body">
                <h3>{{ goal.title }}</h3>
                <p class="goal-description">{{ goal.description }}</p>

                <div class="progress-container">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="goal.progress"
                    ></div>
                  </div>
                  <span class="progress-text">{{ goal.progress }}%</span>
                </div>

                <div class="goal-meta">
                  <div class="meta-item">
                    <span class="meta-icon">📅</span>
                    <span>{{ formatDate(goal.dueDate) }}</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-icon">⏱️</span>
                    <span
                      >{{ goal.completedHours || 0 }}/{{
                        goal.estimatedHours
                      }}h</span
                    >
                  </div>
                </div>

                <div class="goal-tags">
                  <span
                    *ngFor="let tag of goal.tags.slice(0, 3)"
                    class="tag-small"
                  >
                    {{ tag }}
                  </span>
                </div>
              </div>

              <div class="card-footer">
                <button
                  class="btn-small"
                  (click)="updateProgress(goal, 10); $event.stopPropagation()"
                >
                  +10%
                </button>
                <button
                  class="btn-small"
                  (click)="markAsCompleted(goal); $event.stopPropagation()"
                >
                  {{ 'learningGoals.actions.complete' | translate }}
                </button>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div *ngIf="viewMode === 'list'" class="goals-table">
            <table>
              <thead>
                <tr>
                  <th>{{ 'learningGoals.table.goal' | translate }}</th>
                  <th>{{ 'learningGoals.table.category' | translate }}</th>
                  <th>{{ 'learningGoals.table.priority' | translate }}</th>
                  <th>{{ 'learningGoals.table.progress' | translate }}</th>
                  <th>{{ 'learningGoals.table.dueDate' | translate }}</th>
                  <th>{{ 'learningGoals.table.status' | translate }}</th>
                  <th>{{ 'learningGoals.table.actions' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  *ngFor="let goal of filteredGoals"
                  [class.overdue]="isOverdue(goal)"
                >
                  <td>
                    <div class="goal-title">
                      <strong>{{ goal.title }}</strong>
                      <small>{{ goal.description }}</small>
                    </div>
                  </td>
                  <td>
                    <span class="badge">{{
                      getCategoryLabel(goal.category)
                    }}</span>
                  </td>
                  <td>
                    <span class="priority-badge-small" [class]="goal.priority">
                      {{ getPriorityLabel(goal.priority) }}
                    </span>
                  </td>
                  <td>
                    <div class="progress-container-small">
                      <div class="progress-bar-small">
                        <div
                          class="progress-fill-small"
                          [style.width.%]="goal.progress"
                        ></div>
                      </div>
                      <span>{{ goal.progress }}%</span>
                    </div>
                  </td>
                  <td>{{ formatDate(goal.dueDate) }}</td>
                  <td>
                    <span class="status-badge-small" [class]="goal.status">
                      {{ getStatusLabel(goal.status) }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button
                        class="icon-btn-small"
                        (click)="updateProgress(goal, 10)"
                        title="{{
                          'learningGoals.actions.increment' | translate
                        }}"
                      >
                        ⬆
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="selectGoal(goal)"
                        title="{{ 'learningGoals.actions.view' | translate }}"
                      >
                        👁️
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="deleteGoal(goal)"
                        title="{{ 'learningGoals.actions.delete' | translate }}"
                      >
                        🗑️
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <!-- Goal Detail Panel -->
    <div
      *ngIf="selectedGoal"
      class="detail-panel-overlay"
      (click)="closeDetailPanel()"
    >
      <div class="detail-panel" (click)="$event.stopPropagation()">
        <button class="close-btn" (click)="closeDetailPanel()">×</button>

        <div class="goal-detail">
          <div class="detail-header">
            <div>
              <h2>{{ selectedGoal.title }}</h2>
              <p class="detail-subtitle">
                {{ getCategoryLabel(selectedGoal.category) }}
              </p>
            </div>
            <div class="detail-actions-top">
              <span class="priority-badge" [class]="selectedGoal.priority">
                {{ getPriorityLabel(selectedGoal.priority) }}
              </span>
              <span class="status-badge" [class]="selectedGoal.status">
                {{ getStatusLabel(selectedGoal.status) }}
              </span>
            </div>
          </div>

          <div class="detail-content">
            <div class="detail-section">
              <h3>{{ 'learningGoals.detail.description' | translate }}</h3>
              <p>{{ selectedGoal.description }}</p>
            </div>

            <div class="detail-stats">
              <div class="stat">
                <div class="stat-label">
                  {{ 'learningGoals.detail.progress' | translate }}
                </div>
                <div class="stat-value">{{ selectedGoal.progress }}%</div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'learningGoals.detail.estimatedTime' | translate }}
                </div>
                <div class="stat-value">{{ selectedGoal.estimatedHours }}h</div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'learningGoals.detail.completedTime' | translate }}
                </div>
                <div class="stat-value">
                  {{ selectedGoal.completedHours || 0 }}h
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'learningGoals.detail.dueDate' | translate }}
                </div>
                <div
                  class="stat-value"
                  [class.overdue]="isOverdue(selectedGoal)"
                >
                  {{ formatDate(selectedGoal.dueDate) }}
                </div>
              </div>
            </div>

            <div class="progress-container-large">
              <div class="progress-bar-large">
                <div
                  class="progress-fill-large"
                  [style.width.%]="selectedGoal.progress"
                ></div>
              </div>
              <div class="progress-labels">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            <div class="detail-section">
              <h3>{{ 'learningGoals.detail.relatedSkills' | translate }}</h3>
              <div class="skills-list">
                <span
                  *ngFor="let skill of selectedGoal.relatedSkills"
                  class="skill-tag"
                >
                  {{ skill }}
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h3>{{ 'learningGoals.detail.tags' | translate }}</h3>
              <div class="tags-list">
                <span *ngFor="let tag of selectedGoal.tags" class="tag">
                  {{ tag }}
                </span>
              </div>
            </div>

            <div class="detail-actions">
              <button
                class="btn-primary"
                (click)="updateProgress(selectedGoal, 10)"
              >
                +10% {{ 'learningGoals.actions.progress' | translate }}
              </button>
              <button class="btn" (click)="markAsCompleted(selectedGoal)">
                {{ 'learningGoals.actions.markCompleted' | translate }}
              </button>
              <button class="btn-danger" (click)="deleteGoal(selectedGoal)">
                {{ 'learningGoals.actions.deleteGoal' | translate }}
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
        (click)="addNewGoal()"
        title="{{ 'learningGoals.quickActions.newGoal' | translate }}"
      >
        <span>+</span>
      </button>
      <button
        class="action-btn"
        (click)="markAllToday()"
        title="{{ 'learningGoals.quickActions.viewToday' | translate }}"
      >
        <span>📅</span>
      </button>
      <button
        class="action-btn"
        (click)="exportGoals()"
        title="{{ 'learningGoals.quickActions.export' | translate }}"
      >
        <span>📤</span>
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
      .goals-header {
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
        width: 200px;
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
      .goals-container {
        display: grid;
        grid-template-columns: 280px 1fr;
        gap: 1.5rem;
        padding: 1.5rem;
        min-height: calc(100vh - 180px);
      }

      @media (max-width: 1024px) {
        .goals-container {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .goals-sidebar {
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

      /* Deadline List */
      .deadline-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
      }

      .deadline-item {
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
      }

      .deadline-date {
        font-size: 0.75rem;
        color: var(--muted);
        margin-bottom: 0.5rem;
      }

      .deadline-info strong {
        display: block;
        font-size: 0.875rem;
        margin-bottom: 0.25rem;
      }

      .deadline-info small {
        font-size: 0.75rem;
        color: var(--muted);
      }

      .progress-bar-small {
        height: 4px;
        background: var(--btn-primary-border);
        border-radius: 2px;
        overflow: hidden;
        margin-top: 0.5rem;
      }

      .progress-fill-small {
        height: 100%;
        background: var(--header-grad);
      }

      /* Main Area */
      .goals-main {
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

      /* Goals Grid */
      .goals-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
        padding: 1.5rem;
      }

      .goal-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
        transition: all 0.3s ease;
        cursor: pointer;
      }

      .goal-card.overdue {
        border-left: 4px solid #ef4444;
      }

      .goal-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
      }

      .priority-badge,
      .status-badge {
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

      .status-badge.not-started {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
      }
      .status-badge.in-progress {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
      .status-badge.completed {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .status-badge.blocked {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }

      .card-body {
        padding: 1rem;
      }

      .goal-card h3 {
        margin: 0 0 0.5rem 0;
        font-size: 1rem;
        color: var(--text);
      }

      .goal-description {
        margin: 0 0 1rem 0;
        font-size: 0.875rem;
        color: var(--muted);
        line-height: 1.4;
      }

      .progress-container {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 1rem;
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
        background: var(--header-grad);
      }

      .progress-text {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .goal-meta {
        display: flex;
        gap: 1rem;
        margin-bottom: 1rem;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
        color: var(--text);
      }

      .meta-icon {
        color: var(--muted);
      }

      .goal-tags {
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

      .card-footer {
        display: flex;
        gap: 0.5rem;
        padding: 0.75rem 1rem;
        border-top: 1px solid var(--btn-primary-border);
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

      /* Table View */
      .goals-table {
        padding: 1.5rem;
      }

      table {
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
      }

      td {
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .goal-title strong {
        display: block;
        margin-bottom: 0.25rem;
      }

      .goal-title small {
        font-size: 0.875rem;
        color: var(--muted);
        display: block;
      }

      .badge {
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .priority-badge-small,
      .status-badge-small {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .progress-container-small {
        display: flex;
        align-items: center;
        gap: 0.5rem;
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
        max-width: 600px;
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

      .goal-detail {
        padding: 2rem;
      }

      .detail-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 2rem;
        flex-wrap: wrap;
        gap: 1rem;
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
        gap: 0.5rem;
      }

      .detail-content {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .detail-section h3 {
        margin: 0 0 0.75rem 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .detail-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
        gap: 1rem;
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

      .stat-value.overdue {
        color: #ef4444;
      }

      .progress-container-large {
        margin: 1rem 0;
      }

      .progress-bar-large {
        height: 10px;
        background: var(--btn-primary-border);
        border-radius: 5px;
        overflow: hidden;
      }

      .progress-fill-large {
        height: 100%;
        background: var(--header-grad);
      }

      .progress-labels {
        display: flex;
        justify-content: space-between;
        margin-top: 0.5rem;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .skills-list,
      .tags-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .skill-tag,
      .tag {
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        font-size: 0.875rem;
      }

      .detail-actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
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
        .goals-container {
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

        .goals-grid {
          grid-template-columns: 1fr;
        }

        .detail-stats {
          grid-template-columns: 1fr 1fr;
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
export class LearningGoalsComponent implements OnInit {
  // Datos de ejemplo
  goals: LearningGoal[] = [
    {
      id: '1',
      title: 'Certificación AWS Solutions Architect',
      description: 'Preparar y aprobar el examen de certificación AWS',
      category: 'certification',
      priority: 'high',
      status: 'in-progress',
      progress: 60,
      dueDate: new Date('2024-04-30'),
      createdAt: new Date('2024-01-15'),
      tags: ['aws', 'cloud', 'certification', 'examen'],
      relatedSkills: ['AWS', 'Cloud Architecture', 'Security'],
      estimatedHours: 80,
      completedHours: 45,
    },
    {
      id: '2',
      title: 'Aprender React Native',
      description: 'Desarrollar una app móvil completa con React Native',
      category: 'technical',
      priority: 'medium',
      status: 'not-started',
      progress: 0,
      dueDate: new Date('2024-06-15'),
      createdAt: new Date('2024-02-01'),
      tags: ['react', 'mobile', 'javascript', 'cross-platform'],
      relatedSkills: ['React', 'JavaScript', 'Mobile Development'],
      estimatedHours: 120,
    },
    {
      id: '3',
      title: 'Mejorar habilidades de presentación',
      description: 'Participar en 3 presentaciones técnicas este trimestre',
      category: 'soft-skills',
      priority: 'medium',
      status: 'in-progress',
      progress: 33,
      dueDate: new Date('2024-03-31'),
      createdAt: new Date('2024-01-20'),
      tags: ['presentation', 'communication', 'public-speaking'],
      relatedSkills: ['Comunicación', 'Presentación', 'Storytelling'],
      estimatedHours: 40,
      completedHours: 15,
    },
    {
      id: '4',
      title: 'Proyecto personal: E-commerce',
      description: 'Desarrollar plataforma de e-commerce con Angular y Node.js',
      category: 'project',
      priority: 'low',
      status: 'blocked',
      progress: 20,
      dueDate: new Date('2024-05-15'),
      createdAt: new Date('2024-02-10'),
      tags: ['angular', 'nodejs', 'project', 'ecommerce'],
      relatedSkills: ['Angular', 'Node.js', 'MongoDB', 'Stripe'],
      estimatedHours: 200,
      completedHours: 40,
    },
    {
      id: '5',
      title: 'Dominar TypeScript Avanzado',
      description: 'Aprender características avanzadas de TypeScript',
      category: 'technical',
      priority: 'high',
      status: 'completed',
      progress: 100,
      dueDate: new Date('2024-02-28'),
      createdAt: new Date('2024-01-05'),
      tags: ['typescript', 'advanced', 'javascript'],
      relatedSkills: ['TypeScript', 'JavaScript', 'Programming'],
      estimatedHours: 60,
      completedHours: 60,
    },
  ];

  // Estado del componente
  searchQuery = '';
  filteredGoals: LearningGoal[] = [];
  selectedGoal: LearningGoal | null = null;
  viewMode: 'grid' | 'list' = 'grid';

  // Filtros
  statuses = [
    { id: 'all', label: 'Todos' },
    { id: 'not-started', label: 'No Iniciado' },
    { id: 'in-progress', label: 'En Progreso' },
    { id: 'completed', label: 'Completado' },
    { id: 'blocked', label: 'Bloqueado' },
  ];

  priorities = [
    { id: 'all', label: 'Todas' },
    { id: 'low', label: 'Baja' },
    { id: 'medium', label: 'Media' },
    { id: 'high', label: 'Alta' },
    { id: 'critical', label: 'Crítica' },
  ];

  categories = [
    { id: 'all', label: 'Todas' },
    { id: 'technical', label: 'Técnica' },
    { id: 'certification', label: 'Certificación' },
    { id: 'project', label: 'Proyecto' },
    { id: 'soft-skills', label: 'Habilidades Blandas' },
    { id: 'other', label: 'Otras' },
  ];

  activeStatus = 'all';
  activePriority = 'all';
  activeCategory = 'all';

  // Stats
  totalGoals = 0;
  completedGoals = 0;
  inProgressGoals = 0;
  overdueGoals = 0;

  // Upcoming deadlines
  upcomingDeadlines: LearningGoal[] = [];

  ngOnInit() {
    this.calculateStats();
    this.filteredGoals = [...this.goals];
    this.updateUpcomingDeadlines();
  }

  calculateStats() {
    this.totalGoals = this.goals.length;
    this.completedGoals = this.goals.filter(
      (g) => g.status === 'completed',
    ).length;
    this.inProgressGoals = this.goals.filter(
      (g) => g.status === 'in-progress',
    ).length;
    this.overdueGoals = this.goals.filter((g) => this.isOverdue(g)).length;
  }

  updateUpcomingDeadlines() {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    this.upcomingDeadlines = this.goals
      .filter(
        (g) =>
          g.dueDate >= today &&
          g.dueDate <= nextWeek &&
          g.status !== 'completed',
      )
      .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime())
      .slice(0, 3);
  }

  filterGoals() {
    let filtered = [...this.goals];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (goal) =>
          goal.title.toLowerCase().includes(query) ||
          goal.description.toLowerCase().includes(query) ||
          goal.tags.some((tag) => tag.toLowerCase().includes(query)),
      );
    }

    // Filtro por estado
    if (this.activeStatus !== 'all') {
      filtered = filtered.filter((goal) => goal.status === this.activeStatus);
    }

    // Filtro por prioridad
    if (this.activePriority !== 'all') {
      filtered = filtered.filter(
        (goal) => goal.priority === this.activePriority,
      );
    }

    // Filtro por categoría
    if (this.activeCategory !== 'all') {
      filtered = filtered.filter(
        (goal) => goal.category === this.activeCategory,
      );
    }

    this.filteredGoals = filtered;
  }

  filterByStatus(status: string) {
    this.activeStatus = status;
    this.filterGoals();
  }

  filterByPriority(priority: string) {
    this.activePriority = priority;
    this.filterGoals();
  }

  filterByCategory(category: string) {
    this.activeCategory = category;
    this.filterGoals();
  }

  clearFilters() {
    this.searchQuery = '';
    this.activeStatus = 'all';
    this.activePriority = 'all';
    this.activeCategory = 'all';
    this.filterGoals();
  }

  // Métodos de utilidad
  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'not-started': 'No Iniciado',
      'in-progress': 'En Progreso',
      completed: 'Completado',
      blocked: 'Bloqueado',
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

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      technical: 'Técnica',
      certification: 'Certificación',
      project: 'Proyecto',
      'soft-skills': 'Habilidades Blandas',
      other: 'Otra',
    };
    return labels[category] || category;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  isOverdue(goal: LearningGoal): boolean {
    return new Date(goal.dueDate) < new Date() && goal.status !== 'completed';
  }

  // Métodos de interacción
  selectGoal(goal: LearningGoal) {
    this.selectedGoal = goal;
  }

  closeDetailPanel() {
    this.selectedGoal = null;
  }

  addNewGoal() {
    alert('Funcionalidad: Agregar nueva meta de aprendizaje');
  }

  updateProgress(goal: LearningGoal, amount: number) {
    goal.progress = Math.min(100, goal.progress + amount);

    if (goal.progress >= 100) {
      goal.status = 'completed';
      goal.completedHours = goal.estimatedHours;
    } else if (goal.status === 'not-started') {
      goal.status = 'in-progress';
    }

    this.calculateStats();
    this.updateUpcomingDeadlines();
    this.filterGoals();
  }

  markAsCompleted(goal: LearningGoal) {
    goal.progress = 100;
    goal.status = 'completed';
    goal.completedHours = goal.estimatedHours;
    this.calculateStats();
    this.updateUpcomingDeadlines();
    this.filterGoals();
  }

  deleteGoal(goal: LearningGoal) {
    if (confirm(`¿Eliminar la meta "${goal.title}"?`)) {
      this.goals = this.goals.filter((g) => g.id !== goal.id);
      this.selectedGoal = null;
      this.calculateStats();
      this.updateUpcomingDeadlines();
      this.filterGoals();
    }
  }

  markAllToday() {
    this.activeStatus = 'all';
    this.activePriority = 'all';
    this.activeCategory = 'all';
    this.searchQuery = '';
    this.filterGoals();
  }

  exportGoals() {
    alert('Exportando metas de aprendizaje...');
  }
}
