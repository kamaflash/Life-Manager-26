import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';

interface Language {
  id: string;
  name: string;
  nativeName: string;
  code: string;
  proficiency: 'beginner' | 'intermediate' | 'advanced' | 'fluent' | 'native';
  level: string; // A1, A2, B1, B2, C1, C2, Native
  speaking: number; // 0-100
  listening: number;
  reading: number;
  writing: number;
  favorite: boolean;
  learningStatus: 'learning' | 'maintaining' | 'paused' | 'planning';
  yearsOfExperience: number;
  lastUsed: Date;
  certified: boolean;
  certificateName?: string;
  certificateDate?: Date;
  tags: string[];
  countries: string[];
  learningGoal?: string;
  nextGoalDate?: Date;
}

interface LanguageSkill {
  label: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-languages',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslatePipe],
  template: `
    <!-- Header -->
    <div class="languages-header">
      <div class="header-main">
        <div class="header-left">
          <h1>{{ 'languages.title' | translate }}</h1>
          <p>{{ 'languages.subtitle' | translate }}</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              placeholder="{{ 'languages.searchPlaceholder' | translate }}"
            />
            <span class="search-icon">🔍</span>
          </div>
          <button class="btn-primary" (click)="addNewLanguage()">
            <span>{{ 'languages.addNewLanguage' | translate }}</span>
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-bar">
        <div class="stat-item">
          <div class="stat-value">{{ totalLanguages }}</div>
          <div class="stat-label">
            {{ 'languages.stats.languages' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ averageProficiency }}</div>
          <div class="stat-label">
            {{ 'languages.stats.averageProficiency' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ certifiedLanguages }}</div>
          <div class="stat-label">
            {{ 'languages.stats.certified' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ activeLanguages }}</div>
          <div class="stat-label">
            {{ 'languages.stats.active' | translate }}
          </div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ totalCountries }}</div>
          <div class="stat-label">
            {{ 'languages.stats.countries' | translate }}
          </div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="languages-container">
      <!-- Sidebar -->
      <div class="languages-sidebar">
        <div class="sidebar-section">
          <h3>{{ 'languages.filters.title' | translate }}</h3>

          <div class="filter-group">
            <label>{{ 'languages.filters.proficiency' | translate }}</label>
            <div class="filter-options">
              <button
                *ngFor="let proficiency of proficiencies"
                [class.active]="activeProficiency === proficiency.id"
                (click)="filterByProficiency(proficiency.id)"
              >
                {{ proficiency.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>{{ 'languages.filters.learningStatus' | translate }}</label>
            <div class="filter-options">
              <button
                *ngFor="let status of learningStatuses"
                [class.active]="activeLearningStatus === status.id"
                (click)="filterByLearningStatus(status.id)"
              >
                {{ status.label }}
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>{{ 'languages.filters.certification' | translate }}</label>
            <div class="filter-options">
              <button
                [class.active]="certificationFilter === 'all'"
                (click)="certificationFilter = 'all'; applyFilters()"
              >
                Todos
              </button>
              <button
                [class.active]="certificationFilter === 'certified'"
                (click)="certificationFilter = 'certified'; applyFilters()"
              >
                Certificados
              </button>
              <button
                [class.active]="certificationFilter === 'uncertified'"
                (click)="certificationFilter = 'uncertified'; applyFilters()"
              >
                Sin Certificar
              </button>
            </div>
          </div>

          <div class="filter-group">
            <label>{{ 'languages.filters.countries' | translate }}</label>
            <div class="countries-cloud">
              <span
                *ngFor="let country of topCountries"
                class="country-tag"
                [class.active]="selectedCountry === country.name"
                (click)="filterByCountry(country.name)"
              >
                {{ getFlag(country.name) }} {{ country.name }} ({{
                  country.count
                }})
              </span>
            </div>
          </div>

          <div class="filter-group">
            <label>{{ 'languages.filters.options' | translate }}</label>
            <div class="toggle-group">
              <label class="toggle-label">
                <input
                  type="checkbox"
                  [(ngModel)]="showFavoritesOnly"
                  (change)="applyFilters()"
                />
                <span class="toggle-slider"></span>
                {{ 'languages.filters.favoritesOnly' | translate }}
              </label>
              <label class="toggle-label">
                <input
                  type="checkbox"
                  [(ngModel)]="showActiveOnly"
                  (change)="applyFilters()"
                />
                <span class="toggle-slider"></span>
                {{ 'languages.filters.activeOnly' | translate }}
              </label>
            </div>
          </div>

          <button class="btn-small clear-btn" (click)="clearAllFilters()">
            {{ 'languages.filters.clear' | translate }}
          </button>
        </div>

        <!-- Quick Progress -->
        <div class="sidebar-section">
          <h3>{{ 'languages.progress.title' | translate }}</h3>
          <div class="overall-progress">
            <div class="progress-circle">
              <svg width="100" height="100" viewBox="0 0 100 100">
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
                  [attr.stroke-dashoffset]="283 - (283 * overallProgress) / 100"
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
                  {{ overallProgress }}%
                </text>
              </svg>
            </div>
            <div class="progress-stats">
              <div class="progress-stat">
                <span
                  >{{ 'languages.progress.speaking' | translate }}:
                  {{ averageSpeaking }}%</span
                >
                <div class="mini-bar">
                  <div
                    class="mini-fill"
                    [style.width.%]="averageSpeaking"
                  ></div>
                </div>
              </div>
              <div class="progress-stat">
                <span
                  >{{ 'languages.progress.listening' | translate }}:
                  {{ averageListening }}%</span
                >
                <div class="mini-bar">
                  <div
                    class="mini-fill"
                    [style.width.%]="averageListening"
                  ></div>
                </div>
              </div>
              <div class="progress-stat">
                <span
                  >{{ 'languages.progress.reading' | translate }}:
                  {{ averageReading }}%</span
                >
                <div class="mini-bar">
                  <div class="mini-fill" [style.width.%]="averageReading"></div>
                </div>
              </div>
              <div class="progress-stat">
                <span
                  >{{ 'languages.progress.writing' | translate }}:
                  {{ averageWriting }}%</span
                >
                <div class="mini-bar">
                  <div class="mini-fill" [style.width.%]="averageWriting"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="languages-main">
        <!-- Languages List -->
        <div class="languages-list">
          <div class="list-header">
            <h2>
              {{ 'languages.list.title' | translate }} ({{
                filteredLanguages.length
              }})
            </h2>
            <div class="view-controls">
              <button
                [class.active]="viewMode === 'grid'"
                (click)="viewMode = 'grid'"
              >
                {{ 'languages.view.grid' | translate }}
              </button>
              <button
                [class.active]="viewMode === 'list'"
                (click)="viewMode = 'list'"
              >
                {{ 'languages.view.list' | translate }}
              </button>
              <button
                [class.active]="viewMode === 'radar'"
                (click)="viewMode = 'radar'"
              >
                {{ 'languages.view.radar' | translate }}
              </button>
            </div>
          </div>

          <!-- Grid View -->
          <div *ngIf="viewMode === 'grid'" class="languages-grid">
            <div
              *ngFor="let language of filteredLanguages"
              class="language-card"
              [class.native]="language.proficiency === 'native'"
              (click)="selectLanguage(language)"
            >
              <div class="card-header">
                <div class="language-flag">
                  {{ getFlag(language.countries[0]) }}
                </div>
                <div class="card-actions">
                  <button
                    class="favorite-btn"
                    (click)="
                      toggleFavorite(language.id); $event.stopPropagation()
                    "
                  >
                    {{ language.favorite ? '★' : '☆' }}
                  </button>
                  <span class="certified-badge" *ngIf="language.certified">{{
                    'languages.certified' | translate
                  }}</span>
                </div>
              </div>

              <div class="card-body">
                <h3>{{ language.name }}</h3>
                <p class="language-native">{{ language.nativeName }}</p>

                <div class="proficiency-badge" [class]="language.proficiency">
                  {{ getProficiencyLabel(language.proficiency) }} ({{
                    language.level
                  }})
                </div>

                <div class="skill-bars">
                  <div class="skill-bar">
                    <span class="skill-label">{{
                      'languages.skills.speaking' | translate
                    }}</span>
                    <div class="bar-container">
                      <div class="bar">
                        <div
                          class="fill"
                          [style.width.%]="language.speaking"
                        ></div>
                      </div>
                      <span class="skill-value">{{ language.speaking }}%</span>
                    </div>
                  </div>
                  <div class="skill-bar">
                    <span class="skill-label">{{
                      'languages.skills.listening' | translate
                    }}</span>
                    <div class="bar-container">
                      <div class="bar">
                        <div
                          class="fill"
                          [style.width.%]="language.listening"
                        ></div>
                      </div>
                      <span class="skill-value">{{ language.listening }}%</span>
                    </div>
                  </div>
                  <div class="skill-bar">
                    <span class="skill-label">{{
                      'languages.skills.reading' | translate
                    }}</span>
                    <div class="bar-container">
                      <div class="bar">
                        <div
                          class="fill"
                          [style.width.%]="language.reading"
                        ></div>
                      </div>
                      <span class="skill-value">{{ language.reading }}%</span>
                    </div>
                  </div>
                </div>

                <div class="language-meta">
                  <div class="meta-item">
                    <span class="meta-icon">📅</span>
                    <span>{{ language.yearsOfExperience }} años</span>
                  </div>
                  <div class="meta-item">
                    <span class="meta-icon">🔄</span>
                    <span>{{
                      getLearningStatusLabel(language.learningStatus)
                    }}</span>
                  </div>
                </div>

                <div class="language-tags">
                  <span
                    *ngFor="let tag of language.tags.slice(0, 3)"
                    class="tag-small"
                  >
                    {{ tag }}
                  </span>
                </div>
              </div>

              <div class="card-footer">
                <button
                  class="btn-small"
                  (click)="practiceLanguage(language); $event.stopPropagation()"
                >
                  {{ 'languages.actions.practice' | translate }}
                </button>
                <button
                  class="btn-small"
                  (click)="
                    updateProgress(language, 'speaking', 5);
                    $event.stopPropagation()
                  "
                >
                  +5%
                </button>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div *ngIf="viewMode === 'list'" class="languages-table">
            <table>
              <thead>
                <tr>
                  <th>{{ 'languages.table.language' | translate }}</th>
                  <th>{{ 'languages.table.level' | translate }}</th>
                  <th>{{ 'languages.table.speaking' | translate }}</th>
                  <th>{{ 'languages.table.listening' | translate }}</th>
                  <th>{{ 'languages.table.reading' | translate }}</th>
                  <th>{{ 'languages.table.writing' | translate }}</th>
                  <th>{{ 'languages.table.experience' | translate }}</th>
                  <th>{{ 'languages.table.status' | translate }}</th>
                  <th>{{ 'languages.table.actions' | translate }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let language of filteredLanguages">
                  <td>
                    <div class="language-title">
                      <span class="language-flag-small">{{
                        getFlag(language.countries[0])
                      }}</span>
                      <div>
                        <strong>{{ language.name }}</strong>
                        <small>{{ language.nativeName }}</small>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span class="level-badge" [class]="language.proficiency">
                      {{ language.level }}
                    </span>
                  </td>
                  <td>
                    <div class="skill-cell">
                      <div class="skill-bar-small">
                        <div
                          class="fill-small"
                          [style.width.%]="language.speaking"
                        ></div>
                      </div>
                      <span>{{ language.speaking }}%</span>
                    </div>
                  </td>
                  <td>
                    <div class="skill-cell">
                      <div class="skill-bar-small">
                        <div
                          class="fill-small"
                          [style.width.%]="language.listening"
                        ></div>
                      </div>
                      <span>{{ language.listening }}%</span>
                    </div>
                  </td>
                  <td>
                    <div class="skill-cell">
                      <div class="skill-bar-small">
                        <div
                          class="fill-small"
                          [style.width.%]="language.reading"
                        ></div>
                      </div>
                      <span>{{ language.reading }}%</span>
                    </div>
                  </td>
                  <td>
                    <div class="skill-cell">
                      <div class="skill-bar-small">
                        <div
                          class="fill-small"
                          [style.width.%]="language.writing"
                        ></div>
                      </div>
                      <span>{{ language.writing }}%</span>
                    </div>
                  </td>
                  <td>{{ language.yearsOfExperience }} años</td>
                  <td>
                    <span
                      class="status-badge"
                      [class]="language.learningStatus"
                    >
                      {{ getLearningStatusLabel(language.learningStatus) }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button
                        class="icon-btn-small"
                        (click)="toggleFavorite(language.id)"
                        title="{{ 'languages.actions.favorite' | translate }}"
                      >
                        {{ language.favorite ? '★' : '☆' }}
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="selectLanguage(language)"
                        title="{{ 'languages.actions.view' | translate }}"
                      >
                        👁️
                      </button>
                      <button
                        class="icon-btn-small"
                        (click)="practiceLanguage(language)"
                        title="{{ 'languages.actions.practice' | translate }}"
                      >
                        🗣️
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Radar View -->
          <div *ngIf="viewMode === 'radar'" class="languages-radar">
            <div class="radar-header">
              <h3>{{ 'languages.radar.title' | translate }}</h3>
              <div class="radar-legend">
                <div
                  *ngFor="let language of filteredLanguages.slice(0, 5)"
                  class="legend-item"
                >
                  <span
                    class="legend-color"
                    [style.background]="getLanguageColor(language)"
                  ></span>
                  {{ language.name }}
                </div>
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
                <span>Hablado</span>
                <span>Comprensión</span>
                <span>Lectura</span>
                <span>Escritura</span>
                <span>Fluidez</span>
              </div>
              <svg class="radar-polygon" viewBox="0 0 100 100">
                <ng-container
                  *ngFor="
                    let language of filteredLanguages.slice(0, 5);
                    let i = index
                  "
                >
                  <polygon
                    [attr.points]="getRadarPoints(language)"
                    [attr.fill]="getLanguageColor(language, 0.2)"
                    [attr.stroke]="getLanguageColor(language)"
                    stroke-width="1.5"
                  />
                </ng-container>
              </svg>
            </div>
            <div class="radar-table">
              <table>
                <thead>
                  <tr>
                    <th>{{ 'languages.table.language' | translate }}</th>
                    <th>{{ 'languages.table.speaking' | translate }}</th>
                    <th>{{ 'languages.table.listening' | translate }}</th>
                    <th>{{ 'languages.table.reading' | translate }}</th>
                    <th>{{ 'languages.table.writing' | translate }}</th>
                    <th>{{ 'languages.table.average' | translate }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngFor="let language of filteredLanguages.slice(0, 5)">
                    <td>
                      <div class="language-radar-name">
                        <span class="flag-small">{{
                          getFlag(language.countries[0])
                        }}</span>
                        {{ language.name }}
                      </div>
                    </td>
                    <td>{{ language.speaking }}%</td>
                    <td>{{ language.listening }}%</td>
                    <td>{{ language.reading }}%</td>
                    <td>{{ language.writing }}%</td>
                    <td>
                      <strong>{{ calculateAverage(language) }}%</strong>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Language Detail Panel -->
    <div
      *ngIf="selectedLanguage"
      class="detail-panel-overlay"
      (click)="closeDetailPanel()"
    >
      <div class="detail-panel" (click)="$event.stopPropagation()">
        <button class="close-btn" (click)="closeDetailPanel()">×</button>

        <div class="language-detail">
          <div class="detail-header">
            <div class="detail-flag">
              {{ getFlag(selectedLanguage.countries[0]) }}
            </div>
            <div>
              <h2>{{ selectedLanguage.name }}</h2>
              <p class="detail-subtitle">{{ selectedLanguage.nativeName }}</p>
            </div>
            <div class="detail-actions-top">
              <button class="btn" (click)="toggleFavorite(selectedLanguage.id)">
                {{ selectedLanguage.favorite ? '★' : '☆' }}
              </button>
              <span
                class="proficiency-badge"
                [class]="selectedLanguage.proficiency"
              >
                {{ getProficiencyLabel(selectedLanguage.proficiency) }} ({{
                  selectedLanguage.level
                }})
              </span>
            </div>
          </div>

          <div class="detail-content">
            <div class="detail-stats">
              <div class="stat">
                <div class="stat-label">
                  {{ 'languages.detail.experience' | translate }}
                </div>
                <div class="stat-value">
                  {{ selectedLanguage.yearsOfExperience }}
                  {{ 'languages.detail.years' | translate }}
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'languages.detail.lastUsed' | translate }}
                </div>
                <div class="stat-value">
                  {{ formatDate(selectedLanguage.lastUsed) }}
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">
                  {{ 'languages.detail.status' | translate }}
                </div>
                <div class="stat-value">
                  {{ getLearningStatusLabel(selectedLanguage.learningStatus) }}
                </div>
              </div>
              <div class="stat" *ngIf="selectedLanguage.certified">
                <div class="stat-label">
                  {{ 'languages.detail.certification' | translate }}
                </div>
                <div class="stat-value">
                  {{ selectedLanguage.certificateName }}
                </div>
              </div>
            </div>

            <!-- Skills Chart -->
            <div class="skills-chart">
              <h3>{{ 'languages.detail.skills' | translate }}</h3>
              <div class="skills-bars">
                <div class="skill-detail-bar">
                  <div class="skill-info">
                    <span class="skill-name">{{
                      'languages.skills.speaking' | translate
                    }}</span>
                    <span class="skill-value"
                      >{{ selectedLanguage.speaking }}%</span
                    >
                  </div>
                  <div class="skill-bar-large">
                    <div
                      class="fill-large"
                      [style.width.%]="selectedLanguage.speaking"
                    ></div>
                  </div>
                </div>
                <div class="skill-detail-bar">
                  <div class="skill-info">
                    <span class="skill-name">{{
                      'languages.skills.listening' | translate
                    }}</span>
                    <span class="skill-value"
                      >{{ selectedLanguage.listening }}%</span
                    >
                  </div>
                  <div class="skill-bar-large">
                    <div
                      class="fill-large"
                      [style.width.%]="selectedLanguage.listening"
                    ></div>
                  </div>
                </div>
                <div class="skill-detail-bar">
                  <div class="skill-info">
                    <span class="skill-name">{{
                      'languages.skills.reading' | translate
                    }}</span>
                    <span class="skill-value"
                      >{{ selectedLanguage.reading }}%</span
                    >
                  </div>
                  <div class="skill-bar-large">
                    <div
                      class="fill-large"
                      [style.width.%]="selectedLanguage.reading"
                    ></div>
                  </div>
                </div>
                <div class="skill-detail-bar">
                  <div class="skill-info">
                    <span class="skill-name">{{
                      'languages.skills.writing' | translate
                    }}</span>
                    <span class="skill-value"
                      >{{ selectedLanguage.writing }}%</span
                    >
                  </div>
                  <div class="skill-bar-large">
                    <div
                      class="fill-large"
                      [style.width.%]="selectedLanguage.writing"
                    ></div>
                  </div>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h3>{{ 'languages.detail.countries' | translate }}</h3>
              <div class="countries-list">
                <span
                  *ngFor="let country of selectedLanguage.countries"
                  class="country-tag-large"
                >
                  {{ getFlag(country) }} {{ country }}
                </span>
              </div>
            </div>

            <div class="detail-section">
              <h3>{{ 'languages.detail.tags' | translate }}</h3>
              <div class="tags-list">
                <span *ngFor="let tag of selectedLanguage.tags" class="tag">
                  {{ tag }}
                </span>
              </div>
            </div>

            <div class="detail-section" *ngIf="selectedLanguage.learningGoal">
              <h3>{{ 'languages.detail.learningGoal' | translate }}</h3>
              <div class="learning-goal">
                <p>{{ selectedLanguage.learningGoal }}</p>
                <div class="goal-date" *ngIf="selectedLanguage.nextGoalDate">
                  <strong
                    >{{ 'languages.detail.targetDate' | translate }}:</strong
                  >
                  {{ formatDate(selectedLanguage.nextGoalDate) }}
                </div>
              </div>
            </div>

            <div class="detail-actions">
              <button
                class="btn-primary"
                (click)="practiceLanguage(selectedLanguage)"
              >
                🗣️ {{ 'languages.actions.practiceNow' | translate }}
              </button>
              <button
                class="btn"
                (click)="updateAllSkills(selectedLanguage, 5)"
              >
                +5% {{ 'languages.actions.allSkills' | translate }}
              </button>
              <button class="btn" (click)="editLanguage(selectedLanguage)">
                ✏️ {{ 'languages.actions.editLanguage' | translate }}
              </button>
              <button
                class="btn-danger"
                (click)="deleteLanguage(selectedLanguage)"
              >
                🗑️ {{ 'languages.actions.delete' | translate }}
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
        (click)="addNewLanguage()"
        title="{{ 'languages.quickActions.newLanguage' | translate }}"
      >
        <span>+</span>
      </button>
      <button
        class="action-btn"
        (click)="practiceRandom()"
        title="{{ 'languages.quickActions.randomPractice' | translate }}"
      >
        <span>🎲</span>
      </button>
      <button
        class="action-btn"
        (click)="exportLanguages()"
        title="{{ 'languages.quickActions.export' | translate }}"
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
      .languages-header {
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
      .languages-container {
        display: grid;
        grid-template-columns: 320px 1fr;
        gap: 1.5rem;
        padding: 1.5rem;
        min-height: calc(100vh - 180px);
      }

      @media (max-width: 1024px) {
        .languages-container {
          grid-template-columns: 1fr;
        }
      }

      /* Sidebar */
      .languages-sidebar {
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

      .countries-cloud {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .country-tag {
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        font-size: 0.75rem;
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .country-tag:hover,
      .country-tag.active {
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

      /* Overall Progress */
      .overall-progress {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
      }

      .progress-circle {
        position: relative;
      }

      .progress-stats {
        width: 100%;
      }

      .progress-stat {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 0.5rem;
      }

      .progress-stat span {
        font-size: 0.75rem;
        color: var(--text);
        min-width: 120px;
      }

      .mini-bar {
        flex: 1;
        height: 4px;
        background: var(--btn-primary-border);
        border-radius: 2px;
        overflow: hidden;
      }

      .mini-fill {
        height: 100%;
        background: var(--header-grad);
      }

      /* Main Area */
      .languages-main {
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

      /* Languages Grid */
      .languages-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
        gap: 1rem;
        padding: 1.5rem;
      }

      .language-card {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        overflow: hidden;
        transition: all 0.3s ease;
        cursor: pointer;
      }

      .language-card.native {
        border-left: 4px solid #10b981;
      }

      .language-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
      }

      .card-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 0.75rem 1rem;
        background: var(--header-grad);
        color: white;
      }

      .language-flag {
        font-size: 1.5rem;
      }

      .card-actions {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .favorite-btn {
        background: transparent;
        border: none;
        color: white;
        cursor: pointer;
        font-size: 1.25rem;
      }

      .certified-badge {
        font-size: 1rem;
      }

      .card-body {
        padding: 1rem;
      }

      .language-card h3 {
        margin: 0 0 0.25rem 0;
        font-size: 1.25rem;
        color: var(--text);
      }

      .language-native {
        margin: 0 0 1rem 0;
        font-size: 0.875rem;
        color: var(--muted);
      }

      .proficiency-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
        margin-bottom: 1rem;
      }

      .proficiency-badge.beginner {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
      .proficiency-badge.intermediate {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .proficiency-badge.advanced {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
      .proficiency-badge.fluent {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .proficiency-badge.native {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }

      .skill-bars {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-bottom: 1rem;
      }

      .skill-bar {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .skill-label {
        font-size: 0.75rem;
        color: var(--text);
      }

      .bar-container {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .bar {
        flex: 1;
        height: 6px;
        background: var(--btn-primary-border);
        border-radius: 3px;
        overflow: hidden;
      }

      .fill {
        height: 100%;
        background: var(--header-grad);
      }

      .skill-value {
        font-size: 0.75rem;
        font-weight: 600;
        color: var(--text);
        min-width: 35px;
      }

      .language-meta {
        display: flex;
        gap: 1rem;
        margin-bottom: 1rem;
      }

      .meta-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        font-size: 0.75rem;
        color: var(--muted);
      }

      .language-tags {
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
      .languages-table {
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

      .language-title {
        display: flex;
        align-items: center;
        gap: 0.75rem;
      }

      .language-flag-small {
        font-size: 1.25rem;
      }

      .language-title strong {
        display: block;
        margin-bottom: 0.25rem;
      }

      .language-title small {
        font-size: 0.875rem;
        color: var(--muted);
        display: block;
      }

      .level-badge {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .level-badge.beginner {
        background: rgba(239, 68, 68, 0.1);
        color: #ef4444;
      }
      .level-badge.intermediate {
        background: rgba(245, 158, 11, 0.1);
        color: #f59e0b;
      }
      .level-badge.advanced {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
      .level-badge.fluent {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .level-badge.native {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
      }

      .skill-cell {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .skill-bar-small {
        width: 60px;
        height: 4px;
        background: var(--btn-primary-border);
        border-radius: 2px;
        overflow: hidden;
      }

      .fill-small {
        height: 100%;
        background: var(--header-grad);
      }

      .status-badge {
        padding: 0.25rem 0.5rem;
        border-radius: 0.75rem;
        font-size: 0.75rem;
        font-weight: 500;
      }

      .status-badge.learning {
        background: rgba(59, 130, 246, 0.1);
        color: #3b82f6;
      }
      .status-badge.maintaining {
        background: rgba(16, 185, 129, 0.1);
        color: #10b981;
      }
      .status-badge.paused {
        background: rgba(107, 114, 128, 0.1);
        color: #6b7280;
      }
      .status-badge.planning {
        background: rgba(139, 92, 246, 0.1);
        color: #8b5cf6;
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

      /* Radar View */
      .languages-radar {
        padding: 1.5rem;
      }

      .radar-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1.5rem;
        flex-wrap: wrap;
        gap: 1rem;
      }

      .radar-header h3 {
        margin: 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .radar-legend {
        display: flex;
        flex-wrap: wrap;
        gap: 1rem;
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

      .radar-chart {
        position: relative;
        height: 300px;
        display: flex;
        align-items: center;
        justify-content: center;
        margin-bottom: 2rem;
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
        transform: rotate(72deg);
      }
      .grid-line:nth-child(7) {
        transform: rotate(144deg);
      }
      .grid-line:nth-child(8) {
        transform: rotate(216deg);
      }
      .grid-line:nth-child(9) {
        transform: rotate(288deg);
      }

      .radar-labels {
        position: absolute;
        width: 250px;
        height: 250px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
      }

      .radar-labels span {
        position: absolute;
        font-size: 0.75rem;
        color: var(--text);
      }

      .radar-labels span:nth-child(1) {
        top: 0;
        left: 50%;
        transform: translateX(-50%);
      }
      .radar-labels span:nth-child(2) {
        top: 25%;
        right: 10%;
      }
      .radar-labels span:nth-child(3) {
        bottom: 25%;
        right: 10%;
      }
      .radar-labels span:nth-child(4) {
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
      }
      .radar-labels span:nth-child(5) {
        bottom: 25%;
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

      .radar-table {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
        overflow-x: auto;
      }

      .radar-table table {
        width: 100%;
      }

      .language-radar-name {
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }

      .flag-small {
        font-size: 1rem;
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

      .language-detail {
        padding: 2rem;
      }

      .detail-header {
        display: flex;
        align-items: center;
        gap: 1rem;
        margin-bottom: 2rem;
      }

      .detail-flag {
        font-size: 2rem;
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

      /* Skills Chart in Detail */
      .skills-chart {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1.5rem;
      }

      .skills-chart h3 {
        margin: 0 0 1rem 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .skills-bars {
        display: flex;
        flex-direction: column;
        gap: 1rem;
      }

      .skill-detail-bar {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
      }

      .skill-info {
        display: flex;
        justify-content: space-between;
        align-items: center;
      }

      .skill-name {
        font-size: 0.875rem;
        color: var(--text);
      }

      .skill-value {
        font-size: 0.875rem;
        font-weight: 600;
        color: var(--text);
      }

      .skill-bar-large {
        height: 8px;
        background: var(--btn-primary-border);
        border-radius: 4px;
        overflow: hidden;
      }

      .fill-large {
        height: 100%;
        background: var(--header-grad);
      }

      .detail-section h3 {
        margin: 0 0 0.75rem 0;
        font-size: 1.125rem;
        color: var(--text);
      }

      .countries-list,
      .tags-list {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .country-tag-large {
        padding: 0.5rem 0.75rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.5rem;
        font-size: 0.875rem;
      }

      .tag {
        padding: 0.25rem 0.5rem;
        background: var(--btn-bg);
        color: var(--text);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        font-size: 0.875rem;
      }

      .learning-goal {
        background: var(--btn-bg);
        border: 1px solid var(--btn-primary-border);
        border-radius: 0.75rem;
        padding: 1rem;
      }

      .learning-goal p {
        margin: 0 0 0.5rem 0;
        color: var(--text);
      }

      .goal-date {
        font-size: 0.875rem;
        color: var(--muted);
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
        .languages-container {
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

        .languages-grid {
          grid-template-columns: 1fr;
        }

        .radar-header {
          flex-direction: column;
          align-items: flex-start;
        }

        .radar-legend {
          width: 100%;
          justify-content: flex-start;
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
export class LanguagesComponent implements OnInit, OnDestroy {
  // Datos de ejemplo
  languages: Language[] = [
    {
      id: '1',
      name: 'Español',
      nativeName: 'Español',
      code: 'es',
      proficiency: 'native',
      level: 'Native',
      speaking: 100,
      listening: 100,
      reading: 100,
      writing: 95,
      favorite: true,
      learningStatus: 'maintaining',
      yearsOfExperience: 30,
      lastUsed: new Date('2024-02-20'),
      certified: false,
      tags: ['nativo', 'latin', 'cultura'],
      countries: ['España', 'México', 'Argentina', 'Colombia'],
    },
    {
      id: '2',
      name: 'Inglés',
      nativeName: 'English',
      code: 'en',
      proficiency: 'fluent',
      level: 'C1',
      speaking: 85,
      listening: 90,
      reading: 95,
      writing: 80,
      favorite: true,
      learningStatus: 'maintaining',
      yearsOfExperience: 15,
      lastUsed: new Date('2024-02-20'),
      certified: true,
      certificateName: 'TOEFL iBT',
      certificateDate: new Date('2020-05-15'),
      tags: ['negocios', 'tecnología', 'académico'],
      countries: ['Estados Unidos', 'Reino Unido', 'Canadá', 'Australia'],
    },
    {
      id: '3',
      name: 'Francés',
      nativeName: 'Français',
      code: 'fr',
      proficiency: 'intermediate',
      level: 'B1',
      speaking: 65,
      listening: 70,
      reading: 75,
      writing: 60,
      favorite: false,
      learningStatus: 'learning',
      yearsOfExperience: 3,
      lastUsed: new Date('2024-02-18'),
      certified: false,
      tags: ['romance', 'cultura', 'turismo'],
      countries: ['Francia', 'Canadá', 'Bélgica', 'Suiza'],
      learningGoal: 'Alcanzar nivel B2 para trabajo',
      nextGoalDate: new Date('2024-12-31'),
    },
    {
      id: '4',
      name: 'Alemán',
      nativeName: 'Deutsch',
      code: 'de',
      proficiency: 'beginner',
      level: 'A2',
      speaking: 40,
      listening: 45,
      reading: 50,
      writing: 35,
      favorite: false,
      learningStatus: 'learning',
      yearsOfExperience: 1,
      lastUsed: new Date('2024-02-15'),
      certified: false,
      tags: ['europeo', 'negocios', 'ingeniería'],
      countries: ['Alemania', 'Austria', 'Suiza'],
    },
    {
      id: '5',
      name: 'Japonés',
      nativeName: '日本語',
      code: 'ja',
      proficiency: 'beginner',
      level: 'A1',
      speaking: 30,
      listening: 25,
      reading: 20,
      writing: 15,
      favorite: true,
      learningStatus: 'planning',
      yearsOfExperience: 0.5,
      lastUsed: new Date('2024-02-10'),
      certified: false,
      tags: ['asia', 'cultura', 'anime'],
      countries: ['Japón'],
    },
    {
      id: '6',
      name: 'Portugués',
      nativeName: 'Português',
      code: 'pt',
      proficiency: 'intermediate',
      level: 'B1',
      speaking: 70,
      listening: 75,
      reading: 80,
      writing: 65,
      favorite: false,
      learningStatus: 'paused',
      yearsOfExperience: 2,
      lastUsed: new Date('2024-01-30'),
      certified: false,
      tags: ['latin', 'brasil', 'turismo'],
      countries: ['Portugal', 'Brasil', 'Angola'],
    },
  ];

  // Estado del componente
  searchQuery = '';
  filteredLanguages: Language[] = [];
  selectedLanguage: Language | null = null;
  viewMode: 'grid' | 'list' | 'radar' = 'grid';

  // Filtros
  proficiencies = [
    { id: 'all', label: 'Todos' },
    { id: 'beginner', label: 'Principiante' },
    { id: 'intermediate', label: 'Intermedio' },
    { id: 'advanced', label: 'Avanzado' },
    { id: 'fluent', label: 'Fluido' },
    { id: 'native', label: 'Nativo' },
  ];

  learningStatuses = [
    { id: 'all', label: 'Todos' },
    { id: 'learning', label: 'Aprendiendo' },
    { id: 'maintaining', label: 'Manteniendo' },
    { id: 'paused', label: 'En Pausa' },
    { id: 'planning', label: 'Planificando' },
  ];

  activeProficiency = 'all';
  activeLearningStatus = 'all';
  certificationFilter = 'all';
  selectedCountry: string | null = null;
  showFavoritesOnly = false;
  showActiveOnly = false;

  // Stats
  totalLanguages = 0;
  averageProficiency = '';
  certifiedLanguages = 0;
  activeLanguages = 0;
  totalCountries = 0;
  overallProgress = 0;
  averageSpeaking = 0;
  averageListening = 0;
  averageReading = 0;
  averageWriting = 0;

  // Countries cloud
  topCountries: { name: string; count: number }[] = [];

  // Radar chart data
  radarCircles = [1, 2, 3, 4, 5];
  radarLines = [1, 2, 3, 4, 5];

  // Colors for radar chart
  languageColors = ['#6366F1', '#10B981', '#F59E0B', '#3B82F6', '#8B5CF6'];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.calculateStats();
    this.filteredLanguages = [...this.languages];
    this.calculateTopCountries();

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
    this.totalLanguages = this.languages.length;

    // Calcular nivel promedio
    const proficiencyLevels = {
      beginner: 1,
      intermediate: 2,
      advanced: 3,
      fluent: 4,
      native: 5,
    };
    const avgProficiency =
      this.languages.reduce(
        (sum, lang) => sum + proficiencyLevels[lang.proficiency],
        0,
      ) / this.totalLanguages;
    this.averageProficiency = this.getProficiencyLabelByLevel(
      Math.round(avgProficiency),
    );

    this.certifiedLanguages = this.languages.filter(
      (lang) => lang.certified,
    ).length;
    this.activeLanguages = this.languages.filter(
      (lang) =>
        lang.learningStatus === 'learning' ||
        lang.learningStatus === 'maintaining',
    ).length;

    // Países únicos
    const uniqueCountries = new Set(
      this.languages.flatMap((lang) => lang.countries),
    );
    this.totalCountries = uniqueCountries.size;

    // Progresos promedio
    this.averageSpeaking = Math.round(
      this.languages.reduce((sum, lang) => sum + lang.speaking, 0) /
        this.totalLanguages,
    );
    this.averageListening = Math.round(
      this.languages.reduce((sum, lang) => sum + lang.listening, 0) /
        this.totalLanguages,
    );
    this.averageReading = Math.round(
      this.languages.reduce((sum, lang) => sum + lang.reading, 0) /
        this.totalLanguages,
    );
    this.averageWriting = Math.round(
      this.languages.reduce((sum, lang) => sum + lang.writing, 0) /
        this.totalLanguages,
    );

    this.overallProgress = Math.round(
      (this.averageSpeaking +
        this.averageListening +
        this.averageReading +
        this.averageWriting) /
        4,
    );
  }

  calculateTopCountries() {
    const countryMap = new Map<string, number>();

    this.languages.forEach((language) => {
      language.countries.forEach((country) => {
        countryMap.set(country, (countryMap.get(country) || 0) + 1);
      });
    });

    this.topCountries = Array.from(countryMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);
  }

  // Métodos de filtrado
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  applyFilters() {
    let filtered = [...this.languages];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (language) =>
          language.name.toLowerCase().includes(query) ||
          language.nativeName.toLowerCase().includes(query) ||
          language.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          language.countries.some((country) =>
            country.toLowerCase().includes(query),
          ),
      );
    }

    // Filtro por dominio
    if (this.activeProficiency !== 'all') {
      filtered = filtered.filter(
        (language) => language.proficiency === this.activeProficiency,
      );
    }

    // Filtro por estado de aprendizaje
    if (this.activeLearningStatus !== 'all') {
      filtered = filtered.filter(
        (language) => language.learningStatus === this.activeLearningStatus,
      );
    }

    // Filtro por certificación
    if (this.certificationFilter === 'certified') {
      filtered = filtered.filter((language) => language.certified);
    } else if (this.certificationFilter === 'uncertified') {
      filtered = filtered.filter((language) => !language.certified);
    }

    // Filtro por país
    if (this.selectedCountry) {
      filtered = filtered.filter((language) =>
        language.countries.some((country) =>
          country.toLowerCase().includes(this.selectedCountry!.toLowerCase()),
        ),
      );
    }

    // Filtro por favoritos
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((language) => language.favorite);
    }

    // Filtro por activos
    if (this.showActiveOnly) {
      filtered = filtered.filter(
        (language) =>
          language.learningStatus === 'learning' ||
          language.learningStatus === 'maintaining',
      );
    }

    this.filteredLanguages = filtered;
  }

  filterByProficiency(proficiency: string) {
    this.activeProficiency = proficiency;
    this.applyFilters();
  }

  filterByLearningStatus(status: string) {
    this.activeLearningStatus = status;
    this.applyFilters();
  }

  filterByCountry(country: string) {
    this.selectedCountry = this.selectedCountry === country ? null : country;
    this.applyFilters();
  }

  clearAllFilters() {
    this.searchQuery = '';
    this.activeProficiency = 'all';
    this.activeLearningStatus = 'all';
    this.certificationFilter = 'all';
    this.selectedCountry = null;
    this.showFavoritesOnly = false;
    this.showActiveOnly = false;
    this.applyFilters();
  }

  // Métodos de utilidad
  getFlag(country: string): string {
    const flags: Record<string, string> = {
      España: '🇪🇸',
      México: '🇲🇽',
      Argentina: '🇦🇷',
      Colombia: '🇨🇴',
      'Estados Unidos': '🇺🇸',
      'Reino Unido': '🇬🇧',
      Canadá: '🇨🇦',
      Australia: '🇦🇺',
      Francia: '🇫🇷',
      Bélgica: '🇧🇪',
      Suiza: '🇨🇭',
      Alemania: '🇩🇪',
      Austria: '🇦🇹',
      Japón: '🇯🇵',
      Portugal: '🇵🇹',
      Brasil: '🇧🇷',
      Angola: '🇦🇴',
    };
    return flags[country] || '🏳️';
  }

  getProficiencyLabel(proficiency: string): string {
    const labels: Record<string, string> = {
      beginner: 'Principiante',
      intermediate: 'Intermedio',
      advanced: 'Avanzado',
      fluent: 'Fluido',
      native: 'Nativo',
    };
    return labels[proficiency] || proficiency;
  }

  getProficiencyLabelByLevel(level: number): string {
    const labels: Record<number, string> = {
      1: 'Principiante',
      2: 'Intermedio',
      3: 'Avanzado',
      4: 'Fluido',
      5: 'Nativo',
    };
    return labels[level] || 'Desconocido';
  }

  getLearningStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      learning: 'Aprendiendo',
      maintaining: 'Manteniendo',
      paused: 'En Pausa',
      planning: 'Planificando',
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

  getLanguageColor(language: Language, opacity = 1): string {
    const index = this.filteredLanguages.findIndex((l) => l.id === language.id);
    const color = this.languageColors[index % this.languageColors.length];

    if (opacity === 1) return color;

    const rgb = this.hexToRgb(color);
    return `rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${opacity})`;
  }

  hexToRgb(hex: string): { r: number; g: number; b: number } {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : { r: 99, g: 102, b: 241 };
  }

  getRadarPoints(language: Language): string {
    const skills = [
      language.speaking,
      language.listening,
      language.reading,
      language.writing,
      (language.speaking +
        language.listening +
        language.reading +
        language.writing) /
        4,
    ];

    const centerX = 50;
    const centerY = 50;
    const radius = 40;
    const angleStep = (2 * Math.PI) / skills.length;

    let points = '';

    skills.forEach((value, index) => {
      const angle = index * angleStep - Math.PI / 2;
      const r = radius * (value / 100);
      const x = centerX + r * Math.cos(angle);
      const y = centerY + r * Math.sin(angle);
      points += `${x},${y} `;
    });

    return points.trim();
  }

  calculateAverage(language: Language): number {
    return Math.round(
      (language.speaking +
        language.listening +
        language.reading +
        language.writing) /
        4,
    );
  }

  // Métodos de interacción
  selectLanguage(language: Language) {
    this.selectedLanguage = language;
  }

  closeDetailPanel() {
    this.selectedLanguage = null;
  }

  toggleFavorite(languageId: string) {
    const language = this.languages.find((l) => l.id === languageId);
    if (language) {
      language.favorite = !language.favorite;
      this.applyFilters();
    }
  }

  addNewLanguage() {
    alert('Funcionalidad: Agregar nuevo idioma');
  }

  editLanguage(language: Language) {
    alert(`Editando idioma: ${language.name}`);
  }

  practiceLanguage(language: Language) {
    alert(`Iniciando práctica de ${language.name}...`);
    language.lastUsed = new Date();
    this.applyFilters();
  }

  practiceRandom() {
    const activeLanguages = this.languages.filter(
      (l) =>
        l.learningStatus === 'learning' || l.learningStatus === 'maintaining',
    );
    if (activeLanguages.length > 0) {
      const randomLanguage =
        activeLanguages[Math.floor(Math.random() * activeLanguages.length)];
      this.practiceLanguage(randomLanguage);
    } else {
      alert('No hay idiomas activos para practicar');
    }
  }

  updateProgress(language: Language, skill: string, amount: number) {
    if (skill === 'speaking' && language.speaking < 100) {
      language.speaking = Math.min(100, language.speaking + amount);
    } else if (skill === 'listening' && language.listening < 100) {
      language.listening = Math.min(100, language.listening + amount);
    } else if (skill === 'reading' && language.reading < 100) {
      language.reading = Math.min(100, language.reading + amount);
    } else if (skill === 'writing' && language.writing < 100) {
      language.writing = Math.min(100, language.writing + amount);
    }

    this.calculateStats();
    this.applyFilters();
  }

  updateAllSkills(language: Language, amount: number) {
    language.speaking = Math.min(100, language.speaking + amount);
    language.listening = Math.min(100, language.listening + amount);
    language.reading = Math.min(100, language.reading + amount);
    language.writing = Math.min(100, language.writing + amount);

    this.calculateStats();
    this.applyFilters();
  }

  deleteLanguage(language: Language) {
    if (confirm(`¿Eliminar el idioma "${language.name}"?`)) {
      this.languages = this.languages.filter((l) => l.id !== language.id);
      this.selectedLanguage = null;
      this.calculateStats();
      this.calculateTopCountries();
      this.applyFilters();
    }
  }

  exportLanguages() {
    alert('Exportando idiomas...');
  }
}
