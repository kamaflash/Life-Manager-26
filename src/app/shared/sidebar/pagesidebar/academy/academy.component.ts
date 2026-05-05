import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslatePipe } from '../../../../core/pipes';
import { UserService } from '../../../../models/services/users/users.service';
import { SearchComponent } from "../../components/search/search.component";
import { AdminScholarshipsComponent } from "../../../../features/profile/eyelashes/education-page/admin-scholarships/admin-scholarships.component";
import { SnackbarComponent } from "../../../snackbar/snackbar.component";
import { ScholarshipsComponent } from "../../components/scholarships/scholarships.component";
import { RelocationProgressComponent } from "../../../relocation-progress/relocation-progress.component";
import { environment } from '../../../../../enviroments/environment';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { Subject, takeUntil } from 'rxjs';
const endpoint = environment.baseUrlSpring  + 'systems';

@Component({
  selector: 'app-academy',
  standalone: true,
  imports: [CommonModule, TranslatePipe, FormsModule, SearchComponent, AdminScholarshipsComponent, SnackbarComponent, ScholarshipsComponent, RelocationProgressComponent],
  templateUrl: './academy.component.html',
  styleUrl: './academy.component.scss'
})
export class AcademyComponent implements OnInit {

  activeTab: string = 'courses';
  character: any;
  isLoading: boolean = false;

  // Datos
  courseListings: any[] = [];
  myCourses: any[] = [];
  scholarships: any[] = [];
  myScholarshipApplications: any[] = [];
  destino:string = "Academia";
  origen:string = "Academia";
  loadSendLocation: boolean = true;
  private destroy$ = new Subject<void>();

  tabs = [
    { id: 'courses', label: 'academy.tabs.courses', icon: 'school', disabled: false },
    { id: 'myCourses', label: 'academy.tabs.myCourses', icon: 'menu_book', disabled: false },
    { id: 'scholarships', label: 'academy.tabs.scholarships', icon: 'payments', disabled: false },
    { id: 'myApplications', label: 'academy.tabs.myApplications', icon: 'assignment', disabled: false }
  ];

  // Filtros de búsqueda de cursos
  searchFilters = {
    keyword: '',
    category: '',
    level: '',
    language: ''
  };

  categories = [
    { value: 'TECHNOLOGY', label: 'academy.categories.technology' },
    { value: 'BUSINESS', label: 'academy.categories.business' },
    { value: 'DESIGN', label: 'academy.categories.design' },
    { value: 'LANGUAGES', label: 'academy.categories.languages' },
    { value: 'PERSONAL_DEVELOPMENT', label: 'academy.categories.personalDevelopment' }
  ];

  levels = [
    { value: 'BEGINNER', label: 'academy.levels.beginner' },
    { value: 'INTERMEDIATE', label: 'academy.levels.intermediate' },
    { value: 'ADVANCED', label: 'academy.levels.advanced' }
  ];

  languages = [
    { value: 'ES', label: 'Español' },
    { value: 'EN', label: 'English' },
    { value: 'FR', label: 'Français' }
  ];

  private isUpdating = false;

  constructor(
    private userService: UserService,
    private route: ActivatedRoute,
    private router: Router,
    private baseService: BaseService
  ) {}

  ngOnInit(): void {
    this.character = this.userService.user?.persons;
    if ( this.userService.system) {
    this.origen = this.userService.system?.origen || 'Academia';
    }

    this.route.params.subscribe(params => {
      const tabParam = params['tab'];
      if (tabParam && this.isValidTab(tabParam)) {
        this.activeTab = tabParam;
      } else {
        this.activeTab = 'courses';
        this.updateRouteParam();
      }
      this.loadDataByTab();
    });

    // 🔥 CORREGIDO: Suscripción a systemChange sin causar bucle
    this.userService.systemChange
          .pipe(takeUntil(this.destroy$))
          .subscribe((system) => {
            if (system && system.origen !== this.destino) {
              this.updateSystemOriginManual(this.destino);
            }
          });

    this.route.queryParams.subscribe(params => {
      if (params['search']) {
        this.searchFilters.keyword = params['search'];
        this.searchCourses();
      }
    });
  }
saveDestino(destino: string) {
    if (this.userService.system && !this.isUpdating) {
      this.isUpdating = true;
      const updatedSystem = { ...this.userService.system, origen: destino };
      this.userService.system = updatedSystem;
      setTimeout(() => {
        this.loadSendLocation = false;
        this.isUpdating = false;
      }, 1000);
    } else {
      setTimeout(() => {
        this.loadSendLocation = false;
      }, 1000);
    }
  }
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  // Verificar si el tab es válido
  isValidTab(tab: string): boolean {
    return this.tabs.some(t => t.id === tab);
  }

  // Actualizar el parámetro de la ruta cuando cambia la pestaña
  updateRouteParam(): void {
    this.router.navigate([], {
      relativeTo: this.route,
      queryParamsHandling: 'merge',
      queryParams: {},
      replaceUrl: true,
    });
  }
updateSystemOriginManual(destination: string): void {
  const currentSystem = this.userService.system;

  if (!currentSystem || !currentSystem.id) {
    console.error('❌ No se encontró el sistema o el ID');
    this.loadSendLocation = false;
    return;
  }

  // Fecha/hora actual
  const actualityAt = this.userService.system?.actualityAt ? this.userService.system?.actualityAt : new Date();

  // 🔥 URL CORRECTA: /{id}/{pa}/{destino}
  const url = `${endpoint}/${currentSystem.id}/${this.userService.system.origen}/${encodeURIComponent(destination)}`;


  this.baseService.putItem(url, actualityAt).subscribe({
    next: (response: any) => {
        const updatedSystem = { ...currentSystem, origen: this.destino };
        this.userService.system = updatedSystem;
        // Actualizar el sistema localmente
        // const updatedSystem = { ...currentSystem, origen: destination};
        // this.userService.system = updatedSystem;
        this.userService.reloadData(); // Asegura que el sidebar y otros componentes se actualicen
        setTimeout(() => {
          this.loadSendLocation = false;
        }, 1000);
    },
    error: (error: any) => {
      console.error('❌ Error al actualizar sistema:', error);
      this.loadSendLocation = false;
    }
  });
}
  // Cargar datos según la pestaña activa
  loadDataByTab(): void {
    switch (this.activeTab) {
      case 'courses':
        this.loadCourses();
        break;
      case 'myCourses':
        this.loadMyCourses();
        break;
      case 'scholarships':
        this.loadScholarships();
        break;
      case 'myApplications':
        this.loadMyScholarshipApplications();
        break;
    }
  }

  setActiveTab(tabId: string): void {
    if (tabId === this.activeTab) return;

    this.activeTab = tabId;
    this.isLoading = true;

    // Actualizar la URL con el nuevo tab
    this.router.navigate(['/academy', tabId], {
      queryParamsHandling: 'preserve'
    });

    // Cargar datos según la nueva pestaña
    this.loadDataByTab();
  }

  getActiveTabLabel(): string {
    const tab = this.tabs.find(t => t.id === this.activeTab);
    return tab ? tab.label : '';
  }

  // Cargar cursos disponibles
  loadCourses(): void {
    this.isLoading = true;
    // Aquí llamarías a tu servicio para obtener cursos
    // this.courseService.getCourses(this.searchFilters).subscribe(...)

    setTimeout(() => {
      this.courseListings = [
        {
          id: 1,
          title: 'Angular Avanzado',
          category: 'TECHNOLOGY',
          level: 'ADVANCED',
          language: 'ES',
          duration: 40,
          durationHours: 40,
          price: 299,
          description: 'Aprende Angular a nivel profesional',
          skills: ['Angular', 'TypeScript', 'RxJS'],
          enrolledCount: 234,
          rating: 4.8
        },
        {
          id: 2,
          title: 'Java Spring Boot',
          category: 'TECHNOLOGY',
          level: 'INTERMEDIATE',
          language: 'ES',
          duration: 50,
          durationHours: 50,
          price: 349,
          description: 'Desarrollo backend con Spring Boot',
          skills: ['Java', 'Spring Boot', 'REST API'],
          enrolledCount: 156,
          rating: 4.7
        },
        {
          id: 3,
          title: 'Inglés para Negocios',
          category: 'LANGUAGES',
          level: 'INTERMEDIATE',
          language: 'EN',
          duration: 60,
          durationHours: 60,
          price: 199,
          description: 'Mejora tu inglés profesional',
          skills: ['Business English', 'Presentations', 'Negotiation'],
          enrolledCount: 89,
          rating: 4.5
        },
        {
          id: 4,
          title: 'UX/UI Design Fundamentals',
          category: 'DESIGN',
          level: 'BEGINNER',
          language: 'EN',
          duration: 30,
          durationHours: 30,
          price: 249,
          description: 'Diseña interfaces increíbles',
          skills: ['Figma', 'Adobe XD', 'Prototyping'],
          enrolledCount: 312,
          rating: 4.9
        }
      ];
      this.isLoading = false;
    }, 500);
  }

  // Cargar mis cursos
  loadMyCourses(): void {
    this.isLoading = true;
    // Aquí cargarías los cursos del usuario
    setTimeout(() => {
      this.myCourses = [
        {
          id: 1,
          title: 'TypeScript desde Cero',
          category: 'TECHNOLOGY',
          progress: 75,
          enrolledAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
          nextLesson: 'Módulo 4: Interfaces Avanzadas',
          teacher: 'Ana García'
        },
        {
          id: 2,
          title: 'Python para Data Science',
          category: 'TECHNOLOGY',
          progress: 30,
          enrolledAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
          nextLesson: 'Módulo 2: Pandas',
          teacher: 'Carlos López'
        }
      ];
      this.isLoading = false;
    }, 300);
  }

  // Cargar becas disponibles
  loadScholarships(): void {
    this.isLoading = true;
    // Aquí cargarías las becas disponibles
    setTimeout(() => {
      this.scholarships = [
        {
          id: 1,
          title: 'Beca Tecnológica 2025',
          amount: 2000,
          deadline: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
          requirements: ['Estar cursando ingeniería', 'Nota media > 7.5', 'Edad < 30 años'],
          description: 'Beca para estudios tecnológicos',
          spots: 50,
          appliedCount: 120
        },
        {
          id: 2,
          title: 'Beca de Idiomas',
          amount: 1000,
          deadline: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000),
          requirements: ['Certificado B2 mínimo', 'Estudiante universitario'],
          description: 'Para cursos de idiomas',
          spots: 30,
          appliedCount: 85
        }
      ];
      this.isLoading = false;
    }, 300);
  }

  // Cargar mis solicitudes de becas
  loadMyScholarshipApplications(): void {
    this.isLoading = true;
    setTimeout(() => {
      this.myScholarshipApplications = [
        {
          id: 1,
          scholarshipTitle: 'Beca de Excelencia',
          amount: 3000,
          appliedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
          status: 'PENDING',
          statusText: 'academy.status.pending'
        }
      ];
      this.isLoading = false;
    }, 300);
  }

  // Buscar cursos
  searchCourses(): void {
    // Actualizar queryParams con la búsqueda
    this.router.navigate([], {
      relativeTo: this.route,
      queryParams: { search: this.searchFilters.keyword || null },
      queryParamsHandling: 'merge'
    });
    this.loadCourses();
  }

  // Inscribirse a un curso
  enrollCourse(course: any): void {
    // Aquí llamarías al servicio para inscribirse
    // this.courseService.enroll(course.id).subscribe(...)
  }

  // Ver detalles del curso
  viewCourseDetails(course: any): void {
    // Navegar a detalles o abrir modal
    this.router.navigate(['/academy/course', course.id]);
  }

  // Continuar curso
  continueCourse(course: any): void {
    // Navegar a la lección actual
    this.router.navigate(['/academy/course', course.id, 'continue']);
  }

  // Solicitar beca
  applyScholarship(scholarship: any): void {
    // Aquí llamarías al servicio para solicitar beca
  }

  // Ver detalles de beca
  viewScholarshipDetails(scholarship: any): void {
    this.router.navigate(['/academy/scholarship', scholarship.id]);
  }

  // Formatear fecha
  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    });
  }

  // Formatear duración
  formatDuration(hours: number): string {
    if (hours >= 40) {
      const weeks = Math.floor(hours / 40);
      return `${weeks} ${weeks === 1 ? 'semana' : 'semanas'}`;
    }
    return `${hours} horas`;
  }

  // Obtener clase del estado
  getStatusClass(status: string): string {
    const classes: Record<string, string> = {
      PENDING: 'theme-status-warning',
      APPROVED: 'theme-status-good',
      REJECTED: 'theme-status-bad'
    };
    return classes[status] || 'theme-status-info';
  }

  // Obtener color de nivel
  getLevelColor(level: string): string {
    const colors: Record<string, string> = {
      BEGINNER: 'theme-status-good',
      INTERMEDIATE: 'theme-status-warning',
      ADVANCED: 'theme-status-bad'
    };
    return colors[level] || 'theme-status-info';
  }

  // Obtener texto de nivel
  getLevelText(level: string): string {
    const levels: Record<string, string> = {
      BEGINNER: 'Principiante',
      INTERMEDIATE: 'Intermedio',
      ADVANCED: 'Avanzado'
    };
    return levels[level] || level;
  }

  // Obtener texto de categoría
  getCategoryText(category: string): string {
    const categories: Record<string, string> = {
      TECHNOLOGY: 'Tecnología',
      BUSINESS: 'Negocios',
      DESIGN: 'Diseño',
      LANGUAGES: 'Idiomas',
      PERSONAL_DEVELOPMENT: 'Desarrollo Personal'
    };
    return categories[category] || category;
  }

  // Verificar si puede solicitar beca
  canApplyScholarship(scholarship: any): boolean {
    // Aquí iría la lógica para verificar requisitos
    return true;
  }

  // Obtener progreso en porcentaje
  getProgressPercentage(progress: number): number {
    return progress;
  }
}
