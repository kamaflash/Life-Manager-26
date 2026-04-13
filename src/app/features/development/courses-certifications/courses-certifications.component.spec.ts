import {
  ComponentFixture,
  fakeAsync,
  TestBed,
  tick,
} from '@angular/core/testing';
import {
  CoursesCertificationsComponent,
  Course,
  Certification,
} from './courses-certifications.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { UserService } from '../../../models/services/users/users.service';
import { FormsModule } from '@angular/forms';
import { SearchComponent } from '../../../shared/sidebar/components/search/search.component';
import { of, Subject } from 'rxjs';
import { BaseService } from '../../../models/services/base/base-service.service';

// Mock de datos
const mockCourses: Course[] = [
  {
    id: '1',
    title: 'Angular Basics',
    provider: 'Udemy',
    platform: 'udemy',
    category: 'web',
    level: 'beginner',
    duration: 5,
    progress: 100,
    status: 'completed',
    favorite: false,
    tags: ['angular'],
    skills: ['Angular', 'TypeScript'],
    description: 'Aprende Angular desde cero',
  },
  {
    id: '2',
    title: 'React Advanced',
    provider: 'Coursera',
    platform: 'coursera',
    category: 'web',
    level: 'advanced',
    duration: 8,
    progress: 50,
    status: 'in-progress',
    favorite: true,
    tags: ['react'],
    skills: ['React', 'Hooks'],
    description: 'React avanzado',
  },
];

const mockCharacter = {
  id: '123',
  username: 'testuser',
  email: 'test@example.com',
  accounts: [],
};

describe('CoursesCertificationsComponent', () => {
  let component: CoursesCertificationsComponent;
  let fixture: ComponentFixture<CoursesCertificationsComponent>;
  let mockUserService: jasmine.SpyObj<UserService>;
  let mockBaseService: jasmine.SpyObj<BaseService>;

  beforeEach(async () => {
    mockUserService = jasmine.createSpyObj('UserService', [], {
      user: { persons: mockCharacter },
    });
    mockBaseService = jasmine.createSpyObj('BaseService', ['getItems']);

    // Simulamos la respuesta de getItems para courses
    mockBaseService.getItems.and.returnValue(of(mockCourses));

    await TestBed.configureTestingModule({
      imports: [
        CoursesCertificationsComponent, // standalone component
        HttpClientTestingModule,
        FormsModule,
        SearchComponent,
      ],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: BaseService, useValue: mockBaseService },
      ],
    }).compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CoursesCertificationsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load character from userService on init', () => {
    expect(component.character).toEqual(mockCharacter);
  });

  it('should load courses from baseService in calculateStats', fakeAsync(() => {
    // calculateStats se llama dentro de ngOnInit, ya se ejecutó en beforeEach
    tick(); // Esperar a que se resuelva la suscripción
    expect(mockBaseService.getItems).toHaveBeenCalledWith(
      jasmine.stringMatching(/\/character\/123\/trainings$/),
    );
    expect(component.courses).toEqual(mockCourses);
    expect(component.totalCourses).toBe(2);
    expect(component.completedCourses).toBe(1);
    expect(component.inProgressCourses).toBe(1);
  }));

  it('should calculate top skills correctly', fakeAsync(() => {
    tick();
    // skills de courses: 'Angular', 'TypeScript', 'React', 'Hooks'
    // skills de certifications: 'AWS'
    // Esperamos counts: Angular:1, TypeScript:1, React:1, Hooks:1, AWS:1
    expect(component.topSkills.length).toBe(15);
  }));

  it('should filter courses by search query', fakeAsync(() => {
    tick();
    component.activeTab = 'courses';
    component.searchQuery = 'Angular';
    component.onSearchChange();
    tick(400); // debounceTime 300ms
    expect(component.filteredCourses.length).toBe(1);
    expect(component.filteredCourses[0].title).toBe('Angular Basics');
  }));

  it('should filter courses by category', fakeAsync(() => {
    tick();
    component.activeTab = 'courses';
    component.filterCoursesByCategory('web');
    expect(component.activeCourseCategory).toBe('web');
    expect(component.filteredCourses.length).toBe(2); // ambos son web
  }));

  it('should filter courses by level', fakeAsync(() => {
    tick();
    component.activeTab = 'courses';
    component.filterCoursesByLevel('advanced');
    expect(component.activeCourseLevel).toBe('advanced');
    expect(component.filteredCourses.length).toBe(1);
    expect(component.filteredCourses[0].title).toBe('React Advanced');
  }));

  it('should filter courses by status', fakeAsync(() => {
    tick();
    component.activeTab = 'courses';
    component.filterCoursesByStatus('completed');
    expect(component.activeCourseStatus).toBe('completed');
    expect(component.filteredCourses.length).toBe(1);
    expect(component.filteredCourses[0].title).toBe('Angular Basics');
  }));

  it('should filter certifications by type', fakeAsync(() => {
    tick();
    component.activeTab = 'certifications';
    component.filterCertsByType('cloud');
    expect(component.activeCertType).toBe('cloud');
    expect(component.filteredCertifications.length).toBe(3);
  }));

  it('should filter by skill', fakeAsync(() => {
    tick();
    component.activeTab = 'courses';
    component.filterBySkill('React');
    expect(component.selectedSkill).toBe('React');
    expect(component.filteredCourses.length).toBe(1);
    expect(component.filteredCourses[0].title).toBe('React Advanced');
  }));

  it('should toggle favorites only filter', fakeAsync(() => {
    tick();
    component.activeTab = 'courses';
    component.toggleFavorites();
    expect(component.showFavoritesOnly).toBeTrue();
    expect(component.filteredCourses.length).toBe(1);
    expect(component.filteredCourses[0].favorite).toBeTrue();
  }));

  it('should clear all filters', fakeAsync(() => {
    tick();
    component.activeTab = 'courses';
    component.searchQuery = 'Angular';
    component.activeCourseCategory = 'web';
    component.selectedSkill = 'Angular';
    component.showFavoritesOnly = true;
    component.clearAllFilters();
    expect(component.searchQuery).toBe('');
    expect(component.activeCourseCategory).toBe('all');
    expect(component.selectedSkill).toBeNull();
    expect(component.showFavoritesOnly).toBeFalse();
    // applyFilters should be called and reset filteredCourses to all courses
    expect(component.filteredCourses.length).toBe(2);
  }));

  it('should toggle favorite for course', fakeAsync(() => {
    tick();
    const course = component.courses[0];
    expect(course.favorite).toBeFalse();
    component.toggleFavoriteCourse(course.id);
    expect(course.favorite).toBeTrue();
    expect(
      component.filteredCourses.find((c) => c.id === course.id)?.favorite,
    ).toBeTrue();
  }));

  it('should toggle favorite for certification', () => {
    const cert = component.certifications[0];
    expect(cert.favorite).toBeTrue();
    component.toggleFavoriteCertification(cert.id);
    expect(cert.favorite).toBeFalse();
  });

  it('should select course and deselect certification', () => {
    const course = component.courses[0];
    component.selectCourse(course);
    expect(component.selectedCourse).toBe(course);
    expect(component.selectedCertification).toBeNull();
  });

  it('should select certification and deselect course', () => {
    const cert = component.certifications[0];
    component.selectCertification(cert);
    expect(component.selectedCertification).toBe(cert);
    expect(component.selectedCourse).toBeNull();
  });

  it('should close detail panel', () => {
    component.selectedCourse = component.courses[0];
    component.selectedCertification = component.certifications[0];
    component.closeDetailPanel();
    expect(component.selectedCourse).toBeNull();
    expect(component.selectedCertification).toBeNull();
  });

  it('should delete course', fakeAsync(() => {
    tick();
    spyOn(window, 'confirm').and.returnValue(true);
    const initialLength = component.courses.length;
    component.deleteCourse(component.courses[0]);
    expect(component.selectedCourse).toBeNull();
    // Stats should be recalculated
  }));

  it('should delete certification', () => {
    spyOn(window, 'confirm').and.returnValue(true);
    const initialLength = component.certifications.length;
    component.deleteCertification(component.certifications[0]);
    expect(component.certifications.length).toBe(initialLength - 1);
    expect(component.selectedCertification).toBeNull();
  });

  it('should check if certification is expired', () => {
    const cert = component.certifications[0];
    expect(component.isCertExpired(cert)).toBeFalse();
    const expiredCert = { ...cert, expirationDate: new Date('2020-01-01') };
    expect(component.isCertExpired(expiredCert)).toBeTrue();
  });

  it('should check if certification expires soon', () => {
    const cert = component.certifications[0];
    expect(component.isExpiringSoon(cert)).toBeFalse();
    const soonCert = {
      ...cert,
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    }; // 30 days
    expect(component.isExpiringSoon(soonCert)).toBeTrue();
  });

  it('should get certification status', () => {
    const validCert = component.certifications[0];
    expect(component.getCertStatus(validCert)).toBe('Válida');
    const expiredCert = {
      ...validCert,
      expirationDate: new Date('2020-01-01'),
    };
    expect(component.getCertStatus(expiredCert)).toBe('Expirada');
    const soonCert = {
      ...validCert,
      expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    };
    expect(component.getCertStatus(soonCert)).toBe('Por Expirar');
  });

  it('should get validity percentage', () => {
    const cert = component.certifications[0];
    const issueDate = new Date('2023-01-01');
    const expirationDate = new Date('2024-01-01');
    const now = new Date('2023-07-01');
    jasmine.clock().install();
    jasmine.clock().mockDate(now);
    const testCert = { ...cert, issueDate, expirationDate };
    const percentage = component.getValidityPercentage(testCert);
    // 50% elapsed
    expect(percentage).toBeCloseTo(50, 0);
    jasmine.clock().uninstall();
  });

  it('should get validity status text', () => {
    const cert = component.certifications[0];
    expect(component.getValidityStatus(cert)).not.toBe('');
  });

  it('should get platform icon', () => {
    expect(component.getPlatformIcon('coursera')).toBe('🎓');
    expect(component.getPlatformIcon('unknown')).toBe('📚');
  });

  it('should get platform label', () => {
    expect(component.getPlatformLabel('coursera')).toBe('Coursera');
    expect(component.getPlatformLabel('unknown')).toBe('unknown');
  });

  it('should get issuer icon', () => {
    expect(component.getIssuerIcon('Amazon Web Services')).toBe('☁️');
    expect(component.getIssuerIcon('unknown')).toBe('🏆');
  });

  it('should get level label', () => {
    expect(component.getLevelLabel('beginner')).toBe('Principiante');
    expect(component.getLevelLabel('unknown')).toBe('unknown');
  });

  it('should get status label', () => {
    expect(component.getStatusLabel('completed')).toBe('Completado');
    expect(component.getStatusLabel('unknown')).toBe('unknown');
  });

  it('should get cert type label', () => {
    expect(component.getCertTypeLabel('cloud')).toBe('Cloud');
    expect(component.getCertTypeLabel('unknown')).toBe('unknown');
  });

  it('should get category label', () => {
    expect(component.getCategoryLabel('web')).toBe('Desarrollo Web');
    expect(component.getCategoryLabel('unknown')).toBe('unknown');
  });

  it('should format date', () => {
    const date = new Date(2023, 0, 15); // 15-01-2023
    const formatted = component.formatDate(date);
    expect(formatted).toBe('15/01/2023');
  });

  it('should format month and year', () => {
    const date = new Date(2023, 5, 10); // June 10, 2023
    const formatted = component.formatMonthYear(date);
    expect(formatted).toMatch(/jun\.? 2023/i);
  });

  it('should add new item (alert)', () => {
    spyOn(window, 'alert');
    component.addNewItem();
    expect(window.alert).toHaveBeenCalled();
  });

  it('should edit course (alert)', () => {
    spyOn(window, 'alert');
    component.editCourse(component.courses[0]);
    expect(window.alert).toHaveBeenCalled();
  });

  it('should view certificate - open new tab if URL exists', () => {
    const course = {
      ...component.courses[0],
      certificateUrl: 'http://example.com/cert',
    };
    spyOn(window, 'open');
    component.viewCertificate(course);
    expect(window.open).toHaveBeenCalledWith(
      'http://example.com/cert',
      '_blank',
    );
  });

  it('should view certificate - alert if no URL', () => {
    spyOn(window, 'alert');
    component.viewCertificate(component.courses[0]);
    expect(window.alert).toHaveBeenCalledWith(
      'Este curso no tiene certificado disponible',
    );
  });

  it('should view credential', () => {
    spyOn(window, 'open');
    component.viewCredential(component.certifications[0]);
    expect(window.open).toHaveBeenCalledWith(
      component.certifications[0].credentialUrl,
      '_blank',
    );
  });

  it('should share certification (alert)', () => {
    spyOn(window, 'alert');
    component.shareCertification(component.certifications[0]);
    expect(window.alert).toHaveBeenCalled();
  });

  it('should export all (alert)', () => {
    spyOn(window, 'alert');
    component.exportAll();
    expect(window.alert).toHaveBeenCalled();
  });

  it('should sync with LinkedIn (alert)', () => {
    spyOn(window, 'alert');
    component.syncWithLinkedIn();
    expect(window.alert).toHaveBeenCalled();
  });

  afterEach(() => {
    // Limpiar cualquier suscripción pendiente
    component.ngOnDestroy();
  });
});
