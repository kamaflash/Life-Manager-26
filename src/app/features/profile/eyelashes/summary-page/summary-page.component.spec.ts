import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SummaryPageComponent } from './summary-page.component';
import { Router } from '@angular/router';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { of } from 'rxjs';
import { I18nService } from '../../../../core/services/i18n.service';

// ---------------- MOCKS ----------------

class MockRouter {
  navigate = jasmine.createSpy('navigate');
}

class MockUserService {
  user = { persons: { id: 1 } };

  reloadData = jasmine.createSpy('reloadData');
}

class MockBaseService {
  putItem() {
    return of({
      id: 1,
      name: 'Updated Name',
      interests: [],
      skills: {},
    });
  }
}

class MockI18nService {
  translate = jasmine.createSpy('translate').and.returnValue('translated');
  init = jasmine.createSpy('init');
}

// ---------------- TEST ----------------

describe('SummaryPageComponent', () => {
  let component: SummaryPageComponent;
  let fixture: ComponentFixture<SummaryPageComponent>;
  let userService: MockUserService;

  const mockCharacter: any = {
    id: 1,
    name: 'Test',
    gender: 'male',
    interests: ['technology', 'travel', 'learn_skill'],
    skills: {
      skill1: { level: 5, locked: false },
      skill2: { level: 2, locked: true },
      skill3: { level: 8, locked: false },
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SummaryPageComponent], // standalone
      providers: [
        { provide: Router, useClass: MockRouter },
        { provide: UserService, useClass: MockUserService },
        { provide: BaseService, useClass: MockBaseService },
        { provide: I18nService, useClass: MockI18nService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SummaryPageComponent);
    component = fixture.componentInstance;
    userService = TestBed.inject(UserService) as any;

    component.character = mockCharacter;

    fixture.detectChanges();
  });

  // ------------------------------------------------------------
  // CREACIÓN
  // ------------------------------------------------------------
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ------------------------------------------------------------
  // UI STATE
  // ------------------------------------------------------------
  it('should open modal on editCharacter', () => {
    component.editCharacter();
    expect(component.showModal).toBeTrue();
  });

  it('should change active tab', () => {
    component.setActiveTab('skills');
    expect(component.activeTab).toBe('skills');
  });

  // ------------------------------------------------------------
  // LABELS Y HELPERS
  // ------------------------------------------------------------
  it('should return correct emoji', () => {
    expect(component.getCharacterEmoji(mockCharacter)).toBe('👨');
  });

  it('should return correct gender label', () => {
    expect(component.getGenderLabel('female')).toBe('Mujer');
  });

  it('should return formatted interest label', () => {
    expect(component.getInterestLabel('technology')).toBe('Tecnología');
    expect(component.getInterestLabel('unknown_value')).toBe('unknown value');
  });

  it('should return skill label correctly', () => {
    expect(component.getSkillLabel('math_logic')).toBe('Matemáticas y Lógica');
    expect(component.getSkillLabel('custom_skill')).toBe('CUSTOM SKILL');
    expect(component.getSkillLabel(null)).toBe('—');
  });

  it('should return skill icon', () => {
    expect(component.getSkillIcon('math_logic')).toBe('calculate');
    expect(component.getSkillIcon('unknown')).toBe('psychology');
  });

  // ------------------------------------------------------------
  // INTEREST GROUPS
  // ------------------------------------------------------------
  it('should group interests correctly', () => {
    const groups = component.getInterestGroups();

    expect(groups.length).toBeGreaterThan(0);
    expect(
      groups.some((g) => g.category === 'Intereses Profesionales'),
    ).toBeTrue();
  });

  // ------------------------------------------------------------
  // SKILLS
  // ------------------------------------------------------------
  it('should return skills array', () => {
    const skills = component.getSkillsArray();
    expect(skills.length).toBe(3);
  });

  it('should return top skills sorted and filtered', () => {
    const topSkills = component.getTopSkills(2);

    expect(topSkills.length).toBe(2);
    expect(topSkills[0].level).toBeGreaterThanOrEqual(topSkills[1].level);
  });

  // ------------------------------------------------------------
  // FORM SUBMIT
  // ------------------------------------------------------------
  it('should submit form and update character', (done) => {
    const data = { name: 'New Name' };

    component.onFormSubmit(data);

    expect(component.isLoading).toBeTrue();

    setTimeout(() => {
      expect(component.isLoading).toBeFalse();
      expect(component.showModal).toBeFalse();
      expect(userService.reloadData).toHaveBeenCalled();
      done();
    }, 3000);
  });

  // ------------------------------------------------------------
  // MODAL
  // ------------------------------------------------------------
  it('should close modal', () => {
    component.showModal = true;

    component.closedModal();

    expect(component.showModal).toBeFalse();
    expect(userService.reloadData).toHaveBeenCalled();
  });
});
