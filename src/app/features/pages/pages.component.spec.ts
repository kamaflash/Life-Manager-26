import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { UserService } from '../../models/services/users/users.service';
import { BaseService } from '../../models/services/base/base-service.service';
import { of, Subject } from 'rxjs';
import { CommonModule } from '@angular/common';
import { ProfileComponent } from '../profile/profile.component';
import { FinancesPageComponent } from '../profile/eyelashes/finances-page/finances-page.component';
import { SummaryPageComponent } from '../profile/eyelashes/summary-page/summary-page.component';
import { StatusPageComponent } from '../profile/eyelashes/status-page/status-page.component';
import { SkillsPageComponent } from '../profile/eyelashes/skills-page/skills-page.component';
import { EducationPageComponent } from '../profile/eyelashes/education-page/education-page.component';
import { WorkPageComponent } from '../profile/eyelashes/work-page/work-page.component';
import { I18nService } from '../../core/services/i18n.service';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;
  let mockUserService: any;
  let mockBaseService: any;
  let userChange$: Subject<any>;

  // Mock character completo
  const mockCharacter = {
    id: '1',
    name: 'Test User',
    age: 25,
    gender: 'male',
    avatar: '',
    interests: [],
    skills: {},
    stats: { energy: 100 },
    accounts: [{ balance: 1000 }],
    jobs: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  } as any;

  beforeEach(async () => {
    userChange$ = new Subject();

    mockUserService = {
      userChange: userChange$,
      user: null,
    };
    mockBaseService = {};

    const mockI18nService = {
      translate: jasmine.createSpy('translate').and.returnValue('translated'),
      init: jasmine.createSpy('init'),
    };

    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        FinancesPageComponent,
        SummaryPageComponent,
        StatusPageComponent,
        SkillsPageComponent,
        EducationPageComponent,
        WorkPageComponent,
      ],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: BaseService, useValue: mockBaseService },
        { provide: I18nService, useValue: mockI18nService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;

    // Inicializamos el character para evitar undefined
    component.character = { ...mockCharacter };
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load character from userService if not provided', () => {
    component.character = undefined as any;
    component.loadCharacter();
    userChange$.next({ persons: mockCharacter });
    expect(component.character).toEqual(mockCharacter);
  });

  it('should set active tab', () => {
    component.setActiveTab('skills');
    expect(component.activeTab).toBe('skills');
    expect(component.getActiveTabLabel()).toBe('Habilidades');
  });

  it('should format date correctly', () => {
    const formatted = component.formatDate('2026-03-20T12:00:00.000Z');
    expect(formatted).toContain('20'); // día
    expect(formatted).toContain('2026'); // año
  });

  it('should have proper default tabs', () => {
    expect(component.tabs.length).toBeGreaterThan(0);
    const summaryTab = component.tabs.find((t) => t.id === 'summary');
    expect(summaryTab?.label).toBe('Resumen');
  });

  it('should complete ngOnChanges without error', () => {
    expect(() => component.ngOnChanges()).not.toThrow();
  });

  it('should properly unsubscribe on destroy', () => {
    spyOn(component['destroy$'], 'next').and.callThrough();
    spyOn(component['destroy$'], 'complete').and.callThrough();
    component.ngOnDestroy();
    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });
});
