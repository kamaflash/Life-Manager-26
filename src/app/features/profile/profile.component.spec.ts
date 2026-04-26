import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProfileComponent } from './profile.component';
import { of, Subject } from 'rxjs';
import { UserService } from '../../models/services/users/users.service';
import { BaseService } from '../../models/services/base/base-service.service';
import { Character } from '../../core/interfaces';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { I18nService } from '../../core/services/i18n.service';

describe('ProfileComponent', () => {
  let component: ProfileComponent;
  let fixture: ComponentFixture<ProfileComponent>;

  let userServiceMock: any;
  let baseServiceMock: any;

  const userChange$ = new Subject<any>();

  const mockCharacter: Character = {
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
  } as any;

  beforeEach(async () => {
    userServiceMock = {
      userChange: userChange$.asObservable(),
    };

    baseServiceMock = {};

    const i18nServiceMock = {
      translate: jasmine.createSpy('translate').and.returnValue('translated'),
      init: jasmine.createSpy('init'),
    };

    await TestBed.configureTestingModule({
      imports: [ProfileComponent],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: BaseService, useValue: baseServiceMock },
        { provide: I18nService, useValue: i18nServiceMock },
      ],
      schemas: [NO_ERRORS_SCHEMA], // 👈 ignora hijos standalone (clave)
    }).compileComponents();

    fixture = TestBed.createComponent(ProfileComponent);
    component = fixture.componentInstance;

    component.character = mockCharacter;

    fixture.detectChanges();
  });

  afterEach(() => {
    userChange$.complete();
  });

  // =========================
  // TESTS
  // =========================

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should set active tab', () => {
    component.setActiveTab('skills');
    expect(component.activeTab).toBe('skills');
  });

  it('should return correct active tab label', () => {
    component.setActiveTab('finances');
    expect(component.getActiveTabLabel()).toBe('Finanzas');
  });

  it('should format date correctly', () => {
    const result = component.formatDate('2024-01-01');
    expect(result).toContain('2024');
  });

  //   it('should load character from userService on init if not provided', () => {
  //   component.character = undefined as any;

  //   fixture.detectChanges(); // 👈 dispara ngOnInit

  //   userChange$.next({
  //     persons: mockCharacter
  //   });

  //   fixture.detectChanges();

  //   expect(component.character).toEqual(mockCharacter);
  // });

  it('should clean up on destroy', () => {
    spyOn(component['destroy$'], 'next');
    spyOn(component['destroy$'], 'complete');

    component.ngOnDestroy();

    expect(component['destroy$'].next).toHaveBeenCalled();
    expect(component['destroy$'].complete).toHaveBeenCalled();
  });
});
