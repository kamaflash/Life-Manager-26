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
import { InventoryPageComponent } from "../../profile/eyelashes/inventary-page/inventary-page.component";
import { EducationPageComponent } from "../../profile/eyelashes/education-page/education-page.component";
import { TableCardComponent } from "../../../shared/table-card/table-card.component";
import { ExamenesDevComponent } from "./components/examenes-dev/examenes-dev.component";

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
  duration: number;
  progress: number;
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

export interface Exam {
  id: string;
  title: string;
  provider: string;
  type: 'certification' | 'assessment' | 'technical' | 'language';
  score?: number;
  maxScore?: number;
  percentage?: number;
  status: 'pending' | 'passed' | 'failed' | 'scheduled';
  date: Date;
  duration?: number;
  topics: string[];
  skills: string[];
  certificateUrl?: string;
  notes?: string;
}

export interface HistoryItem {
  id: string;
  type: 'course' | 'certification' | 'exam' | 'achievement';
  title: string;
  action: 'completed' | 'passed' | 'earned' | 'started' | 'cancelled' | 'failed' | 'scheduled';
  date: Date;
  details?: string;
  relatedId?: string;
  icon?: string;
  color?: string;
}

@Component({
  selector: 'app-courses-certifications',
  standalone: true,
  imports: [CommonModule, FormsModule, SearchComponent, TranslatePipe, InventoryPageComponent, EducationPageComponent, TableCardComponent, ExamenesDevComponent],
  template: `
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
              <div class="summary-counter">
                <span class="text-lg font-bold theme-text block">{{ passedExams }}</span>
                <span class="text-xs theme-muted">{{ 'courses.passedExams' | translate }}</span>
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
            <app-education-page></app-education-page>
          </div>

          <!-- ===== PESTAÑA: CERTIFICACIONES ===== -->
          <div *ngSwitchCase="'certifications'" class="space-y-6 animate-fade-in">
            <app-table-card ></app-table-card>
          </div>

          <!-- ===== PESTAÑA: EXÁMENES ===== -->
          <div *ngSwitchCase="'exams'" class="space-y-6 animate-fade-in">

          <app-examenes-dev></app-examenes-dev>
          </div>

          <!-- ===== PESTAÑA: HISTORIAL ===== -->
          <div *ngSwitchCase="'history'" class="space-y-6 animate-fade-in">
            <!-- Filtros de historial -->
            <div class="flex flex-wrap gap-4 mb-6">
              <div class="flex-1 min-w-[200px]">
                <input
                  type="text"
                  [(ngModel)]="historySearchQuery"
                  (ngModelChange)="filterHistory()"
                  placeholder="{{ 'courses.searchHistory' | translate }}"
                  class="w-full px-4 py-2 rounded-lg theme-bg-card theme-border focus:outline-none focus:ring-2 focus:ring-theme-accent"
                />
              </div>
              <select
                [(ngModel)]="activeHistoryType"
                (ngModelChange)="filterHistory()"
                class="px-4 py-2 rounded-lg theme-bg-card theme-border"
              >
                <option *ngFor="let type of historyTypes" [value]="type.id">
                  {{ type.label }}
                </option>
              </select>
              <select
                [(ngModel)]="activeHistoryAction"
                (ngModelChange)="filterHistory()"
                class="px-4 py-2 rounded-lg theme-bg-card theme-border"
              >
                <option *ngFor="let action of historyActions" [value]="action.id">
                  {{ action.label }}
                </option>
              </select>
            </div>

            <!-- Línea de tiempo -->
            <div class="relative">
              <!-- Línea vertical -->
              <div class="absolute left-4 top-0 bottom-0 w-0.5 theme-bg"></div>

              <!-- Items del historial -->
              <div *ngFor="let item of filteredHistory" class="relative pl-12 pb-8">
                <!-- Círculo de timeline -->
                <div class="absolute left-0 w-8 h-8 rounded-full theme-bg-card border-2 theme-border flex items-center justify-center z-10">
                  <span class="material-icons text-sm" [class]="item.color || 'theme-muted'">{{ item.icon || getHistoryIcon(item) }}</span>
                </div>

                <!-- Contenido -->
                <div class="theme-bg-card rounded-lg p-4 hover:shadow-md transition-all">
                  <div class="flex flex-wrap justify-between items-start gap-2 mb-2">
                    <div>
                      <span class="text-xs font-semibold px-2 py-0.5 rounded" [class]="getActionColor(item.action)">
                        {{ getActionLabel(item.action) }}
                      </span>
                    </div>
                    <span class="text-xs theme-muted flex items-center gap-1">
                      <span class="material-icons text-xs">schedule</span>
                      {{ item.date | date:'dd/MM/yyyy HH:mm' }}
                    </span>
                  </div>

                  <h4 class="font-semibold theme-text mb-1">{{ item.title }}</h4>
                  <p *ngIf="item.details" class="text-sm theme-muted">{{ item.details }}</p>

                  <button
                    *ngIf="item.relatedId"
                    (click)="goToRelatedItem(item)"
                    class="mt-3 text-xs text-theme-accent hover:underline"
                  >
                    {{ 'courses.viewDetails' | translate }}
                  </button>
                </div>
              </div>
            </div>

            <div *ngIf="filteredHistory.length === 0" class="text-center py-12">
              <span class="material-icons text-4xl theme-muted">history</span>
              <p class="theme-muted mt-2">{{ 'courses.noHistory' | translate }}</p>
            </div>
          </div>
        </div>

        <!-- ========== FOOTER ========== -->
        <div class="theme-border border-t mt-8 pt-6">
          <div class="grid grid-cols-1 md:grid-cols-5 gap-6">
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
                {{ 'courses.totalExams' | translate }}
              </div>
              <div class="theme-text font-medium">{{ totalExams }}</div>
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
    </div>
  `
})
export class CoursesCertificationsComponent implements OnInit, OnDestroy {
  // Datos
  courses: Course[] = [];
  certifications: Certification[] = [];
  exams: Exam[] = [];
  history: HistoryItem[] = [];

  // Datos filtrados
  filteredCourses: Course[] = [];
  filteredCertifications: Certification[] = [];
  filteredExams: Exam[] = [];
  filteredHistory: HistoryItem[] = [];

  // Estado del componente
  searchQuery = '';
  historySearchQuery = '';
  selectedCourse: Course | null = null;
  selectedCertification: Certification | null = null;
  selectedExam: Exam | null = null;
  selectedSkill: string | null = null;
  viewMode: 'grid' | 'list' | 'timeline' = 'grid';
  activeTab: 'courses' | 'certifications' | 'exams' | 'history' = 'courses';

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
  examTypes = [
    { id: 'all', label: 'Todos' },
    { id: 'certification', label: 'Certificación' },
    { id: 'assessment', label: 'Evaluación' },
    { id: 'technical', label: 'Técnico' },
    { id: 'language', label: 'Idioma' }
  ];
  examStatuses = [
    { id: 'all', label: 'Todos' },
    { id: 'passed', label: 'Aprobados' },
    { id: 'failed', label: 'Reprobados' },
    { id: 'pending', label: 'Pendientes' },
    { id: 'scheduled', label: 'Agendados' }
  ];
  historyTypes = [
    { id: 'all', label: 'Todos' },
    { id: 'course', label: 'Cursos' },
    { id: 'certification', label: 'Certificaciones' },
    { id: 'exam', label: 'Exámenes' },
    { id: 'achievement', label: 'Logros' }
  ];
  historyActions = [
    { id: 'all', label: 'Todos' },
    { id: 'completed', label: 'Completados' },
    { id: 'passed', label: 'Aprobados' },
    { id: 'failed', label: 'Reprobados' },
    { id: 'earned', label: 'Obtenidos' },
    { id: 'started', label: 'Iniciados' },
    { id: 'scheduled', label: 'Agendados' }
  ];

  activeCourseCategory = 'all';
  activeCertCategory = 'all';
  activeCertType = 'all';
  activeCourseLevel = 'all';
  activeCourseStatus = 'all';
  activeExamType = 'all';
  activeExamStatus = 'all';
  activeHistoryType = 'all';
  activeHistoryAction = 'all';
  showFavoritesOnly = false;

  // Stats
  totalCourses = 0;
  totalCertifications = 0;
  totalExams = 0;
  totalHistoryItems = 0;
  completedCourses = 0;
  inProgressCourses = 0;
  passedExams = 0;
  failedExams = 0;
  pendingExams = 0;

  // Skill cloud
  topSkills: { name: string; count: number }[] = [];

  // Tabs
  tabs = [
    { id: 'courses', label: 'courses.tabCourses', icon: 'school', badge: 0 },
    { id: 'certifications', label: 'courses.tabCertifications', icon: 'verified', badge: 0 },
    { id: 'exams', label: 'courses.tabExams', icon: 'assignment', badge: 0 },
    { id: 'history', label: 'courses.tabHistory', icon: 'history', badge: 0 }
  ];

  isLoadingCertifications = false;
  private destroy$ = new Subject<void>();
  private searchSubject = new Subject<string>();

  character!: any;

  constructor(
    private userService: UserService,
    private baseService: BaseService,
  ) {}

  ngOnInit() {
    if (!this.character) {
      this.loadCharacter();
    }
    this.initializeExampleData();
    this.calculateStats();
    this.filteredCourses = [...this.courses];
    this.filteredCertifications = [...this.certifications];
    this.filteredExams = [...this.exams];
    this.filteredHistory = [...this.history];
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

  initializeExampleData() {
    // Datos de ejemplo para exámenes
    this.exams = [
      {
        id: '1',
        title: 'AWS Certified Solutions Architect',
        provider: 'Amazon Web Services',
        type: 'certification',
        score: 850,
        maxScore: 1000,
        percentage: 85,
        status: 'passed',
        date: new Date('2023-11-20'),
        duration: 130,
        topics: ['EC2', 'S3', 'VPC', 'IAM', 'RDS'],
        skills: ['Cloud Architecture', 'AWS Services', 'Security']
      },
      {
        id: '2',
        title: 'Angular Advanced Assessment',
        provider: 'Google Developers',
        type: 'assessment',
        score: 92,
        maxScore: 100,
        percentage: 92,
        status: 'passed',
        date: new Date('2024-01-15'),
        duration: 60,
        topics: ['Components', 'Services', 'RxJS', 'Signals'],
        skills: ['Angular', 'TypeScript', 'RxJS']
      },
      {
        id: '3',
        title: 'Professional Cloud Architect',
        provider: 'Google Cloud',
        type: 'certification',
        status: 'scheduled',
        date: new Date('2024-03-10'),
        topics: ['Cloud Architecture', 'Security', 'Networking'],
        skills: ['GCP', 'System Design', 'Security']
      },
      {
        id: '4',
        title: 'English Proficiency Test',
        provider: 'EF Standard Test',
        type: 'language',
        score: 78,
        maxScore: 100,
        percentage: 78,
        status: 'passed',
        date: new Date('2023-10-05'),
        duration: 90,
        topics: ['Reading', 'Listening', 'Writing'],
        skills: ['English', 'Communication']
      },
      {
        id: '5',
        title: 'DevOps Fundamentals',
        provider: 'DevOps Institute',
        type: 'certification',
        score: 68,
        maxScore: 100,
        percentage: 68,
        status: 'failed',
        date: new Date('2023-12-01'),
        duration: 120,
        topics: ['CI/CD', 'Docker', 'Kubernetes', 'Monitoring'],
        skills: ['DevOps', 'Containers', 'Automation']
      }
    ];

    // Datos de ejemplo para historial
    this.history = [
      {
        id: '1',
        type: 'course',
        title: 'Angular Mastery',
        action: 'completed',
        date: new Date('2024-01-20'),
        details: 'Completado con 95% de progreso',
        relatedId: 'course_123',
        icon: 'school',
        color: 'text-green-500'
      },
      {
        id: '2',
        type: 'certification',
        title: 'AWS Solutions Architect',
        action: 'passed',
        date: new Date('2023-11-20'),
        details: 'Puntuación: 850/1000',
        relatedId: 'cert_456',
        icon: 'verified',
        color: 'text-blue-500'
      },
      {
        id: '3',
        type: 'exam',
        title: 'DevOps Fundamentals',
        action: 'failed',
        date: new Date('2023-12-01'),
        details: 'Puntuación: 68/100 (Necesario 70)',
        relatedId: 'exam_789',
        icon: 'assignment',
        color: 'text-red-500'
      },
      {
        id: '4',
        type: 'achievement',
        title: '10 Courses Completed',
        action: 'earned',
        date: new Date('2024-01-25'),
        details: 'Logro desbloqueado: Estudiante Dedicado',
        icon: 'emoji_events',
        color: 'text-yellow-500'
      },
      {
        id: '5',
        type: 'course',
        title: 'TypeScript Fundamentals',
        action: 'started',
        date: new Date('2024-02-01'),
        details: 'Progreso: 30% completado',
        relatedId: 'course_456',
        icon: 'play_circle',
        color: 'text-purple-500'
      },
      {
        id: '6',
        type: 'exam',
        title: 'Professional Cloud Architect',
        action: 'scheduled',
        date: new Date('2024-03-10'),
        details: 'Examen agendado para Marzo 10, 2024',
        relatedId: 'exam_101',
        icon: 'event',
        color: 'text-orange-500'
      }
    ];
  }

  loadCharacter(): void {
    this.userService.userChange
      .pipe(takeUntil(this.destroy$))
      .subscribe((user: any) => {
        this.character = user?.persons || null;
        if (this.character) {
          this.calculateStats();
        }
      });
  }

  calculateStats() {
    if (this.character?.id) {
      const url: string = endpoint + '/character/' + this.character.id + '/full/trainings';
      this.baseService.getItems(url).subscribe((resp: any) => {
        this.courses = resp.formations || [];
        this.totalCourses = this.courses.length;
        this.completedCourses = this.courses.filter(
          (c) => c.status === 'completed',
        ).length;
        this.inProgressCourses = this.courses.filter(
          (c) => c.status === 'in-progress',
        ).length;
        this.updateTabsBadges();
      });
    }

    this.totalCertifications = this.certifications.length;
    this.totalExams = this.exams.length;
    this.totalHistoryItems = this.history.length;
    this.passedExams = this.exams.filter(e => e.status === 'passed').length;
    this.failedExams = this.exams.filter(e => e.status === 'failed').length;
    this.pendingExams = this.exams.filter(e => e.status === 'pending' || e.status === 'scheduled').length;

    this.updateTabsBadges();
  }

  updateTabsBadges() {
    this.tabs = [
      { id: 'courses', label: 'courses.tabCourses', icon: 'school', badge: this.totalCourses },
      { id: 'certifications', label: 'courses.tabCertifications', icon: 'verified', badge: this.totalCertifications },
      { id: 'exams', label: 'courses.tabExams', icon: 'assignment', badge: this.totalExams },
      { id: 'history', label: 'courses.tabHistory', icon: 'history', badge: this.totalHistoryItems }
    ];
  }

  calculateTopSkills() {
    const skillMap = new Map<string, number>();

    this.courses.forEach((course) => {
      course.skills?.forEach((skill) => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      });
    });

    this.certifications.forEach((cert) => {
      cert.skills?.forEach((skill) => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      });
    });

    this.exams.forEach((exam) => {
      exam.skills?.forEach((skill) => {
        skillMap.set(skill, (skillMap.get(skill) || 0) + 1);
      });
    });

    this.topSkills = Array.from(skillMap.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 15);
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId as 'courses' | 'certifications' | 'exams' | 'history';
    this.searchQuery = '';
    if (tabId === 'certifications') {
      this.loadCertifications();
    }
    this.applyFilters();
  }

  loadCertifications() {
    this.isLoadingCertifications = true;
    setTimeout(() => {
      this.isLoadingCertifications = false;
    }, 500);
  }

  // Métodos de búsqueda y filtrado
  onSearchChange() {
    this.searchSubject.next(this.searchQuery);
  }

  applyFilters() {
    switch (this.activeTab) {
      case 'courses':
        this.filterCourses();
        break;
      case 'certifications':
        this.filterCertifications();
        break;
      case 'exams':
        this.filterExams();
        break;
      case 'history':
        this.filterHistory();
        break;
    }
  }

  filterCourses() {
    let filtered = [...this.courses];
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (course) =>
          course.title?.toLowerCase().includes(query) ||
          course.provider?.toLowerCase().includes(query) ||
          course.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
          course.skills?.some((skill) => skill.toLowerCase().includes(query)),
      );
    }
    if (this.activeCourseCategory !== 'all') {
      filtered = filtered.filter((course) => course.category === this.activeCourseCategory);
    }
    if (this.activeCourseLevel !== 'all') {
      filtered = filtered.filter((course) => course.level === this.activeCourseLevel);
    }
    if (this.activeCourseStatus !== 'all') {
      filtered = filtered.filter((course) => course.status === this.activeCourseStatus);
    }
    if (this.selectedSkill) {
      filtered = filtered.filter((course) =>
        course.skills?.some((skill) =>
          skill.toLowerCase().includes(this.selectedSkill!.toLowerCase()),
        ),
      );
    }
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((course) => course.favorite);
    }
    this.filteredCourses = filtered;
  }

  filterCertifications() {
    let filtered = [...this.certifications];
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (cert) =>
          cert.title?.toLowerCase().includes(query) ||
          cert.issuer?.toLowerCase().includes(query) ||
          cert.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
          cert.skills?.some((skill) => skill.toLowerCase().includes(query)),
      );
    }
    if (this.activeCertType !== 'all') {
      filtered = filtered.filter((cert) => cert.type === this.activeCertType);
    }
    if (this.activeCertCategory !== 'all') {
      filtered = filtered.filter((cert) => cert.category === this.activeCertCategory);
    }
    if (this.selectedSkill) {
      filtered = filtered.filter((cert) =>
        cert.skills?.some((skill) =>
          skill.toLowerCase().includes(this.selectedSkill!.toLowerCase()),
        ),
      );
    }
    if (this.showFavoritesOnly) {
      filtered = filtered.filter((cert) => cert.favorite);
    }
    this.filteredCertifications = filtered;
  }

  filterExams() {
    let filtered = [...this.exams];
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (exam) =>
          exam.title?.toLowerCase().includes(query) ||
          exam.provider?.toLowerCase().includes(query) ||
          exam.topics?.some((topic) => topic.toLowerCase().includes(query)) ||
          exam.skills?.some((skill) => skill.toLowerCase().includes(query)),
      );
    }
    if (this.activeExamType !== 'all') {
      filtered = filtered.filter((exam) => exam.type === this.activeExamType);
    }
    if (this.activeExamStatus !== 'all') {
      filtered = filtered.filter((exam) => exam.status === this.activeExamStatus);
    }
    this.filteredExams = filtered;
  }

  filterHistory() {
    let filtered = [...this.history];
    if (this.historySearchQuery) {
      const query = this.historySearchQuery.toLowerCase();
      filtered = filtered.filter(
        (item) =>
          item.title?.toLowerCase().includes(query) ||
          item.details?.toLowerCase().includes(query),
      );
    }
    if (this.activeHistoryType !== 'all') {
      filtered = filtered.filter((item) => item.type === this.activeHistoryType);
    }
    if (this.activeHistoryAction !== 'all') {
      filtered = filtered.filter((item) => item.action === this.activeHistoryAction);
    }
    this.filteredHistory = filtered.sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  clearExamFilters() {
    this.searchQuery = '';
    this.activeExamType = 'all';
    this.activeExamStatus = 'all';
    this.filterExams();
  }

  // Métodos para exámenes
  selectExam(exam: Exam) {
    this.selectedExam = exam;
    this.selectedCourse = null;
    this.selectedCertification = null;
  }

  getExamTypeLabel(type: string): string {
    const labels: Record<string, string> = {
      certification: 'Certificación',
      assessment: 'Evaluación',
      technical: 'Técnico',
      language: 'Idioma'
    };
    return labels[type] || type;
  }

  getExamStatusLabel(status: string): string {
    const labels: Record<string, string> = {
      passed: 'Aprobado',
      failed: 'Reprobado',
      pending: 'Pendiente',
      scheduled: 'Agendado'
    };
    return labels[status] || status;
  }

  getExamStatusClass(status: string): string {
    const classes: Record<string, string> = {
      passed: 'text-green-500 bg-green-500/10',
      failed: 'text-red-500 bg-red-500/10',
      pending: 'text-yellow-500 bg-yellow-500/10',
      scheduled: 'text-blue-500 bg-blue-500/10'
    };
    return classes[status] || 'theme-muted';
  }

  getProgressBarColor(exam: Exam): string {
    if (!exam.percentage) return 'bg-gray-500';
    if (exam.percentage >= 80) return 'bg-green-500';
    if (exam.percentage >= 60) return 'bg-yellow-500';
    return 'bg-red-500';
  }

  getScoreColor(exam: Exam): string {
    if (!exam.percentage) return 'theme-muted';
    if (exam.percentage >= 80) return 'text-green-500';
    if (exam.percentage >= 60) return 'text-yellow-500';
    return 'text-red-500';
  }

  // Métodos para historial
  getHistoryIcon(item: HistoryItem): string {
    const icons: Record<string, string> = {
      course: 'school',
      certification: 'verified',
      exam: 'assignment',
      achievement: 'emoji_events'
    };
    return icons[item.type] || 'history';
  }

  getActionLabel(action: string): string {
    const labels: Record<string, string> = {
      completed: 'Completado',
      passed: 'Aprobado',
      failed: 'Reprobado',
      earned: 'Obtenido',
      started: 'Iniciado',
      scheduled: 'Agendado',
      cancelled: 'Cancelado'
    };
    return labels[action] || action;
  }

  getActionColor(action: string): string {
    const colors: Record<string, string> = {
      completed: 'bg-green-500/10 text-green-500',
      passed: 'bg-green-500/10 text-green-500',
      failed: 'bg-red-500/10 text-red-500',
      earned: 'bg-yellow-500/10 text-yellow-500',
      started: 'bg-blue-500/10 text-blue-500',
      scheduled: 'bg-purple-500/10 text-purple-500',
      cancelled: 'bg-gray-500/10 text-gray-500'
    };
    return colors[action] || 'theme-bg theme-muted';
  }

  goToRelatedItem(item: HistoryItem) {
    // Implementar navegación al item relacionado
    console.log('Navigate to:', item.relatedId);
  }

  getCompletionRate(): number {
    if (this.totalCourses === 0) return 0;
    return Math.round((this.completedCourses / this.totalCourses) * 100);
  }

  getCategory() {
    return [
      { label: 'Todos', keyValue: 'all' },
      ...TECHNICAL_SKILLS_DATA,
    ];
  }
}
