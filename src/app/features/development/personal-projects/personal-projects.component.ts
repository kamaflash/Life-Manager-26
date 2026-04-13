import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';

interface Project {
  id: string;
  name: string;
  description: string;
  category: 'web' | 'mobile' | 'desktop' | 'ai-ml' | 'devops' | 'other';
  status: 'planning' | 'in-progress' | 'paused' | 'completed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'critical';
  progress: number;
  repositoryUrl?: string;
  liveUrl?: string;
  startDate: Date;
  endDate?: Date;
  technologies: string[];
  tags: string[];
  thumbnail?: string;
  favorite: boolean;
  collaborators?: string[];
  timeSpent: number; // horas
  estimatedTime: number;
}

@Component({
  selector: 'app-personal-projects',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    <!-- Header -->
    <div class="projects-header">
      <div class="header-main">
        <div class="header-left">
          <h1>{{ 'personalProjects.title' | translate }}</h1>
          <p>{{ 'personalProjects.subtitle' | translate }}</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              placeholder="{{
                'personalProjects.searchPlaceholder' | translate
              }}"
            />
            <span class="search-icon">🔍</span>
          </div>
          <button class="btn-primary" (click)="createNewProject()">
            <span>{{ 'personalProjects.createNewProject' | translate }}</span>
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-bar">
        <div class="stat-item">
          <div class="stat-value">{{ totalProjects }}</div>
          <div class="stat-label">
            {{ 'personalProjects.stats.total' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ inProgressProjects }}</div>
          <div class="stat-label">
            {{ 'personalProjects.stats.inProgress' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ completedProjects }}</div>
          <div class="stat-label">
            {{ 'personalProjects.stats.completed' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ averageProgress }}%</div>
          <div class="stat-label">
            {{ 'personalProjects.stats.averageProgress' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ totalHours }}h</div>
          <div class="stat-label">
            {{ 'personalProjects.stats.hoursSpent' | translate }}
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="projects-container">
      <!-- Sidebar -->
      <div class="projects-sidebar">
        <div class="sidebar-section">
          <h3>{{ 'personalProjects.filters.title' | translate }}</h3>

          <div class="filter-group">
            <label>{{ 'personalProjects.filters.status' | translate }}</label>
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
            <label>{{ 'personalProjects.filters.category' | translate }}</label>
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

          <div class="filter-group">
            <label>{{ 'personalProjects.filters.priority' | translate }}</label>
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
            <label>{{
              'personalProjects.filters.technologies' | translate
            }}</label>
            <div class="tech-cloud">
              <span
                *ngFor="let tech of topTechnologies"
                class="tech-tag"
                [class.active]="selectedTech === tech.name"
                (click)="filterByTechnology(tech.name)"
              >
                {{ tech.name }} ({{ tech.count }})
              </span>
            </div>
          </div>

          <div class="filter-group">
            <label>{{ 'personalProjects.filters.options' | translate }}</label>
            <div class="toggle-group">
              <label class="toggle-label">
                <input
                  type="checkbox"
                  [(ngModel)]="showFavoritesOnly"
                  (change)="applyFilters()"
                />
                <span class="toggle-slider"></span>
                {{ 'personalProjects.filters.favoritesOnly' | translate }}
              </label>
              <label class="toggle-label">
                <input
                  type="checkbox"
                  [(ngModel)]="showWithRepositoryOnly"
                  (change)="applyFilters()"
                />
                <span class="toggle-slider"></span>
                {{ 'personalProjects.filters.withRepository' | translate }}
              </label>
            </div>
          </div>

          <button class="btn-small clear-btn" (click)="clearAllFilters()">
            {{ 'personalProjects.filters.clear' | translate }}
          </button>
        </div>

        <!-- Quick Stats -->
        <div class="sidebar-section">
          <h3>{{ 'personalProjects.summary.title' | translate }}</h3>
          <div class="status-summary">
            <div *ngFor="let summary of statusSummary" class="summary-item">
              <div class="summary-info">
                <span class="status-dot" [class]="summary.id"></span>
                <span>{{ summary.label }}</span>
              </div>
              <span class="summary-count">{{ summary.count }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="projects-main">
        <!-- Projects List -->
        <div class="projects-list">
          <div class="list-header">
            <h2>
              {{ 'personalProjects.list.title' | translate }} ({{
                filteredProjects.length
              }})
            </h2>
            <div class="view-controls">
              <button
                [class.active]="viewMode === 'grid'"
                (click)="viewMode = 'grid'"
              >
                {{ 'personalProjects.view.grid' | translate }}
              </button>
              <button
                [class.active]="viewMode === 'list'"
                (click)="viewMode = 'list'"
              >
                {{ 'personalProjects.view.list' | translate }}
              </button>
              <button
                [class.active]="viewMode === 'timeline'"
                (click)="viewMode = 'timeline'"
              >
                {{ 'personalProjects.view.timeline' | translate }}
              </button>
            </div>
          </div>

          <!-- Grid View -->
          <div *ngIf="viewMode === 'grid'" class="projects-grid">
            <div
              *ngFor="let project of filteredProjects"
              class="project-card"
              [class.completed]="project.status === 'completed'"
              (click)="selectProject(project)"
            >
              <div class="card-header">
                <span class="category-badge" [class]="project.category">
                  {{ getCategoryLabel(project.category) }}
                </span>
                <div class="card-actions">
                  <button
                    class="favorite-btn"
                    (click)="
                      toggleFavorite(project.id); $event.stopPropagation()
                    "
                  >
                    {{ project.favorite ? '★' : '☆' }}
                  </button>
                  <span class="priority-dot" [class]="project.priority"></span>
                </div>
              </div>

              <div class="card-body">
                <div class="project-thumbnail" *ngIf="project.thumbnail">
                  <img [src]="project.thumbnail" [alt]="project.name" />
                </div>
                <div class="no-thumbnail" *ngIf="!project.thumbnail">
                  <span class="thumbnail-placeholder">{{
                    getCategoryIcon(project.category)
                  }}</span>
                </div>

                <h3>{{ project.name }}</h3>
                <p class="project-description">
                  {{ truncateText(project.description, 100) }}
                </p>

                <div class="progress-container">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="project.progress"
                    ></div>
                  </div>
                  <span class="progress-text">{{ project.progress }}%</span>
                </div>

                <div class="project-tech">
                  <span
                    *ngFor="let tech of project.technologies.slice(0, 3)"
                    class="tech-tag-small"
                  >
                    {{ tech }}
                  </span>
                  <span
                    *ngIf="project.technologies.length > 3"
                    class="tech-tag-small"
                  >
                    +{{ project.technologies.length - 3 }}
                  </span>
                </div>
              </div>

              <div class="card-footer">
                <div class="project-meta">
                  <div class="meta-item">
                    <span class="meta-icon">⏱️</span>
                    <span
                      >{{ project.timeSpent }}h /
                      {{ project.estimatedTime }}h</span
                    >
                  </div>
                  <div class="meta-item">
                    <span class="meta-icon">📅</span>
                    <span>{{ formatDate(project.startDate) }}</span>
                  </div>
                </div>
                <div class="project-actions">
                  <button
                    class="btn-small"
                    (click)="openRepository(project); $event.stopPropagation()"
                    *ngIf="project.repositoryUrl"
                  >
                    <span>📁</span>
                  </button>
                  <button
                    class="btn-small"
                    (click)="openLiveUrl(project); $event.stopPropagation()"
                    *ngIf="project.liveUrl"
                  >
                    <span>🌐</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div *ngIf="viewMode === 'list'" class="projects-table">
            <table>
              <thead>
                <tr>
                  <th>{{ 'personalProjects.table.project' | translate }}</th>
                  <th>{{ 'personalProjects.table.category' | translate }}</th>
                  <th>{{ 'personalProjects.table.status' | translate }}</th>
                  <th>{{ 'personalProjects.table.progress' | translate }}</th>
                  <th>
                    {{ 'personalProjects.table.technologies' | translate }}
                  </th>
                  <th>{{ 'personalProjects.table.startDate' | translate }}</th>
                  <th>{{ 'personalProjects.table.actions' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let project of filteredProjects">
                  <td>
                    <div class="project-title">
                      <div class="project-icon" [class]="project.category">
                        {{ getCategoryIcon(project.category) }}
                      </div>
                      <div>
                        <strong>{{ project.name }}</strong>
                        <small>{{
                          truncateText(project.description, 60)
                        }}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="badge" [class]="project.category">
                      {{ getCategoryLabel(project.category) }}
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" [class]="project.status">
                      {{ getStatusLabel(project.status) }}
                    </span>
                  </td>
                  <td>
                    <div class="progress-container-small">
                      <div class="progress-bar-small">
                        <div
                          class="progress-fill-small"
                          [style.width.%]="project.progress"
                        ></div>
                      </div>
                      <span>{{ project.progress }}%</span>
                    </div>
                  </td>
                  <td>
                    <div class="tech-tags">
                      <span
                        *ngFor="let tech of project.technologies.slice(0, 2)"
                        class="tech-tag-tiny"
                      >
                        {{ tech }}
                      </span>
                      <span
                        *ngIf="project.technologies.length > 2"
                        class="tech-tag-tiny"
                      >
                        +{{ project.technologies.length - 2 }}
                      </span>
                    </div>
                  </td>
                  <td>{{ formatDate(project.startDate) }}</td>
                  <td>
                    <div class="action-buttons">
                      <button
                        class="icon-btn-small"
                        (click)="toggleFavorite(project.id)"
                        title="{{
                          'personalProjects.actions.favorite' | translate
                        }}"
                      >
                        {{ project.favorite ? '★' : '☆' }}
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="selectProject(project)"
                        title="{{
                          'personalProjects.actions.view' | translate
                        }}"
                      >
                        👁️
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="openRepository(project)"
                        title="{{
                          'personalProjects.actions.repository' | translate
                        }}"
                        *ngIf="project.repositoryUrl"
                      >
                        📁
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Timeline View -->
          <div *ngIf="viewMode === 'timeline'" class="projects-timeline">
            <div class="timeline">
              <div
                *ngFor="let project of filteredProjects"
                class="timeline-item"
              >
                <div class="timeline-date">
                  {{ formatMonthYear(project.startDate) }}
                </div>
                <div class="timeline-content">
                  <div class="timeline-card">
                    <div class="timeline-header">
                      <h4>{{ project.name }}</h4>
                      <span class="status-badge" [class]="project.status">
                        {{ getStatusLabel(project.status) }}
                      </span>
                    </div>
                    <p class="timeline-description">
                      {{ truncateText(project.description, 80) }}
                    </p>
                    <div class="timeline-tech">
                      <span
                        *ngFor="let tech of project.technologies.slice(0, 3)"
                        class="tech-tag-small"
                      >
                        {{ tech }}
                      </span>
                    </div>
                    <div class="timeline-footer">
                      <div class="progress-container-small">
                        <div class="progress-bar-small">
                          <div
                            class="progress-fill-small"
                            [style.width.%]="project.progress"
                          ></div>
                        </div>
                        <span>{{ project.progress }}%</span>
                      </div>
                      <button
                        class="btn-small"
                        (click)="selectProject(project)"
                      >
                        {{ 'personalProjects.actions.viewDetails' | translate }}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Project Detail Panel -->
    <div
      *ngIf="selectedProject"
      class="detail-panel-overlay"
      (click)="closeDetailPanel()"
    >
      <div class="detail-panel" (click)="$event.stopPropagation()">
        <button class="close-btn" (click)="closeDetailPanel()">×</button>

        <div class="project-detail">
          <div class="detail-header">
            <div class="detail-icon" [class]="selectedProject.category">
              {{ getCategoryIcon(selectedProject.category) }}
            </div>
            <div>
              <h2>{{ selectedProject.name }}</h2>
              <p class="detail-subtitle">
                {{ getCategoryLabel(selectedProject.category) }}
              </p>
            </div>
            <div class="detail-actions-top">
              <button class="btn" (click)="toggleFavorite(selectedProject.id)">
                {{ selectedProject.favorite ? '★' : '☆' }}
              </button>
              <span class="status-badge" [class]="selectedProject.status">
                {{ getStatusLabel(selectedProject.status) }}
              </span>
            </div>
          </div>

          <div class="detail-content">
            <div class="detail-stats">
              <div class="stat">
                <div class="stat-label">
                  {{ 'personalProjects.detail.progress' | translate }}
                </div>
                <div class="stat-value">{{ selectedProject.progress }}%</div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'personalProjects.detail.timeSpent' | translate }}
                </div>
                <div class="stat-value">{{ selectedProject.timeSpent }}h</div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'personalProjects.detail.estimatedTime' | translate }}
                </div>
                <div class="stat-value">
                  {{ selectedProject.estimatedTime }}h
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'personalProjects.detail.status' | translate }}
                </div>
                <div class="stat-value">
                  {{ getStatusLabel(selectedProject.status) }}
                </div>
              </div>
            </div>

            <div class="progress-container-large">
              <div class="progress-bar-large">
                <div
                  class="progress-fill-large"
                  [style.width.%]="selectedProject.progress"
                ></div>
              </div>
              <div class="progress-labels">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            <div class="detail-section">
              <h3>{{ 'personalProjects.detail.description' | translate }}</h3>
              <p>{{ selectedProject.description }}</p>
            </div>

            <div class="detail-section">
              <h3>{{ 'personalProjects.detail.technologies' | translate }}</h3>
              <div class="tech-list">
                <span
                  *ngFor="let tech of selectedProject.technologies"
                  class="tech-tag"
                >
                  {{ tech }}
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h3>{{ 'personalProjects.detail.dates' | translate }}</h3>
              <div class="date-info">
                <div class="date-item">
                  <strong
                    >{{
                      'personalProjects.detail.startDate' | translate
                    }}:</strong
                  >
                  <span>{{ formatDate(selectedProject.startDate) }}</span>
                </div>
                <div class="date-item" *ngIf="selectedProject.endDate">
                  <strong
                    >{{
                      'personalProjects.detail.endDate' | translate
                    }}:</strong
                  >
                  <span>{{ formatDate(selectedProject.endDate) }}</span>
                </div>
              </div>
            </div>

            <div
              class="detail-section"
              *ngIf="
                selectedProject.collaborators &&
                selectedProject.collaborators.length > 0
              "
            >
              <h3>{{ 'personalProjects.detail.collaborators' | translate }}</h3>
              <div class="collaborators">
                <span
                  *ngFor="let collaborator of selectedProject.collaborators"
                  class="collaborator"
                >
                  👤 {{ collaborator }}
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h3>{{ 'personalProjects.detail.links' | translate }}</h3>
              <div class="links">
                <a
                  *ngIf="selectedProject.repositoryUrl"
                  [href]="selectedProject.repositoryUrl"
                  target="_blank"
                  class="link-item"
                >
                  <span>📁</span>
                  {{ 'personalProjects.detail.repository' | translate }}
                </a>
                <a
                  *ngIf="selectedProject.liveUrl"
                  [href]="selectedProject.liveUrl"
                  target="_blank"
                  class="link-item"
                >
                  <span>🌐</span>
                  {{ 'personalProjects.detail.liveSite' | translate }}
                </a>
                <span
                  *ngIf="
                    !selectedProject.repositoryUrl && !selectedProject.liveUrl
                  "
                  class="no-links"
                >
                  {{ 'personalProjects.detail.noLinks' | translate }}
                </span>
              </div>
            </div>

            <div class="detail-actions">
              <button
                class="btn-primary"
                (click)="updateProgress(selectedProject, 10)"
              >
                +10% {{ 'personalProjects.actions.progress' | translate }}
              </button>
              <button class="btn" (click)="editProject(selectedProject)">
                {{ 'personalProjects.actions.editProject' | translate }}
              </button>
              <button
                class="btn-danger"
                (click)="deleteProject(selectedProject)"
              >
                {{ 'personalProjects.actions.delete' | translate }}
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
        (click)="createNewProject()"
        title="{{ 'personalProjects.quickActions.newProject' | translate }}"
      >
        <span>+</span>
      </button>
      <button
        class="action-btn"
        (click)="exportProjects()"
        title="{{ 'personalProjects.quickActions.export' | translate }}"
      >
        <span>📤</span>
      </button>
      <button
        class="action-btn"
        (click)="generatePortfolio()"
        title="{{
          'personalProjects.quickActions.generatePortfolio' | translate
        }}"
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
      .projects-header {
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
      .projects-container {
        display: grid;
        grid-template-columns: 300px 1fr;
        gap: 1.5rem;
        padding: 1.5rem;
        min-height: calc(100vh - 180px);
      }

      @media (max-width: 1024px) {
        .projects-container {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .projects-sidebar {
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

      .tech-cloud {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .tech-tag {
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .tech-tag:hover,
      .tech-tag.active {
        background: var(--header-grad);
        color: white;
        border-color: transparent;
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

      /* Status Summary */
      .status-summary {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .summary-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.5rem 0;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .summary-info {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }

      .status-dot.planning {
        background: #6b7280;
      }
      .status-dot.in-progress {
        background: #3b82f6;
      }
      .status-dot.paused {
        background: #f59e0b;
      }
      .status-dot.completed {
        background: #10b981;
      }
      .status-dot.archived {
        background: #8b5cf6;
      }

      .summary-count {
        font-weight: 600;
        color: var(--text);
      }

      /* Main Area */
      .projects-main {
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

      /* Projects Grid */
      .projects-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
        padding: 1.5rem;
      }

      .project-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
        transition: all 0.3s ease;
        cursor: pointer;
      }

      .project-card.completed {
        border-left: 4px solid #10b981;
      }

      .project-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
      }

      .category-badge {
        padding: 0.25rem 0.75rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .category-badge.web {
        background: rgba(99, 102, 241, 0.1);
        color: #6366f1;
      }
      .category-badge.mobile {
        background: rgba(236, 72, 153, 0.1);
        color: #ec4899;
      }
      .category-badge.desktop {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .category-badge.ai-ml {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }
      .category-badge.devops {
        background: rgba(14, 165, 233, 0.1);
        color: #0ea5e9;
      }
      .category-badge.other {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
      }

      .card-actions {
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

      .priority-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
      }

      .priority-dot.low {
        background: #10b981;
      }
      .priority-dot.medium {
        background: #3b82f6;
      }
      .priority-dot.high {
        background: #f59e0b;
      }
      .priority-dot.critical {
        background: #ef4444;
      }

      .card-body {
        padding: 1rem;
      }

      .project-thumbnail {
        width: 100%;
        height: 150px;
        background: var(--btn-bg-hover);
        border-radius: 0.5rem;
        overflow: hidden;
        margin-bottom: 1rem;
      }

      .project-thumbnail img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }

      .no-thumbnail {
        width: 100%;
        height: 150px;
        background: var(--btn-bg-hover);
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 1rem;
      }

      .thumbnail-placeholder {
        font-size: 3rem;
        opacity: 0.5;
      }

      .project-card h3 {
        margin: 0 0 0.5rem 0;
        font-size: 1rem;
        color: var(--text);
      }

      .project-description {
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

      .project-tech {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .tech-tag-small {
        padding: 0.125rem 0.375rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        font-size: 0.625rem;
      }

      .card-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
        border-top: 1px solid var(--btn-primary-border);
      }

      .project-meta {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .project-actions {
        display: flex;
        gap: 0.25rem;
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
      .projects-table {
        padding: 1.5rem;
        overflow-x: auto;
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
        white-space: nowrap;
      }

      td {
        padding: 0.75rem 1rem;
        border-bottom: 1px solid var(--btn-primary-border);
      }

      .project-title {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .project-icon {
        width: 32px;
        height: 32px;
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1rem;
      }

      .project-icon.web {
        background: rgba(99, 102, 241, 0.1);
        color: #6366f1;
      }
      .project-icon.mobile {
        background: rgba(236, 72, 153, 0.1);
        color: #ec4899;
      }
      .project-icon.desktop {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .project-icon.ai-ml {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }
      .project-icon.devops {
        background: rgba(14, 165, 233, 0.1);
        color: #0ea5e9;
      }
      .project-icon.other {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
      }

      .project-title strong {
        display: block;
        margin-bottom: 0.25rem;
      }

      .project-title small {
        font-size: 0.875rem;
        color: var(--muted);
        display: block;
      }

      .badge {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .badge.web {
        background: rgba(99, 102, 241, 0.1);
        color: #6366f1;
      }
      .badge.mobile {
        background: rgba(236, 72, 153, 0.1);
        color: #ec4899;
      }
      .badge.desktop {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .badge.ai-ml {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }
      .badge.devops {
        background: rgba(14, 165, 233, 0.1);
        color: #0ea5e9;
      }
      .badge.other {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
      }

      .status-badge {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .status-badge.planning {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
      }
      .status-badge.in-progress {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
      .status-badge.paused {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .status-badge.completed {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .status-badge.archived {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }

      .progress-container-small {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .progress-bar-small {
        width: 60px;
        height: 4px;
        background: var(--btn-primary-border);
        border-radius: 2px;
        overflow: hidden;
      }

      .progress-fill-small {
        height: 100%;
        background: var(--header-grad);
      }

      .tech-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
      }

      .tech-tag-tiny {
        padding: 0.125rem 0.25rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.25rem;
        font-size: 0.625rem;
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

      /* Timeline View */
      .projects-timeline {
        padding: 1.5rem;
      }

      .timeline {
        position: relative;
      }

      .timeline::before {
        content: '';
        position: absolute;
        left: 100px;
        top: 0;
        bottom: 0;
        width: 2px;
        background: var(--btn-primary-border);
      }

      .timeline-item {
        display: flex;
        margin-bottom: 2rem;
      }

      .timeline-date {
        width: 100px;
        padding-right: 1.5rem;
        text-align: right;
        font-size: 0.875rem;
        color: var(--text);
        font-weight: 600;
      }

      .timeline-content {
        flex: 1;
        padding-left: 2rem;
        position: relative;
      }

      .timeline-content::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0.5rem;
        width: 12px;
        height: 12px;
        background: var(--header-grad);
        border-radius: 50%;
        transform: translateX(-50%);
      }

      .timeline-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
      }

      .timeline-header {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        margin-bottom: 0.5rem;
      }

      .timeline-header h4 {
        margin: 0;
        font-size: 1rem;
        color: var(--text);
      }

      .timeline-description {
        margin: 0 0 0.75rem 0;
        font-size: 0.875rem;
        color: var(--muted);
      }

      .timeline-tech {
        display: flex;
        flex-wrap: wrap;
        gap: 0.25rem;
        margin-bottom: 0.75rem;
      }

      .timeline-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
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

      .project-detail {
        padding: 2rem;
      }

      .detail-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 2rem;
      }

      .detail-icon {
        width: 48px;
        height: 48px;
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 1.5rem;
      }

      .detail-icon.web {
        background: rgba(99, 102, 241, 0.1);
        color: #6366f1;
      }
      .detail-icon.mobile {
        background: rgba(236, 72, 153, 0.1);
        color: #ec4899;
      }
      .detail-icon.desktop {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .detail-icon.ai-ml {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }
      .detail-icon.devops {
        background: rgba(14, 165, 233, 0.1);
        color: #0ea5e9;
      }
      .detail-icon.other {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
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

      .detail-content {
        display: flex;
        flex-direction: column;
        gap: 1.5rem;
      }

      .detail-stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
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

      .detail-section h3 {
        margin: 0 0 0.75rem 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .tech-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .date-info {
        display: grid;
        grid-template-columns: 100px 1fr;
        gap: 1rem;
        align-items: center;
      }

      .date-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .collaborators {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .collaborator {
        padding: 0.5rem 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        font-size: 0.875rem;
      }

      .links {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .link-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.75rem;
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        color: var(--text);
        text-decoration: none;
        transition: all 0.2s ease;
      }

      .link-item:hover {
        background: var(--btn-bg-hover);
      }

      .no-links {
        font-size: 0.875rem;
        color: var(--muted);
        font-style: italic;
      }

      .detail-actions {
        display: flex;
        gap: 0.5rem;
        margin-top: 2rem;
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
        .projects-container {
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

        .projects-grid {
          grid-template-columns: 1fr;
        }

        .detail-stats {
          grid-template-columns: 1fr 1fr;
        }

        .date-info {
          grid-template-columns: 1fr;
          gap: 0.5rem;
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
export class PersonalProjectsComponent implements OnInit, OnDestroy {
  // Datos de ejemplo
  projects: Project[] = [
    {
      id: '1',
      name: 'Portfolio Personal',
      description:
        'Sitio web personal para mostrar mis proyectos y habilidades como desarrollador',
      category: 'web',
      status: 'completed',
      priority: 'high',
      progress: 100,
      repositoryUrl: 'https://github.com/usuario/portfolio',
      liveUrl: 'https://mi-portfolio.com',
      startDate: new Date('2024-01-10'),
      endDate: new Date('2024-02-15'),
      technologies: ['Angular', 'TypeScript', 'SCSS', 'Firebase'],
      tags: ['portfolio', 'personal', 'web'],
      favorite: true,
      timeSpent: 120,
      estimatedTime: 100,
    },
    {
      id: '2',
      name: 'App de Tareas',
      description:
        'Aplicación móvil para gestión de tareas con notificaciones y sincronización en la nube',
      category: 'mobile',
      status: 'in-progress',
      priority: 'medium',
      progress: 65,
      repositoryUrl: 'https://github.com/usuario/task-app',
      startDate: new Date('2024-02-01'),
      technologies: ['React Native', 'TypeScript', 'Redux', 'Firebase'],
      tags: ['productivity', 'mobile', 'tasks'],
      favorite: true,
      collaborators: ['Ana López', 'Carlos Ruiz'],
      timeSpent: 180,
      estimatedTime: 250,
    },
    {
      id: '3',
      name: 'API de E-commerce',
      description:
        'API RESTful para plataforma de e-commerce con autenticación JWT y pagos',
      category: 'web',
      status: 'in-progress',
      priority: 'high',
      progress: 40,
      repositoryUrl: 'https://github.com/usuario/ecommerce-api',
      startDate: new Date('2024-02-20'),
      technologies: ['Node.js', 'Express', 'MongoDB', 'JWT', 'Stripe'],
      tags: ['api', 'backend', 'ecommerce'],
      favorite: false,
      timeSpent: 80,
      estimatedTime: 200,
    },
    {
      id: '4',
      name: 'Analizador de Sentimientos',
      description:
        'Herramienta de análisis de sentimientos en texto usando machine learning',
      category: 'ai-ml',
      status: 'planning',
      priority: 'medium',
      progress: 0,
      startDate: new Date('2024-03-01'),
      technologies: ['Python', 'TensorFlow', 'NLTK', 'Flask'],
      tags: ['ai', 'ml', 'nlp', 'sentiment'],
      favorite: false,
      timeSpent: 0,
      estimatedTime: 150,
    },
    {
      id: '5',
      name: 'Dashboard DevOps',
      description:
        'Panel de control para monitoreo de infraestructura y deployments',
      category: 'devops',
      status: 'paused',
      priority: 'low',
      progress: 25,
      repositoryUrl: 'https://github.com/usuario/devops-dashboard',
      startDate: new Date('2024-01-05'),
      technologies: ['Docker', 'Kubernetes', 'React', 'Go', 'Prometheus'],
      tags: ['devops', 'monitoring', 'dashboard'],
      favorite: false,
      timeSpent: 40,
      estimatedTime: 300,
    },
    {
      id: '6',
      name: 'Juego 2D',
      description: 'Juego de plataformas 2D desarrollado con Unity',
      category: 'desktop',
      status: 'archived',
      priority: 'low',
      progress: 90,
      startDate: new Date('2023-11-01'),
      endDate: new Date('2024-01-20'),
      technologies: ['Unity', 'C#', 'Blender'],
      tags: ['game', '2d', 'unity'],
      favorite: false,
      timeSpent: 200,
      estimatedTime: 180,
    },
  ];

  // Estado del componente
  searchQuery = '';
  filteredProjects: Project[] = [];
  selectedProject: Project | null = null;
  viewMode: 'grid' | 'list' | 'timeline' = 'grid';

  // Filtros
  statuses = [
    { id: 'all', label: 'Todos' },
    { id: 'planning', label: 'Planificación' },
    { id: 'in-progress', label: 'En Progreso' },
    { id: 'paused', label: 'Pausado' },
    { id: 'completed', label: 'Completado' },
    { id: 'archived', label: 'Archivado' },
  ];

  categories = [
    { id: 'all', label: 'Todas' },
    { id: 'web', label: 'Web' },
    { id: 'mobile', label: 'Móvil' },
    { id: 'desktop', label: 'Desktop' },
    { id: 'ai-ml', label: 'AI/ML' },
    { id: 'devops', label: 'DevOps' },
    { id: 'other', label: 'Otras' },
  ];

  priorities = [
    { id: 'all', label: 'Todas' },
    { id: 'low', label: 'Baja' },
    { id: 'medium', label: 'Media' },
    { id: 'high', label: 'Alta' },
    { id: 'critical', label: 'Crítica' },
  ];

  activeStatus = 'all';
  activeCategory = 'all';
  activePriority = 'all';
  selectedTech: string | null = null;
  showFavoritesOnly = false;
  showWithRepositoryOnly = false;

  // Stats
  totalProjects = 0;
  inProgressProjects = 0;
  completedProjects = 0;
  averageProgress = 0;
  totalHours = 0;

  // Technology cloud
  topTechnologies: { name: string; count: number }[] = [];

  // Status summary
  statusSummary: { id: string; label: string; count: number }[] = [];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.calculateStats();
    this.filteredProjects = [...this.projects];
    this.calculateTopTechnologies();
    this.calculateStatusSummary();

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
    this.totalProjects = this.projects.length;
    this.inProgressProjects = this.projects.filter(
      (p) => p.status === 'in-progress',
    ).length;
    this.completedProjects = this.projects.filter(
      (p) => p.status === 'completed',
    ).length;
    this.averageProgress = Math.round(
      this.projects.reduce((sum, p) => sum + p.progress, 0) /
        this.totalProjects,
    );
    this.totalHours = this.projects.reduce((sum, p) => sum + p.timeSpent, 0);
  }

  calculateTopTechnologies() {
    const techMap = new Map<string, number>();

    this.projects.forEach((project) => {
      project.technologies.forEach((tech) => {
        techMap.set(tech, (techMap.get(tech) || 0) + 1);
      });
    });

    this.topTechnologies = Array.from(techMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }

  calculateStatusSummary() {
    this.statusSummary = this.statuses
      .filter((status) => status.id !== 'all')
      .map((status) => ({
        id: status.id,
        label: status.label,
        count: this.projects.filter((p) => p.status === status.id).length,
      }));
  }

  // Métodos de filtrado
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  applyFilters() {
    let filtered = [...this.projects];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (project) =>
          project.name.toLowerCase().includes(query) ||
          project.description.toLowerCase().includes(query) ||
          project.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          project.technologies.some((tech) =>
            tech.toLowerCase().includes(query),
          ),
      );
    }

    // Filtro por estado
    if (this.activeStatus !== 'all') {
      filtered = filtered.filter(
        (project) => project.status === this.activeStatus,
      );
    }

    // Filtro por categoría
    if (this.activeCategory !== 'all') {
      filtered = filtered.filter(
        (project) => project.category === this.activeCategory,
      );
    }

    // Filtro por prioridad
    if (this.activePriority !== 'all') {
      filtered = filtered.filter(
        (project) => project.priority === this.activePriority,
      );
    }

    // Filtro por tecnología
    if (this.selectedTech) {
      filtered = filtered.filter((project) =>
        project.technologies.some((tech) =>
          tech.toLowerCase().includes(this.selectedTech!.toLowerCase()),
        ),
      );
    }

    // Filtro por favoritos
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((project) => project.favorite);
    }

    // Filtro por repositorio
    if (this.showWithRepositoryOnly) {
      filtered = filtered.filter((project) => project.repositoryUrl);
    }

    this.filteredProjects = filtered;
  }

  filterByStatus(status: string) {
    this.activeStatus = status;
    this.applyFilters();
  }

  filterByCategory(category: string) {
    this.activeCategory = category;
    this.applyFilters();
  }

  filterByPriority(priority: string) {
    this.activePriority = priority;
    this.applyFilters();
  }

  filterByTechnology(tech: string) {
    this.selectedTech = this.selectedTech === tech ? null : tech;
    this.applyFilters();
  }

  clearAllFilters() {
    this.searchQuery = '';
    this.activeStatus = 'all';
    this.activeCategory = 'all';
    this.activePriority = 'all';
    this.selectedTech = null;
    this.showFavoritesOnly = false;
    this.showWithRepositoryOnly = false;
    this.applyFilters();
  }

  // Métodos de utilidad
  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      web: 'Web',
      mobile: 'Móvil',
      desktop: 'Desktop',
      'ai-ml': 'AI/ML',
      devops: 'DevOps',
      other: 'Otro',
    };
    return labels[category] || category;
  }

  getCategoryIcon(category: string): string {
    const icons: Record<string, string> = {
      web: '🌐',
      mobile: '📱',
      desktop: '💻',
      'ai-ml': '🤖',
      devops: '🔧',
      other: '📁',
    };
    return icons[category] || '📁';
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      planning: 'Planificación',
      'in-progress': 'En Progreso',
      paused: 'Pausado',
      completed: 'Completado',
      archived: 'Archivado',
    };
    return labels[status] || status;
  }

  truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }

  formatMonthYear(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      month: 'short',
      year: 'numeric',
    });
  }

  // Métodos de interacción
  selectProject(project: Project) {
    this.selectedProject = project;
  }

  closeDetailPanel() {
    this.selectedProject = null;
  }

  toggleFavorite(projectId: string) {
    const project = this.projects.find((p) => p.id === projectId);
    if (project) {
      project.favorite = !project.favorite;
      this.applyFilters();
    }
  }

  createNewProject() {
    alert('Funcionalidad: Crear nuevo proyecto');
  }

  editProject(project: Project) {
    alert(`Editando proyecto: ${project.name}`);
  }

  openRepository(project: Project) {
    if (project.repositoryUrl) {
      window.open(project.repositoryUrl, '_blank');
    }
  }

  openLiveUrl(project: Project) {
    if (project.liveUrl) {
      window.open(project.liveUrl, '_blank');
    }
  }

  updateProgress(project: Project, amount: number) {
    project.progress = Math.min(100, project.progress + amount);
    project.timeSpent += 10; // Simular 10 horas más trabajadas

    if (project.progress >= 100) {
      project.status = 'completed';
      project.endDate = new Date();
    } else if (project.status === 'planning' || project.status === 'paused') {
      project.status = 'in-progress';
    }

    this.calculateStats();
    this.calculateStatusSummary();
    this.applyFilters();
  }

  deleteProject(project: Project) {
    if (confirm(`¿Eliminar el proyecto "${project.name}"?`)) {
      this.projects = this.projects.filter((p) => p.id !== project.id);
      this.selectedProject = null;
      this.calculateStats();
      this.calculateTopTechnologies();
      this.calculateStatusSummary();
      this.applyFilters();
    }
  }

  exportProjects() {
    alert('Exportando proyectos...');
  }

  generatePortfolio() {
    alert('Generando portfolio a partir de proyectos...');
  }
}
