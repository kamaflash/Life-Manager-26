import { Character } from './../../../models/entities/character.entity';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subject, debounceTime, distinctUntilChanged, takeUntil } from 'rxjs';
import { environment } from '../../../../enviroments/environment';
import { UserService } from '../../../models/services/users/users.service';
import { BaseService } from '../../../models/services/base/base-service.service';
import { TECHNICAL_SKILLS_DATA } from '../../../core/constantes';
import { SearchComponent } from '../../../shared/sidebar/components/search/search.component';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
const endpoint = environment.baseUrlSpring + 'trainer';

export interface Course {
  id: string;
  title: string;
  provider: string;
  platform:
    | 'coursera'
    | 'udemy'
    | 'linkedin'
    | 'platzi'
    | 'edx'
    | 'custom'
    | 'university';
  category:
    | 'web'
    | 'mobile'
    | 'devops'
    | 'data'
    | 'ai'
    | 'cloud'
    | 'security'
    | 'soft-skills'
    | 'other';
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
  type:
    | 'technical'
    | 'cloud'
    | 'security'
    | 'methodology'
    | 'vendor'
    | 'university';
  category:
    | 'web'
    | 'mobile'
    | 'devops'
    | 'data'
    | 'ai'
    | 'cloud'
    | 'security'
    | 'soft-skills'
    | 'other';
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
  imports: [CommonModule, FormsModule, SearchComponent, TranslatePipe],
  template: `
    <!-- courses-certifications.component.html -->
<div class="min-h-screen theme-bg p-4 md:p-6">
  <div class="">
    <!-- ========== HEADER ========== -->
    <div class="mb-8">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h3 class="font-bold theme-text mb-2">
            {{ 'courses.title' | translate }}
          </h3>
          <p class="theme-muted">{{ 'courses.subtitle' | translate }}</p>
        </div>

        <!-- Stats Pills -->
        <div class="flex items-center gap-3 flex-wrap">
          <div class="summary-counter">
            <span class="text-lg font-bold theme-text block">{{ totalCourses }}</span>
            <span class="text-xs theme-muted">{{ 'courses.totalCourses' | translate }}</span>
          </div>
          <div class="summary-counter">
            <span class="text-lg font-bold theme-status-good-text block">{{ completedCourses }}</span>
            <span class="text-xs theme-muted">{{ 'courses.completed' | translate }}</span>
          </div>
          <div class="summary-counter">
            <span class="text-lg font-bold theme-status-warning-text block">{{ inProgressCourses }}</span>
            <span class="text-xs theme-muted">{{ 'courses.inProgress' | translate }}</span>
          </div>
          <div class="summary-counter">
            <span class="text-lg font-bold theme-status-info-text block">{{ totalCertifications }}</span>
            <span class="text-xs theme-muted">{{ 'courses.certifications' | translate }}</span>
          </div>
        </div>
      </div>
    </div>

    <!-- ========== NAVEGACIÓN POR PESTAÑAS ========== -->
    <div class="mb-6">
      <div class="flex flex-wrap gap-1 border-b theme-border">
        <button
          *ngFor="let tab of tabs"
          class="px-4 py-3 flex items-center gap-2 transition-all relative"
          [class]="
            activeTab === tab.id
              ? 'theme-text border-b-2 border-theme-accent'
              : 'theme-text-subtle border-b-2 border-theme-daccent'
          "
          (click)="setActiveTab(tab.id)"
        >
          <span class="material-icons text-sm">{{ tab.icon }}</span>
          <span class="text-sm">{{ tab.label | translate }}</span>
          <span *ngIf="tab.badge" class="ml-1 px-2 py-0.5 rounded-full text-[10px] font-bold theme-status-info">
            {{ tab.badge }}
          </span>
        </button>
      </div>
    </div>

    <!-- ========== CONTENIDO DE PESTAÑAS ========== -->
    <div [ngSwitch]="activeTab">

      <!-- ===== PESTAÑA: CURSOS ===== -->
      <div *ngSwitchCase="'courses'" class="space-y-6 animate-fade-in">

        <!-- Search Component -->
        <app-search typeSearch="course"></app-search>

      </div>

      <!-- ===== PESTAÑA: CERTIFICACIONES ===== -->
      <div *ngSwitchCase="'certifications'" class="space-y-6 animate-fade-in">

        <!-- Filtros rápidos -->
        <div class="flex flex-wrap gap-2 items-center justify-between">
          <div class="flex flex-wrap gap-2">
            <button
              *ngFor="let type of certificationTypes"
              class="px-3 py-1.5 rounded-full text-xs font-medium transition-all"
              [class.theme-btn]="activeCertType === type.id"
              [class.theme-border]="activeCertType !== type.id"
              [class.theme-text]="activeCertType !== type.id"
              (click)="filterCertsByType(type.id)"
            >
              {{ type.label }}
            </button>
          </div>
          <button
            class="px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-1 transition-all theme-border theme-text"
            [class.theme-status-info-text]="showFavoritesOnly"
            (click)="toggleFavorites()"
          >
            <span class="material-icons text-sm">favorite</span>
            {{ 'courses.favorites' | translate }}
          </button>
        </div>

        <!-- Loading -->
        <div *ngIf="isLoadingCertifications" class="loading-indicator">
          <div class="spinner"></div>
          <span>{{ 'common.loading' | translate }}</span>
        </div>

        <!-- Grid de Certificaciones -->
        <div *ngIf="!isLoadingCertifications && filteredCertifications.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div
            *ngFor="let cert of filteredCertifications"
            class="theme-card rounded-xl border theme-border overflow-hidden hover:shadow-lg transition-all cursor-pointer"
            (click)="selectCertification(cert)"
          >
            <!-- Cabecera -->
            <div class="p-4 border-b theme-border">
              <div class="flex items-start justify-between gap-2">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-lg theme-gradient flex items-center justify-center">
                    <span class="material-icons text-white">{{ getIssuerIcon(cert.issuer) }}</span>
                  </div>
                  <div class="min-w-0">
                    <h4 class="font-semibold theme-text text-sm truncate">{{ cert.title }}</h4>
                    <p class="text-xs theme-muted">{{ cert.issuer }}</p>
                  </div>
                </div>
                <button
                  class="text-xs p-1 rounded-full hover:bg-white/10 transition-colors"
                  (click)="$event.stopPropagation(); toggleFavoriteCertification(cert.id)"
                >
                  <span class="material-icons text-sm" [class.theme-status-good-text]="cert.favorite">favorite</span>
                </button>
              </div>
            </div>

            <!-- Contenido -->
            <div class="p-4 space-y-3">
              <div class="flex flex-wrap gap-1.5">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-medium theme-tag-info">
                  {{ getCertTypeLabel(cert.type) }}
                </span>
                <span class="px-2 py-0.5 rounded-full text-[10px] font-medium theme-tag-success">
                  {{ getCategoryLabel(cert.category) }}
                </span>
                <span
                  class="px-2 py-0.5 rounded-full text-[10px] font-medium"
                  [ngClass]="{
                    'theme-status-good': getCertStatus(cert) === 'Válida',
                    'theme-status-warning': getCertStatus(cert) === 'Por Expirar',
                    'theme-status-bad': getCertStatus(cert) === 'Expirada'
                  }"
                >
                  {{ getCertStatus(cert) }}
                </span>
              </div>

              <div class="flex justify-between text-xs">
                <span class="theme-muted">{{ 'courses.issueDate' | translate }}</span>
                <span class="theme-text">{{ formatDate(cert.issueDate) }}</span>
              </div>
              <div *ngIf="cert.expirationDate" class="flex justify-between text-xs">
                <span class="theme-muted">{{ 'courses.expirationDate' | translate }}</span>
                <span class="theme-text">{{ formatDate(cert.expirationDate) }}</span>
              </div>

              <!-- Skill tags -->
              <div class="flex flex-wrap gap-1">
                <span *ngFor="let skill of cert.skills.slice(0, 3)" class="px-1.5 py-0.5 rounded text-[9px] theme-bg theme-muted">
                  {{ skill }}
                </span>
                <span *ngIf="cert.skills.length > 3" class="px-1.5 py-0.5 rounded text-[9px] theme-bg theme-muted">
                  +{{ cert.skills.length - 3 }}
                </span>
              </div>
            </div>

            <!-- Footer con progreso de validez -->
            <div class="p-3 border-t theme-border">
              <div class="flex justify-between text-[10px] mb-1">
                <span class="theme-muted">{{ 'courses.validity' | translate }}</span>
                <span class="theme-text">{{ getValidityPercentage(cert) }}%</span>
              </div>
              <div class="theme-progress-bg rounded-full h-1.5 overflow-hidden">
                <div
                  class="h-full rounded-full transition-all"
                  [ngClass]="{
                    'theme-progress-good': getValidityPercentage(cert) > 66,
                    'theme-progress-warning': getValidityPercentage(cert) > 33 && getValidityPercentage(cert) <= 66,
                    'theme-progress-bad': getValidityPercentage(cert) <= 33
                  }"
                  [style.width.%]="getValidityPercentage(cert)"
                ></div>
              </div>
            </div>
          </div>
        </div>

        <!-- No data -->
        <div *ngIf="!isLoadingCertifications && filteredCertifications.length === 0" class="no-data">
          <div class="no-data-content">
            <span class="material-icons">verified</span>
            <span>{{ 'courses.noCertificationsFound' | translate }}</span>
          </div>
        </div>
      </div>

    </div>

    <!-- ========== FOOTER ========== -->
    <div class="theme-border border-t mt-8 pt-6">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div class="text-center">
          <div class="theme-muted text-xs mb-2">
            {{ 'courses.totalCourses' | translate }}
          </div>
          <div class="theme-text font-medium">{{ totalCourses }}</div>
        </div>
        <div class="text-center">
          <div class="theme-muted text-xs mb-2">
            {{ 'courses.totalCertifications' | translate }}
          </div>
          <div class="theme-text font-medium">{{ totalCertifications }}</div>
        </div>
        <div class="text-center">
          <div class="theme-muted text-xs mb-2">
            {{ 'courses.topSkill' | translate }}
          </div>
          <div class="theme-text font-medium">{{ topSkills[0]?.name || '-' }}</div>
        </div>
        <div class="text-center">
          <div class="theme-muted text-xs mb-2">
            {{ 'courses.completionRate' | translate }}
          </div>
          <div class="theme-text font-medium">{{ getCompletionRate() }}%</div>
        </div>
      </div>
    </div>
  </div>
</div>`
})
export class CoursesCertificationsComponent implements OnInit, OnDestroy {
  // Datos de ejemplo
  courses: Course[] = [];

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
      skills: [
        'Cloud Architecture',
        'AWS Services',
        'Security',
        'Networking',
        'Cost Optimization',
      ],
      description:
        'Certificación oficial de AWS que valida la capacidad para diseñar y desplegar sistemas escalables y resilientes en la nube de AWS.',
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
      skills: [
        'Google Cloud',
        'System Design',
        'Security',
        'Compliance',
        'Data Solutions',
      ],
      description:
        'Certificación que valida la capacidad para diseñar, desarrollar y administrar soluciones seguras, escalables y confiables en Google Cloud.',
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
      skills: [
        'Scrum Framework',
        'Agile Methodologies',
        'Team Facilitation',
        'Continuous Improvement',
      ],
      description:
        'Certificación que valida el conocimiento y habilidades para facilitar equipos Scrum y aplicar principios ágiles.',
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
      skills: [
        'Azure Services',
        'Cloud Concepts',
        'Security',
        'Pricing',
        'Support',
      ],
      description:
        'Certificación de nivel fundamental que valida el conocimiento básico de los servicios en la nube y cómo se proporcionan con Microsoft Azure.',
    },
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
  courseCategories = this.getCategory();

  certCategories = [
    { id: 'all', label: 'Todas' },
    { id: 'web', label: 'Desarrollo Web' },
    { id: 'cloud', label: 'Cloud' },
    { id: 'security', label: 'Seguridad' },
    { id: 'data', label: 'Datos' },
    { id: 'ai', label: 'IA & ML' },
    { id: 'other', label: 'Otras' },
  ];

  certificationTypes = [
    { id: 'all', label: 'Todos' },
    { id: 'technical', label: 'Técnicas' },
    { id: 'cloud', label: 'Cloud' },
    { id: 'security', label: 'Seguridad' },
    { id: 'methodology', label: 'Metodologías' },
    { id: 'vendor', label: 'Vendor' },
    { id: 'university', label: 'Universidad' },
  ];

  levels = [
    { id: 'all', label: 'Todos' },
    { id: 'beginner', label: 'Principiante' },
    { id: 'intermediate', label: 'Intermedio' },
    { id: 'advanced', label: 'Avanzado' },
    { id: 'expert', label: 'Experto' },
  ];

  courseStatuses = [
    { id: 'all', label: 'Todos' },
    { id: 'in-progress', label: 'En Progreso' },
    { id: 'completed', label: 'Completados' },
    { id: 'planned', label: 'Planificados' },
    { id: 'paused', label: 'Pausados' },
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
  topSkills: { name: string; count: number }[] = [];

  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();
  character!: any;
  constructor(
    private userService: UserService,
    private baseService: BaseService,
  ) {}
  ngOnInit() {
    this.character = this.userService.user?.persons;
    this.calculateStats();
    this.filteredCourses = [...this.courses];
    this.filteredCertifications = [...this.certifications];
    this.calculateTopSkills();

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
    const url: string =
      endpoint + '/character/' + this.character.id + '/full/trainings';
    this.baseService.getItems(url).subscribe((resp: any) => {
      this.courses = resp.formations;
      this.totalCourses = this.courses.length;
      this.totalCertifications = this.certifications.length;
      this.completedCourses = this.courses.filter(
        (c) => c.status === 'completed',
      ).length;
      this.inProgressCourses = this.courses.filter(
        (c) => c.status === 'in-progress',
      ).length;
    });
  }

  calculateTopSkills() {
    const skillMap = new Map<string, number>();

    // Contar habilidades de cursos
    this.courses.forEach((course) => {
      course.skills.forEach((skill) => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      });
    });

    // Contar habilidades de certificaciones
    this.certifications.forEach((cert) => {
      cert.skills.forEach((skill) => {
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
      filtered = filtered.filter(
        (course) =>
          course.title.toLowerCase().includes(query) ||
          course.provider.toLowerCase().includes(query) ||
          course.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          course.skills.some((skill) => skill.toLowerCase().includes(query)),
      );
    }

    // Filtro por categoría
    if (this.activeCourseCategory !== 'all') {
      filtered = filtered.filter(
        (course) => course.category === this.activeCourseCategory,
      );
    }

    // Filtro por nivel
    if (this.activeCourseLevel !== 'all') {
      filtered = filtered.filter(
        (course) => course.level === this.activeCourseLevel,
      );
    }

    // Filtro por estado
    if (this.activeCourseStatus !== 'all') {
      filtered = filtered.filter(
        (course) => course.status === this.activeCourseStatus,
      );
    }

    // Filtro por habilidad
    if (this.selectedSkill) {
      filtered = filtered.filter((course) =>
        course.skills.some((skill) =>
          skill.toLowerCase().includes(this.selectedSkill!.toLowerCase()),
        ),
      );
    }

    // Filtro por favoritos
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((course) => course.favorite);
    }

    this.filteredCourses = filtered;
  }

  filterCertifications() {
    let filtered = [...this.certifications];

    // Filtro por búsqueda
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (cert) =>
          cert.title.toLowerCase().includes(query) ||
          cert.issuer.toLowerCase().includes(query) ||
          cert.tags.some((tag) => tag.toLowerCase().includes(query)) ||
          cert.skills.some((skill) => skill.toLowerCase().includes(query)),
      );
    }

    // Filtro por tipo
    if (this.activeCertType !== 'all') {
      filtered = filtered.filter((cert) => cert.type === this.activeCertType);
    }

    // Filtro por categoría
    if (this.activeCertCategory !== 'all') {
      filtered = filtered.filter(
        (cert) => cert.category === this.activeCertCategory,
      );
    }

    // Filtro por habilidad
    if (this.selectedSkill) {
      filtered = filtered.filter((cert) =>
        cert.skills.some((skill) =>
          skill.toLowerCase().includes(this.selectedSkill!.toLowerCase()),
        ),
      );
    }

    // Filtro por favoritos
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((cert) => cert.favorite);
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
    const icons: Record<string, string> = {
      coursera: '🎓',
      udemy: '📚',
      linkedin: '💼',
      platzi: '🚀',
      edx: '🏛️',
      custom: '📋',
      university: '🎓',
    };
    return icons[platform] || '📚';
  }

  getPlatformLabel(platform: string): string {
    const labels: Record<string, string> = {
      coursera: 'Coursera',
      udemy: 'Udemy',
      linkedin: 'LinkedIn',
      platzi: 'Platzi',
      edx: 'edX',
      custom: 'Personalizado',
      university: 'Universidad',
    };
    return labels[platform] || platform;
  }

  getIssuerIcon(issuer: string): string {
    const icons: Record<string, string> = {
      'Amazon Web Services': '☁️',
      'Google Cloud': '☁️',
      Microsoft: '☁️',
      'Scrum.org': '🔄',
      Oracle: '🗄️',
      IBM: '💡',
    };
    return icons[issuer] || '🏆';
  }

  getLevelLabel(level: string): string {
    const labels: Record<string, string> = {
      beginner: 'Principiante',
      intermediate: 'Intermedio',
      advanced: 'Avanzado',
      expert: 'Experto',
    };
    return labels[level] || level;
  }

  getStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      'in-progress': 'En Progreso',
      completed: 'Completado',
      planned: 'Planificado',
      paused: 'Pausado',
    };
    return labels[status] || status;
  }

  getCertTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      technical: 'Técnica',
      cloud: 'Cloud',
      security: 'Seguridad',
      methodology: 'Metodología',
      vendor: 'Vendor',
      university: 'Universidad',
    };
    return labels[type] || type;
  }

  getCategoryLabel(category: string): string {
    const labels: Record<string, string> = {
      web: 'Desarrollo Web',
      mobile: 'Mobile',
      devops: 'DevOps',
      data: 'Ciencia de Datos',
      ai: 'IA & ML',
      cloud: 'Cloud Computing',
      security: 'Seguridad',
      'soft-skills': 'Habilidades Blandas',
      other: 'Otras',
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

  formatMonthYear(date: Date): string {
    return date.toLocaleDateString('es-ES', {
      month: 'short',
      year: 'numeric',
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
    const course = this.courses.find((c) => c.id === courseId);
    if (course) {
      course.favorite = !course.favorite;
      this.applyFilters();
    }
  }

  toggleFavoriteCertification(certId: string) {
    const cert = this.certifications.find((c) => c.id === certId);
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
      this.courses = this.courses.filter((c) => c.id !== course.id);
      this.selectedCourse = null;
      this.calculateStats();
      this.calculateTopSkills();
      this.applyFilters();
    }
  }

  deleteCertification(cert: Certification) {
    if (confirm(`¿Eliminar la certificación "${cert.title}"?`)) {
      this.certifications = this.certifications.filter((c) => c.id !== cert.id);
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
      const daysLeft = Math.ceil(
        (new Date(cert.expirationDate!).getTime() - new Date().getTime()) /
          (1000 * 60 * 60 * 24),
      );
      return `Expira en ${daysLeft} días`;
    }

    const daysTotal = Math.ceil(
      (new Date(cert.expirationDate!).getTime() -
        new Date(cert.issueDate).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const daysElapsed = Math.ceil(
      (new Date().getTime() - new Date(cert.issueDate).getTime()) /
        (1000 * 60 * 60 * 24),
    );
    const percentage = Math.round((daysElapsed / daysTotal) * 100);

    return `${percentage}% completado, ${100 - percentage}% restante`;
  }

  getCategory() {
    return [
      {
        label: 'Todos',
        keyValue: 'all',
      },
      ...TECHNICAL_SKILLS_DATA,
    ];
  }

  // Añade estas propiedades y métodos al componente

tabs = [
  { id: 'courses', label: 'courses.tabCourses', icon: 'school', badge: this.totalCourses },
  { id: 'certifications', label: 'courses.tabCertifications', icon: 'verified', badge: this.totalCertifications }
];

isLoadingCertifications = false;

setActiveTab(tabId: string) {
  this.activeTab = tabId as 'courses' | 'certifications';
  if (tabId === 'certifications') {
    this.loadCertifications();
  }
}

loadCertifications() {
  this.isLoadingCertifications = true;
  // Aquí cargarías las certificaciones desde el backend
  setTimeout(() => {
    this.isLoadingCertifications = false;
  }, 500);
}

getCompletionRate(): number {
  if (this.totalCourses === 0) return 0;
  return Math.round((this.completedCourses / this.totalCourses) * 100);
}
}
