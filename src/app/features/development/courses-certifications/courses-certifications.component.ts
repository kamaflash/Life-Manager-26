import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';

export interface Course {
  id: string;
  title: string;
  provider: string;
  platform: 'coursera' | 'udemy' | 'linkedin' | 'platzi' | 'edx' | 'custom' | 'university';
  category: 'web' | 'mobile' | 'devops' | 'data' | 'ai' | 'cloud' | 'security' | 'soft-skills' | 'other';
  level: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  duration: number; // horas
  progress: number; // 0-100
  status: 'in-progress' | 'completed' | 'planned' | 'paused';
  favorite: boolean;
  tags: string[];
  startDate?: Date;
  endDate?: Date;
  certificateUrl?: string;
  skills: string[];
  description: string;
}

export interface Certification {
  id: string;
  title: string;
  issuer: string;
  type: 'technical' | 'cloud' | 'security' | 'methodology' | 'vendor' | 'university';
  category: 'web' | 'mobile' | 'devops' | 'data' | 'ai' | 'cloud' | 'security' | 'soft-skills' | 'other';
  issueDate: Date;
  expirationDate?: Date;
  credentialId?: string;
  credentialUrl: string;
  favorite: boolean;
  tags: string[];
  skills: string[];
  description: string;
}

@Component({
  selector: 'app-courses-certifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <!-- Header -->
    <div class="courses-header">
      <div class="header-main">
        <div class="header-left">
          <h1>Cursos y Certificaciones</h1>
          <p>Mi aprendizaje continuo y desarrollo profesional</p>
        </div>
        <div class="header-right">
          <div class="search-box">
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (ngModelChange)="onSearchChange()"
              placeholder="Buscar cursos o certificaciones..."
            >
            <span class="search-icon">🔍</span>
          </div>
          <button class="btn-primary" (click)="addNewItem()">
            <span>+ Agregar</span>
          </button>
        </div>
      </div>

      <!-- Stats -->
      <div class="stats-bar">
        <div class="stat-item">
          <div class="stat-value">{{ totalCourses }}</div>
          <div class="stat-label">Cursos</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ totalCertifications }}</div>
          <div class="stat-label">Certificaciones</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ completedCourses }}</div>
          <div class="stat-label">Completados</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ inProgressCourses }}</div>
          <div class="stat-label">En Progreso</div>
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="courses-container">
      <!-- Sidebar -->
      <div class="courses-sidebar">
        <div class="sidebar-section">
          <div class="tab-switcher">
            <button
              [class.active]="activeTab === 'courses'"
              (click)="activeTab = 'courses'"
            >
              📚 Cursos
            </button>
            <button
              [class.active]="activeTab === 'certifications'"
              (click)="activeTab = 'certifications'"
            >
              🏆 Certificaciones
            </button>
          </div>
        </div>

        <div class="sidebar-section">
          <h3>Filtros</h3>

          <!-- Course Filters -->
          <div *ngIf="activeTab === 'courses'">
            <div class="filter-group">
              <label>Categoría</label>
              <div class="filter-options">
                <button
                  *ngFor="let category of courseCategories"
                  [class.active]="activeCourseCategory === category.id"
                  (click)="filterCoursesByCategory(category.id)"
                >
                  {{ category.label }}
                </button>
              </div>
            </div>

            <div class="filter-group">
              <label>Nivel</label>
              <div class="filter-options">
                <button
                  *ngFor="let level of levels"
                  [class.active]="activeCourseLevel === level.id"
                  (click)="filterCoursesByLevel(level.id)"
                >
                  {{ level.label }}
                </button>
              </div>
            </div>

            <div class="filter-group">
              <label>Estado</label>
              <div class="filter-options">
                <button
                  *ngFor="let status of courseStatuses"
                  [class.active]="activeCourseStatus === status.id"
                  (click)="filterCoursesByStatus(status.id)"
                >
                  {{ status.label }}
                </button>
              </div>
            </div>
          </div>

          <!-- Certification Filters -->
          <div *ngIf="activeTab === 'certifications'">
            <div class="filter-group">
              <label>Tipo</label>
              <div class="filter-options">
                <button
                  *ngFor="let type of certificationTypes"
                  [class.active]="activeCertType === type.id"
                  (click)="filterCertsByType(type.id)"
                >
                  {{ type.label }}
                </button>
              </div>
            </div>

            <div class="filter-group">
              <label>Categoría</label>
              <div class="filter-options">
                <button
                  *ngFor="let category of certCategories"
                  [class.active]="activeCertCategory === category.id"
                  (click)="filterCertsByCategory(category.id)"
                >
                  {{ category.label }}
                </button>
              </div>
            </div>
          </div>

          <!-- Common Filters -->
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

          <button class="btn-small clear-btn" (click)="clearAllFilters()">
            Limpiar Filtros
          </button>
        </div>

        <!-- Skill Cloud -->
        <div class="sidebar-section">
          <h3>Habilidades</h3>
          <div class="skill-cloud">
            <span
              *ngFor="let skill of topSkills"
              class="skill-tag"
              [class.highlight]="selectedSkill === skill.name"
              (click)="filterBySkill(skill.name)"
            >
              {{ skill.name }} ({{ skill.count }})
            </span>
          </div>
        </div>
      </div>

      <!-- Main Area -->
      <div class="courses-main">
        <!-- Courses Tab -->
        <div *ngIf="activeTab === 'courses'" class="tab-content">
          <div class="list-header">
            <h2>Mis Cursos ({{ filteredCourses.length }})</h2>
            <div class="view-controls">
              <button [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'">◼</button>
              <button [class.active]="viewMode === 'list'" (click)="viewMode = 'list'">☰</button>
              <button [class.active]="viewMode === 'timeline'" (click)="viewMode = 'timeline'">📅</button>
            </div>
          </div>

          <!-- Grid View -->
          <div *ngIf="viewMode === 'grid'" class="courses-grid">
            <div
              *ngFor="let course of filteredCourses"
              class="course-card"
              [class.completed]="course.status === 'completed'"
            >
              <div class="card-header">
                <span class="platform-badge">{{ getPlatformIcon(course.platform) }}</span>
                <span class="level-badge">{{ getLevelLabel(course.level) }}</span>
                <button
                  class="favorite-btn"
                  (click)="toggleFavoriteCourse(course.id); $event.stopPropagation()"
                >
                  {{ course.favorite ? '★' : '☆' }}
                </button>
              </div>

              <div class="card-body" (click)="selectCourse(course)">
                <div class="progress-container">
                  <div class="progress-bar">
                    <div
                      class="progress-fill"
                      [style.width.%]="course.progress"
                    ></div>
                  </div>
                  <span class="progress-text">{{ course.progress }}%</span>
                </div>

                <h3>{{ course.title }}</h3>
                <p class="provider">{{ course.provider }}</p>

                <div class="course-meta">
                  <span>⏱️ {{ course.duration }}h</span>
                  <span>📅 {{ course.startDate ? formatDate(course.startDate) : 'No iniciado' }}</span>
                </div>

                <div class="skill-tags">
                  <span *ngFor="let skill of course.skills.slice(0, 3)" class="skill-tag-small">
                    {{ skill }}
                  </span>
                  <span *ngIf="course.skills.length > 3" class="skill-tag-small">
                    +{{ course.skills.length - 3 }}
                  </span>
                </div>
              </div>

              <div class="card-footer">
                <button
                  class="btn-small"
                  [class.completed-btn]="course.status === 'completed'"
                  [class.in-progress-btn]="course.status === 'in-progress'"
                  [class.planned-btn]="course.status === 'planned'"
                >
                  {{ getStatusLabel(course.status) }}
                </button>
                <div class="card-actions">
                  <button class="icon-btn" (click)="viewCertificate(course); $event.stopPropagation()" title="Certificado">
                    📄
                  </button>
                  <button class="icon-btn" (click)="editCourse(course); $event.stopPropagation()" title="Editar">
                    ✏️
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- List View -->
          <div *ngIf="viewMode === 'list'" class="courses-table">
            <table>
              <thead>
                <tr>
                  <th>Curso</th>
                  <th>Plataforma</th>
                  <th>Nivel</th>
                  <th>Progreso</th>
                  <th>Duración</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let course of filteredCourses">
                  <td>
                    <div class="course-title">
                      <span class="course-icon">{{ getPlatformIcon(course.platform) }}</span>
                      <div>
                        <strong>{{ course.title }}</strong>
                        <small>{{ course.provider }}</small>
                      </div>
                    </div>
                  </td>
                  <td>{{ getPlatformLabel(course.platform) }}</td>
                  <td><span class="badge">{{ getLevelLabel(course.level) }}</span></td>
                  <td>
                    <div class="progress-container-small">
                      <div class="progress-bar-small">
                        <div
                          class="progress-fill-small"
                          [style.width.%]="course.progress"
                        ></div>
                      </div>
                      <span>{{ course.progress }}%</span>
                    </div>
                  </td>
                  <td>{{ course.duration }}h</td>
                  <td>
                    <span class="status-badge" [class]="course.status">
                      {{ getStatusLabel(course.status) }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button class="icon-btn-small" (click)="toggleFavoriteCourse(course.id)" title="Favorito">
                        {{ course.favorite ? '★' : '☆' }}
                      </button>
                      <button class="icon-btn-small" (click)="selectCourse(course)" title="Ver">
                        👁️
                      </button>
                      <button class="icon-btn-small" (click)="viewCertificate(course)" title="Certificado">
                        📄
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <!-- Timeline View -->
          <div *ngIf="viewMode === 'timeline'" class="courses-timeline">
            <div class="timeline">
              <div *ngFor="let course of filteredCourses" class="timeline-item">
                <div class="timeline-date">
                  {{ course.startDate ? formatMonthYear(course.startDate) : 'Próximamente' }}
                </div>
                <div class="timeline-content">
                  <div class="timeline-card">
                    <div class="timeline-header">
                      <h4>{{ course.title }}</h4>
                      <span class="platform-badge">{{ getPlatformLabel(course.platform) }}</span>
                    </div>
                    <p class="timeline-description">{{ course.description.substring(0, 100) }}...</p>
                    <div class="timeline-footer">
                      <span class="status-badge" [class]="course.status">
                        {{ getStatusLabel(course.status) }}
                      </span>
                      <button class="btn-small" (click)="selectCourse(course)">Ver Detalles</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Certifications Tab -->
        <div *ngIf="activeTab === 'certifications'" class="tab-content">
          <div class="list-header">
            <h2>Mis Certificaciones ({{ filteredCertifications.length }})</h2>
            <div class="view-controls">
              <button [class.active]="viewMode === 'grid'" (click)="viewMode = 'grid'">◼</button>
              <button [class.active]="viewMode === 'list'" (click)="viewMode = 'list'">☰</button>
            </div>
          </div>

          <!-- Grid View for Certifications -->
          <div *ngIf="viewMode === 'grid'" class="certifications-grid">
            <div
              *ngFor="let cert of filteredCertifications"
              class="cert-card"
              [class.expired]="isCertExpired(cert)"
            >
              <div class="card-header">
                <span class="issuer-badge">{{ getIssuerIcon(cert.issuer) }}</span>
                <span class="type-badge">{{ getCertTypeLabel(cert.type) }}</span>
                <button
                  class="favorite-btn"
                  (click)="toggleFavoriteCertification(cert.id); $event.stopPropagation()"
                >
                  {{ cert.favorite ? '★' : '☆' }}
                </button>
              </div>

              <div class="card-body" (click)="selectCertification(cert)">
                <h3>{{ cert.title }}</h3>
                <p class="issuer">{{ cert.issuer }}</p>

                <div class="cert-meta">
                  <div class="meta-item">
                    <strong>Emitida:</strong>
                    <span>{{ formatDate(cert.issueDate) }}</span>
                  </div>
                  <div class="meta-item" *ngIf="cert.expirationDate">
                    <strong>Expira:</strong>
                    <span [class.expiring]="isExpiringSoon(cert)">
                      {{ formatDate(cert.expirationDate) }}
                    </span>
                  </div>
                  <div class="meta-item" *ngIf="cert.credentialId">
                    <strong>ID:</strong>
                    <span class="credential-id">{{ cert.credentialId }}</span>
                  </div>
                </div>

                <div class="skill-tags">
                  <span *ngFor="let skill of cert.skills.slice(0, 4)" class="skill-tag-small">
                    {{ skill }}
                  </span>
                </div>
              </div>

              <div class="card-footer">
                <button
                  class="btn-small"
                  [class.expired-btn]="isCertExpired(cert)"
                  [class.expiring-btn]="isExpiringSoon(cert)"
                >
                  {{ getCertStatus(cert) }}
                </button>
                <div class="card-actions">
                  <button class="icon-btn" (click)="viewCredential(cert); $event.stopPropagation()" title="Ver Credencial">
                    🔗
                  </button>
                  <button class="icon-btn" (click)="shareCertification(cert); $event.stopPropagation()" title="Compartir">
                    📤
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- List View for Certifications -->
          <div *ngIf="viewMode === 'list'" class="certifications-table">
            <table>
              <thead>
                <tr>
                  <th>Certificación</th>
                  <th>Emisor</th>
                  <th>Tipo</th>
                  <th>Emisión</th>
                  <th>Expiración</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let cert of filteredCertifications" [class.expired-row]="isCertExpired(cert)">
                  <td>
                    <div class="cert-title">
                      <span class="cert-icon">{{ getIssuerIcon(cert.issuer) }}</span>
                      <div>
                        <strong>{{ cert.title }}</strong>
                        <small *ngIf="cert.credentialId">ID: {{ cert.credentialId }}</small>
                      </div>
                    </div>
                  </td>
                  <td>{{ cert.issuer }}</td>
                  <td><span class="badge">{{ getCertTypeLabel(cert.type) }}</span></td>
                  <td>{{ formatDate(cert.issueDate) }}</td>
                  <td>
                    <span [class.expiring]="isExpiringSoon(cert)" [class.expired]="isCertExpired(cert)">
                      {{ cert.expirationDate ? formatDate(cert.expirationDate) : 'No expira' }}
                    </span>
                  </td>
                  <td>
                    <span class="status-badge" [class]="getCertStatus(cert)">
                      {{ getCertStatus(cert) }}
                    </span>
                  </td>
                  <td>
                    <div class="action-buttons">
                      <button class="icon-btn-small" (click)="viewCredential(cert)" title="Ver Credencial">
                        🔗
                      </button>
                      <button class="icon-btn-small" (click)="shareCertification(cert)" title="Compartir">
                        📤
                      </button>
                      <button class="icon-btn-small" (click)="selectCertification(cert)" title="Ver">
                        👁️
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

    <!-- Detail Panel -->
    <div *ngIf="selectedCourse || selectedCertification" class="detail-panel-overlay" (click)="closeDetailPanel()">
      <div class="detail-panel" (click)="$event.stopPropagation()">
        <button class="close-btn" (click)="closeDetailPanel()">×</button>

        <div *ngIf="selectedCourse" class="course-detail">
          <div class="detail-header">
            <div class="detail-icon">{{ getPlatformIcon(selectedCourse.platform) }}</div>
            <div>
              <h2>{{ selectedCourse.title }}</h2>
              <p class="detail-subtitle">{{ selectedCourse.provider }}</p>
            </div>
            <button class="btn" (click)="toggleFavoriteCourse(selectedCourse.id)">
              {{ selectedCourse.favorite ? '★' : '☆' }}
            </button>
          </div>

          <div class="detail-content">
            <div class="detail-stats">
              <div class="stat">
                <div class="stat-label">Nivel</div>
                <div class="stat-value">{{ getLevelLabel(selectedCourse.level) }}</div>
              </div>
              <div class="stat">
                <div class="stat-label">Duración</div>
                <div class="stat-value">{{ selectedCourse.duration }} horas</div>
              </div>
              <div class="stat">
                <div class="stat-label">Estado</div>
                <div class="stat-value status-badge" [class]="selectedCourse.status">
                  {{ getStatusLabel(selectedCourse.status) }}
                </div>
              </div>
              <div class="stat">
                <div class="stat-label">Progreso</div>
                <div class="stat-value">{{ selectedCourse.progress }}%</div>
              </div>
            </div>

            <div class="progress-container-large">
              <div class="progress-bar-large">
                <div
                  class="progress-fill-large"
                  [style.width.%]="selectedCourse.progress"
                ></div>
              </div>
              <div class="progress-labels">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
            </div>

            <div class="detail-section">
              <h3>Descripción</h3>
              <p>{{ selectedCourse.description }}</p>
            </div>

            <div class="detail-section">
              <h3>Habilidades</h3>
              <div class="skills-list">
                <span *ngFor="let skill of selectedCourse.skills" class="skill-tag">
                  {{ skill }}
                </span>
              </div>
            </div>

            <div class="detail-section" *ngIf="selectedCourse.startDate">
              <h3>Fechas</h3>
              <div class="date-info">
                <div class="date-item">
                  <strong>Inicio:</strong>
                  <span>{{ formatDate(selectedCourse.startDate) }}</span>
                </div>
                <div class="date-item" *ngIf="selectedCourse.endDate">
                  <strong>Fin:</strong>
                  <span>{{ formatDate(selectedCourse.endDate) }}</span>
                </div>
              </div>
            </div>

            <div class="detail-actions">
              <button
                class="btn-primary"
                *ngIf="selectedCourse.certificateUrl"
                (click)="viewCertificate(selectedCourse)"
              >
                Ver Certificado
              </button>
              <button class="btn" (click)="editCourse(selectedCourse)">
                Editar Curso
              </button>
              <button class="btn-danger" (click)="deleteCourse(selectedCourse)">
                Eliminar
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="selectedCertification" class="certification-detail">
          <div class="detail-header">
            <div class="detail-icon">{{ getIssuerIcon(selectedCertification.issuer) }}</div>
            <div>
              <h2>{{ selectedCertification.title }}</h2>
              <p class="detail-subtitle">{{ selectedCertification.issuer }}</p>
            </div>
            <button class="btn" (click)="toggleFavoriteCertification(selectedCertification.id)">
              {{ selectedCertification.favorite ? '★' : '☆' }}
            </button>
          </div>

          <div class="detail-content">
            <div class="detail-stats">
              <div class="stat">
                <div class="stat-label">Tipo</div>
                <div class="stat-value">{{ getCertTypeLabel(selectedCertification.type) }}</div>
              </div>
              <div class="stat">
                <div class="stat-label">Categoría</div>
                <div class="stat-value">{{ getCategoryLabel(selectedCertification.category) }}</div>
              </div>
              <div class="stat">
                <div class="stat-label">Emisión</div>
                <div class="stat-value">{{ formatDate(selectedCertification.issueDate) }}</div>
              </div>
              <div class="stat" *ngIf="selectedCertification.expirationDate">
                <div class="stat-label">Expiración</div>
                <div class="stat-value" [class.expiring]="isExpiringSoon(selectedCertification)">
                  {{ formatDate(selectedCertification.expirationDate) }}
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h3>Descripción</h3>
              <p>{{ selectedCertification.description }}</p>
            </div>

            <div class="detail-section">
              <h3>Información de la Credencial</h3>
              <div class="credential-info">
                <div class="info-item" *ngIf="selectedCertification.credentialId">
                  <strong>ID de Credencial:</strong>
                  <span>{{ selectedCertification.credentialId }}</span>
                </div>
                <div class="info-item">
                  <strong>URL de Verificación:</strong>
                  <a [href]="selectedCertification.credentialUrl" target="_blank" class="credential-link">
                    {{ selectedCertification.credentialUrl }}
                  </a>
                </div>
              </div>
            </div>

            <div class="detail-section">
              <h3>Habilidades Validadas</h3>
              <div class="skills-list">
                <span *ngFor="let skill of selectedCertification.skills" class="skill-tag">
                  {{ skill }}
                </span>
              </div>
            </div>

            <div class="validity-indicator" *ngIf="selectedCertification.expirationDate">
              <h3>Estado de Validez</h3>
              <div class="validity-bar">
                <div
                  class="validity-fill"
                  [style.width.%]="getValidityPercentage(selectedCertification)"
                ></div>
              </div>
              <div class="validity-labels">
                <span>Emitida</span>
                <span>Hoy</span>
                <span>Expira</span>
              </div>
              <p class="validity-status" [class.expiring]="isExpiringSoon(selectedCertification)">
                {{ getValidityStatus(selectedCertification) }}
              </p>
            </div>

            <div class="detail-actions">
              <button class="btn-primary" (click)="viewCredential(selectedCertification)">
                Ver Credencial
              </button>
              <button class="btn" (click)="shareCertification(selectedCertification)">
                Compartir
              </button>
              <button class="btn-danger" (click)="deleteCertification(selectedCertification)">
                Eliminar
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>


  `,
  styles: [`
    /* Variables del theme - Coherente con el diseño anterior */
    :host {
      display: block;
      min-height: 100vh;
      background: var(--bg);
      color: var(--text);
    }

    /* Header */
    .courses-header {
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
    .courses-container {
      display: grid;
      grid-template-columns: 300px 1fr;
      gap: 1.5rem;
      padding: 1.5rem;
      min-height: calc(100vh - 180px);
    }

    @media (max-width: 1024px) {
      .courses-container {
        grid-template-columns: 1fr;
      }
    }

    /* Sidebar */
    .courses-sidebar {
      background: var(--dropdown-bg);
      border: 1px solid var(--btn-primary-border);
      border-radius: 0.75rem;
      padding: 1rem;
      height: fit-content;
    }

    .sidebar-section {
      margin-bottom: 2rem;
    }

    .tab-switcher {
      display: flex;
      background: var(--btn-bg);
      border-radius: 0.5rem;
      padding: 0.25rem;
      margin-bottom: 1.5rem;
    }

    .tab-switcher button {
      flex: 1;
      padding: 0.75rem;
      background: transparent;
      border: none;
      border-radius: 0.375rem;
      color: var(--text);
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .tab-switcher button.active {
      background: var(--header-grad);
      color: white;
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

    /* Skill Cloud */
    .skill-cloud {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .skill-tag {
      padding: 0.25rem 0.5rem;
      background: var(--btn-bg);
      color: var(--text);
      border: 1px solid var(--btn-primary-border);
      border-radius: 0.75rem;
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .skill-tag.highlight {
      background: var(--header-grad);
      color: white;
      border-color: transparent;
    }

    /* Main Area */
    .courses-main {
      background: var(--dropdown-bg);
      border: 1px solid var(--btn-primary-border);
      border-radius: 0.75rem;
      overflow: hidden;
    }

    .tab-content {
      height: 100%;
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

    /* Cards Grid */
    .courses-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
      gap: 1rem;
      padding: 1.5rem;
    }

    .course-card {
      background: var(--btn-bg);
      border: 1px solid var(--btn-primary-border);
      border-radius: 0.75rem;
      overflow: hidden;
      transition: all 0.3s ease;
    }

    .course-card.completed {
      border-left: 4px solid #10b981;
    }

    .course-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(2, 6, 23, 0.1);
    }

    .card-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      color: white;
    }

    .platform-badge,
    .level-badge,
    .issuer-badge,
    .type-badge {
      font-size: 0.75rem;
      font-weight: 600;
      padding: 0.25rem 0.5rem;
      border-radius: 0.5rem;
      background: rgba(255, 255, 255, 0.2);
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
      cursor: pointer;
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
      transition: width 0.3s ease;
    }

    .progress-text {
      font-size: 0.875rem;
      font-weight: 600;
      color: var(--text);
      min-width: 45px;
    }

    .course-card h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1rem;
      color: var(--text);
      line-height: 1.4;
    }

    .provider {
      margin: 0 0 1rem 0;
      font-size: 0.875rem;
      color: var(--muted);
    }

    .course-meta {
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      color: var(--muted);
      margin-bottom: 1rem;
    }

    .skill-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.25rem;
    }

    .skill-tag-small {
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

    .btn-small {
      padding: 0.375rem 0.75rem;
      font-size: 0.75rem;
      border-radius: 0.5rem;
      border: none;
      cursor: pointer;
      font-weight: 500;
    }

    .completed-btn {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
      border: 1px solid rgba(16, 185, 129, 0.2);
    }

    .in-progress-btn {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
      border: 1px solid rgba(59, 130, 246, 0.2);
    }

    .planned-btn {
      background: rgba(139, 92, 246, 0.1);
      color: #8b5cf6;
      border: 1px solid rgba(139, 92, 246, 0.2);
    }

    .expired-btn {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
      border: 1px solid rgba(239, 68, 68, 0.2);
    }

    .expiring-btn {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
      border: 1px solid rgba(245, 158, 11, 0.2);
    }

    .card-actions {
      display: flex;
      gap: 0.25rem;
    }

    .icon-btn {
      width: 28px;
      height: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: transparent;
      border: none;
      color: var(--text);
      cursor: pointer;
      border-radius: 0.375rem;
      font-size: 1rem;
    }

    .icon-btn:hover {
      background: var(--btn-bg-hover);
    }

    /* Tables */
    .courses-table,
    .certifications-table {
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

    .course-title,
    .cert-title {
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .course-icon,
    .cert-icon {
      width: 32px;
      height: 32px;
      background: var(--header-grad);
      color: white;
      border-radius: 0.5rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1rem;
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

    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.5rem;
      border-radius: 0.75rem;
      font-size: 0.75rem;
      font-weight: 500;
    }

    .status-badge.in-progress {
      background: rgba(59, 130, 246, 0.1);
      color: #3b82f6;
    }

    .status-badge.completed {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .status-badge.planned {
      background: rgba(139, 92, 246, 0.1);
      color: #8b5cf6;
    }

    .status-badge.paused {
      background: rgba(107, 114, 128, 0.1);
      color: #6b7280;
    }

    .status-badge.valid {
      background: rgba(16, 185, 129, 0.1);
      color: #10b981;
    }

    .status-badge.expired {
      background: rgba(239, 68, 68, 0.1);
      color: #ef4444;
    }

    .status-badge.expiring {
      background: rgba(245, 158, 11, 0.1);
      color: #f59e0b;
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

    .expired-row {
      opacity: 0.6;
    }

    .expiring {
      color: #f59e0b;
      font-weight: 600;
    }

    .expired {
      color: #ef4444;
      font-weight: 600;
    }

    /* Timeline View */
    .courses-timeline {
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
      margin: 0 0 1rem 0;
      font-size: 0.875rem;
      color: var(--muted);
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

    .course-detail,
    .certification-detail {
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
      background: var(--header-grad);
      color: white;
      border-radius: 0.75rem;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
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

    .progress-container-large {
      margin: 2rem 0;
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

    .detail-section {
      margin-bottom: 2rem;
    }

    .detail-section h3 {
      margin: 0 0 1rem 0;
      font-size: 1.125rem;
      color: var(--text);
    }

    .skills-list {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .date-info,
    .credential-info,
    .info-item {
      display: grid;
      grid-template-columns: 120px 1fr;
      gap: 1rem;
      align-items: center;
      margin-bottom: 0.5rem;
    }

    .credential-link {
      color: var(--header-grad);
      text-decoration: none;
      word-break: break-all;
    }

    .validity-indicator {
      background: var(--btn-bg);
      border: 1px solid var(--btn-primary-border);
      border-radius: 0.75rem;
      padding: 1.5rem;
      margin: 2rem 0;
    }

    .validity-bar {
      height: 8px;
      background: var(--btn-primary-border);
      border-radius: 4px;
      overflow: hidden;
      margin: 1rem 0;
    }

    .validity-fill {
      height: 100%;
      background: var(--header-grad);
    }

    .validity-labels {
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      color: var(--muted);
    }

    .validity-status {
      margin: 1rem 0 0 0;
      font-size: 0.875rem;
      color: var(--text);
    }

    .validity-status.expiring {
      color: #f59e0b;
      font-weight: 600;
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
      .courses-container {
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
        flex-wrap: wrap;
        gap: 1rem;
      }

      .courses-grid,
      .certifications-grid {
        grid-template-columns: 1fr;
      }

      .detail-stats {
        grid-template-columns: 1fr 1fr;
      }

      .date-info,
      .credential-info,
      .info-item {
        grid-template-columns: 1fr;
        gap: 0.25rem;
      }

      .quick-actions-panel {
        bottom: 1rem;
        right: 1rem;
      }
    }
  `]
})
export class CoursesCertificationsComponent implements OnInit, OnDestroy {
  // Datos de ejemplo
  courses: Course[] = [
    {
      id: '1',
      title: 'Angular: De Cero a Experto',
      provider: 'Udemy',
      platform: 'udemy',
      category: 'web',
      level: 'intermediate',
      duration: 45,
      progress: 100,
      status: 'completed',
      favorite: true,
      tags: ['angular', 'typescript', 'frontend', 'spa'],
      startDate: new Date('2024-01-15'),
      endDate: new Date('2024-02-28'),
      certificateUrl: 'https://udemy.com/certificates/angular-123',
      skills: ['Angular', 'TypeScript', 'RxJS', 'NgRx', 'Testing', 'Performance'],
      description: 'Curso completo de Angular que cubre desde los fundamentos hasta conceptos avanzados como observables, gestión de estado, testing y optimización.'
    },
    {
      id: '2',
      title: 'AWS Certified Solutions Architect',
      provider: 'Amazon Web Services',
      platform: 'custom',
      category: 'cloud',
      level: 'advanced',
      duration: 60,
      progress: 75,
      status: 'in-progress',
      favorite: true,
      tags: ['aws', 'cloud', 'architecture', 'certification'],
      startDate: new Date('2024-03-01'),
      skills: ['AWS', 'Cloud Architecture', 'Security', 'Networking', 'Cost Optimization'],
      description: 'Preparación para la certificación AWS Solutions Architect Associate. Cubre diseño de sistemas resilientes, escalables y seguros en AWS.'
    },
    {
      id: '3',
      title: 'Machine Learning Specialization',
      provider: 'Stanford University',
      platform: 'coursera',
      category: 'ai',
      level: 'intermediate',
      duration: 120,
      progress: 30,
      status: 'in-progress',
      favorite: false,
      tags: ['ml', 'ai', 'data-science', 'python'],
      startDate: new Date('2024-02-15'),
      skills: ['Python', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy', 'ML Algorithms'],
      description: 'Especialización en Machine Learning impartida por Andrew Ng. Cubre algoritmos fundamentales, redes neuronales y aplicaciones prácticas.'
    },
    {
      id: '4',
      title: 'DevOps Essentials',
      provider: 'LinkedIn Learning',
      platform: 'linkedin',
      category: 'devops',
      level: 'beginner',
      duration: 15,
      progress: 0,
      status: 'planned',
      favorite: false,
      tags: ['devops', 'ci-cd', 'docker', 'kubernetes'],
      skills: ['Docker', 'CI/CD', 'Kubernetes', 'Monitoring', 'Infrastructure as Code'],
      description: 'Introducción a las prácticas de DevOps, incluyendo integración continua, despliegue continuo y herramientas esenciales.'
    }
  ];

  certifications: Certification[] = [
    {
      id: '1',
      title: 'AWS Certified Solutions Architect - Associate',
      issuer: 'Amazon Web Services',
      type: 'cloud',
      category: 'cloud',
      issueDate: new Date('2023-11-15'),
      expirationDate: new Date('2026-11-15'),
      credentialId: 'AWS-ASA-12345',
      credentialUrl: 'https://aws.amazon.com/verification',
      favorite: true,
      tags: ['aws', 'cloud', 'architecture'],
      skills: ['Cloud Architecture', 'AWS Services', 'Security', 'Networking', 'Cost Optimization'],
      description: 'Certificación oficial de AWS que valida la capacidad para diseñar y desplegar sistemas escalables y resilientes en la nube de AWS.'
    },
    {
      id: '2',
      title: 'Google Professional Cloud Architect',
      issuer: 'Google Cloud',
      type: 'cloud',
      category: 'cloud',
      issueDate: new Date('2023-08-20'),
      expirationDate: new Date('2025-08-20'),
      credentialId: 'GCP-PCA-67890',
      credentialUrl: 'https://cloud.google.com/certification',
      favorite: true,
      tags: ['gcp', 'cloud', 'architecture'],
      skills: ['Google Cloud', 'System Design', 'Security', 'Compliance', 'Data Solutions'],
      description: 'Certificación que valida la capacidad para diseñar, desarrollar y administrar soluciones seguras, escalables y confiables en Google Cloud.'
    },
    {
      id: '3',
      title: 'Scrum Master Certified',
      issuer: 'Scrum.org',
      type: 'methodology',
      category: 'soft-skills',
      issueDate: new Date('2022-05-10'),
      credentialId: 'SMC-54321',
      credentialUrl: 'https://scrum.org/certificates/54321',
      favorite: false,
      tags: ['scrum', 'agile', 'project-management'],
      skills: ['Scrum Framework', 'Agile Methodologies', 'Team Facilitation', 'Continuous Improvement'],
      description: 'Certificación que valida el conocimiento y habilidades para facilitar equipos Scrum y aplicar principios ágiles.'
    },
    {
      id: '4',
      title: 'Microsoft Certified: Azure Fundamentals',
      issuer: 'Microsoft',
      type: 'cloud',
      category: 'cloud',
      issueDate: new Date('2023-12-01'),
      expirationDate: new Date('2025-12-01'),
      credentialId: 'MS-AZ-900-123',
      credentialUrl: 'https://learn.microsoft.com/certifications',
      favorite: false,
      tags: ['azure', 'cloud', 'fundamentals'],
      skills: ['Azure Services', 'Cloud Concepts', 'Security', 'Pricing', 'Support'],
      description: 'Certificación de nivel fundamental que valida el conocimiento básico de los servicios en la nube y cómo se proporcionan con Microsoft Azure.'
    }
  ];

  // Estado del componente
  searchQuery = '';
  filteredCourses: Course[] = [];
  filteredCertifications: Certification[] = [];
  selectedCourse: Course | null = null;
  selectedCertification: Certification | null = null;
  selectedSkill: string | null = null;
  viewMode: 'grid' | 'list' | 'timeline' = 'grid';
  activeTab: 'courses' | 'certifications' = 'courses';

  // Filtros
  courseCategories = [
    { id: 'all', label: 'Todas' },
    { id: 'web', label: 'Desarrollo Web' },
    { id: 'mobile', label: 'Desarrollo Mobile' },
    { id: 'devops', label: 'DevOps' },
    { id: 'data', label: 'Ciencia de Datos' },
    { id: 'ai', label: 'IA & Machine Learning' },
    { id: 'cloud', label: 'Cloud Computing' },
    { id: 'security', label: 'Seguridad' },
    { id: 'soft-skills', label: 'Habilidades Blandas' }
  ];

  certCategories = [
    { id: 'all', label: 'Todas' },
    { id: 'web', label: 'Desarrollo Web' },
    { id: 'cloud', label: 'Cloud' },
    { id: 'security', label: 'Seguridad' },
    { id: 'data', label: 'Datos' },
    { id: 'ai', label: 'IA & ML' },
    { id: 'other', label: 'Otras' }
  ];

  certificationTypes = [
    { id: 'all', label: 'Todos' },
    { id: 'technical', label: 'Técnicas' },
    { id: 'cloud', label: 'Cloud' },
    { id: 'security', label: 'Seguridad' },
    { id: 'methodology', label: 'Metodologías' },
    { id: 'vendor', label: 'Vendor' },
    { id: 'university', label: 'Universidad' }
  ];

  levels = [
    { id: 'all', label: 'Todos' },
    { id: 'beginner', label: 'Principiante' },
    { id: 'intermediate', label: 'Intermedio' },
    { id: 'advanced', label: 'Avanzado' },
    { id: 'expert', label: 'Experto' }
  ];

  courseStatuses = [
    { id: 'all', label: 'Todos' },
    { id: 'in-progress', label: 'En Progreso' },
    { id: 'completed', label: 'Completados' },
    { id: 'planned', label: 'Planificados' },
    { id: 'paused', label: 'Pausados' }
  ];

  activeCourseCategory = 'all';
  activeCertCategory = 'all';
  activeCertType = 'all';
  activeCourseLevel = 'all';
  activeCourseStatus = 'all';
  showFavoritesOnly = false;

  // Stats
  totalCourses = 0;
  totalCertifications = 0;
  completedCourses = 0;
  inProgressCourses = 0;

  // Skill cloud
  topSkills: { name: string, count: number }[] = [];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  ngOnInit() {
    this.calculateStats();
    this.filteredCourses = [...this.courses];
    this.filteredCertifications = [...this.certifications];
    this.calculateTopSkills();

    this.searchSubject.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.applyFilters();
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  calculateStats() {
    this.totalCourses = this.courses.length;
    this.totalCertifications = this.certifications.length;
    this.completedCourses = this.courses.filter(c => c.status === 'completed').length;
    this.inProgressCourses = this.courses.filter(c => c.status === 'in-progress').length;
  }

  calculateTopSkills() {
    const skillMap = new Map<string, number>();

    // Contar habilidades de cursos
    this.courses.forEach(course => {
      course.skills.forEach(skill => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      });
    });

    // Contar habilidades de certificaciones
    this.certifications.forEach(cert => {
      cert.skills.forEach(skill => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      });
    });

    // Convertir a array y ordenar
    this.topSkills = Array.from(skillMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }

  // Métodos de filtrado
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  applyFilters() {
    if (this.activeTab === 'courses') {
      this.filterCourses();
    } else {
      this.filterCertifications();
    }
  }

  filterCourses() {
    let filtered = [...this.courses];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(course =>
        course.title.toLowerCase().includes(query) ||
        course.provider.toLowerCase().includes(query) ||
        course.tags.some(tag => tag.toLowerCase().includes(query)) ||
        course.skills.some(skill => skill.toLowerCase().includes(query))
      );
    }

    // Filtro por categoría
    if (this.activeCourseCategory !== 'all') {
      filtered = filtered.filter(course => course.category === this.activeCourseCategory);
    }

    // Filtro por nivel
    if (this.activeCourseLevel !== 'all') {
      filtered = filtered.filter(course => course.level === this.activeCourseLevel);
    }

    // Filtro por estado
    if (this.activeCourseStatus !== 'all') {
      filtered = filtered.filter(course => course.status === this.activeCourseStatus);
    }

    // Filtro por habilidad
    if (this.selectedSkill) {
      filtered = filtered.filter(course =>
        course.skills.some(skill => skill.toLowerCase().includes(this.selectedSkill!.toLowerCase()))
      );
    }

    // Filtro por favoritos
    if (this.showFavoritesOnly) {
      filtered = filtered.filter(course => course.favorite);
    }

    this.filteredCourses = filtered;
  }

  filterCertifications() {
    let filtered = [...this.certifications];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(cert =>
        cert.title.toLowerCase().includes(query) ||
        cert.issuer.toLowerCase().includes(query) ||
        cert.tags.some(tag => tag.toLowerCase().includes(query)) ||
        cert.skills.some(skill => skill.toLowerCase().includes(query))
      );
    }

    // Filtro por tipo
    if (this.activeCertType !== 'all') {
      filtered = filtered.filter(cert => cert.type === this.activeCertType);
    }

    // Filtro por categoría
    if (this.activeCertCategory !== 'all') {
      filtered = filtered.filter(cert => cert.category === this.activeCertCategory);
    }

    // Filtro por habilidad
    if (this.selectedSkill) {
      filtered = filtered.filter(cert =>
        cert.skills.some(skill => skill.toLowerCase().includes(this.selectedSkill!.toLowerCase()))
      );
    }

    // Filtro por favoritos
    if (this.showFavoritesOnly) {
      filtered = filtered.filter(cert => cert.favorite);
    }

    this.filteredCertifications = filtered;
  }

  filterCoursesByCategory(category: string) {
    this.activeCourseCategory = category;
    this.applyFilters();
  }

  filterCoursesByLevel(level: string) {
    this.activeCourseLevel = level;
    this.applyFilters();
  }

  filterCoursesByStatus(status: string) {
    this.activeCourseStatus = status;
    this.applyFilters();
  }

  filterCertsByType(type: string) {
    this.activeCertType = type;
    this.applyFilters();
  }

  filterCertsByCategory(category: string) {
    this.activeCertCategory = category;
    this.applyFilters();
  }

  filterBySkill(skill: string) {
    this.selectedSkill = this.selectedSkill === skill ? null : skill;
    this.applyFilters();
  }

  toggleFavorites() {
    this.showFavoritesOnly = !this.showFavoritesOnly;
    this.applyFilters();
  }

  clearAllFilters() {
    this.searchQuery = '';
    this.activeCourseCategory = 'all';
    this.activeCertCategory = 'all';
    this.activeCertType = 'all';
    this.activeCourseLevel = 'all';
    this.activeCourseStatus = 'all';
    this.selectedSkill = null;
    this.showFavoritesOnly = false;
    this.applyFilters();
  }

  // Métodos de utilidad
  getPlatformIcon(platform: string): string {
    const icons: { [key: string]: string } = {
      'coursera': '🎓',
      'udemy': '📚',
      'linkedin': '💼',
      'platzi': '🚀',
      'edx': '🏛️',
      'custom': '📋',
      'university': '🎓'
    };
    return icons[platform] || '📚';
  }

  getPlatformLabel(platform: string): string {
    const labels: { [key: string]: string } = {
      'coursera': 'Coursera',
      'udemy': 'Udemy',
      'linkedin': 'LinkedIn',
      'platzi': 'Platzi',
      'edx': 'edX',
      'custom': 'Personalizado',
      'university': 'Universidad'
    };
    return labels[platform] || platform;
  }

  getIssuerIcon(issuer: string): string {
    const icons: { [key: string]: string } = {
      'Amazon Web Services': '☁️',
      'Google Cloud': '☁️',
      'Microsoft': '☁️',
      'Scrum.org': '🔄',
      'Oracle': '🗄️',
      'IBM': '💡'
    };
    return icons[issuer] || '🏆';
  }

  getLevelLabel(level: string): string {
    const labels: { [key: string]: string } = {
      'beginner': 'Principiante',
      'intermediate': 'Intermedio',
      'advanced': 'Avanzado',
      'expert': 'Experto'
    };
    return labels[level] || level;
  }

  getStatusLabel(status: string): string {
    const labels: { [key: string]: string } = {
      'in-progress': 'En Progreso',
      'completed': 'Completado',
      'planned': 'Planificado',
      'paused': 'Pausado'
    };
    return labels[status] || status;
  }

  getCertTypeLabel(type: string): string {
    const labels: { [key: string]: string } = {
      'technical': 'Técnica',
      'cloud': 'Cloud',
      'security': 'Seguridad',
      'methodology': 'Metodología',
      'vendor': 'Vendor',
      'university': 'Universidad'
    };
    return labels[type] || type;
  }

  getCategoryLabel(category: string): string {
    const labels: { [key: string]: string } = {
      'web': 'Desarrollo Web',
      'mobile': 'Mobile',
      'devops': 'DevOps',
      'data': 'Ciencia de Datos',
      'ai': 'IA & ML',
      'cloud': 'Cloud Computing',
      'security': 'Seguridad',
      'soft-skills': 'Habilidades Blandas',
      'other': 'Otras'
    };
    return labels[category] || category;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  formatMonthYear(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      month: 'short',
      year: 'numeric'
    });
  }

  // Métodos de interacción
  selectCourse(course: Course) {
    this.selectedCourse = course;
    this.selectedCertification = null;
  }

  selectCertification(cert: Certification) {
    this.selectedCertification = cert;
    this.selectedCourse = null;
  }

  closeDetailPanel() {
    this.selectedCourse = null;
    this.selectedCertification = null;
  }

  toggleFavoriteCourse(courseId: string) {
    const course = this.courses.find(c => c.id === courseId);
    if (course) {
      course.favorite = !course.favorite;
      this.applyFilters();
    }
  }

  toggleFavoriteCertification(certId: string) {
    const cert = this.certifications.find(c => c.id === certId);
    if (cert) {
      cert.favorite = !cert.favorite;
      this.applyFilters();
    }
  }

  addNewItem() {
    if (this.activeTab === 'courses') {
      alert('Funcionalidad: Agregar nuevo curso');
    } else {
      alert('Funcionalidad: Agregar nueva certificación');
    }
  }

  editCourse(course: Course) {
    alert(`Editando curso: ${course.title}`);
  }

  viewCertificate(course: Course) {
    if (course.certificateUrl) {
      window.open(course.certificateUrl, '_blank');
    } else {
      alert('Este curso no tiene certificado disponible');
    }
  }

  viewCredential(cert: Certification) {
    window.open(cert.credentialUrl, '_blank');
  }

  shareCertification(cert: Certification) {
    alert(`Compartiendo certificación: ${cert.title}`);
  }

  deleteCourse(course: Course) {
    if (confirm(`¿Eliminar el curso "${course.title}"?`)) {
      this.courses = this.courses.filter(c => c.id !== course.id);
      this.selectedCourse = null;
      this.calculateStats();
      this.calculateTopSkills();
      this.applyFilters();
    }
  }

  deleteCertification(cert: Certification) {
    if (confirm(`¿Eliminar la certificación "${cert.title}"?`)) {
      this.certifications = this.certifications.filter(c => c.id !== cert.id);
      this.selectedCertification = null;
      this.calculateStats();
      this.calculateTopSkills();
      this.applyFilters();
    }
  }

  exportAll() {
    alert('Exportando todos los cursos y certificaciones');
  }

  syncWithLinkedIn() {
    alert('Sincronizando con LinkedIn...');
  }

  // Métodos para certificaciones
  isCertExpired(cert: Certification): boolean {
    if (!cert.expirationDate) return false;
    return new Date(cert.expirationDate) < new Date();
  }

  isExpiringSoon(cert: Certification): boolean {
    if (!cert.expirationDate || this.isCertExpired(cert)) return false;

    const threeMonthsFromNow = new Date();
    threeMonthsFromNow.setMonth(threeMonthsFromNow.getMonth() + 3);

    return new Date(cert.expirationDate) <= threeMonthsFromNow;
  }

  getCertStatus(cert: Certification): string {
    if (this.isCertExpired(cert)) return 'Expirada';
    if (this.isExpiringSoon(cert)) return 'Por Expirar';
    return 'Válida';
  }

  getValidityPercentage(cert: Certification): number {
    if (!cert.expirationDate) return 100;

    const issueDate = new Date(cert.issueDate).getTime();
    const expirationDate = new Date(cert.expirationDate).getTime();
    const now = new Date().getTime();

    if (now >= expirationDate) return 0;
    if (now <= issueDate) return 100;

    const totalDuration = expirationDate - issueDate;
    const elapsed = now - issueDate;

    return Math.max(0, Math.min(100, 100 - (elapsed / totalDuration) * 100));
  }

  getValidityStatus(cert: Certification): string {
    if (!cert.expirationDate) return 'Esta certificación no expira';

    if (this.isCertExpired(cert)) {
      return 'Certificación expirada';
    }

    if (this.isExpiringSoon(cert)) {
      const daysLeft = Math.ceil((new Date(cert.expirationDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
      return `Expira en ${daysLeft} días`;
    }

    const daysTotal = Math.ceil((new Date(cert.expirationDate!).getTime() - new Date(cert.issueDate).getTime()) / (1000 * 60 * 60 * 24));
    const daysElapsed = Math.ceil((new Date().getTime() - new Date(cert.issueDate).getTime()) / (1000 * 60 * 60 * 24));
    const percentage = Math.round((daysElapsed / daysTotal) * 100);

    return `${percentage}% completado, ${100 - percentage}% restante`;
  }
}
