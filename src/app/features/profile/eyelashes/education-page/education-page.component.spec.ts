import { ComponentFixture, TestBed } from '@angular/core/testing';
import { EducationPageComponent } from './education-page.component';
import { CommonModule } from '@angular/common';
import { Character } from '../../../../core/interfaces';

describe('EducationPageComponent', () => {
  let component: EducationPageComponent;
  let fixture: ComponentFixture<EducationPageComponent>;

  const mockCharacter: Character = {
    id: '1',
    name: 'Test User',
    age: 25,
    gender: 'male',
    avatar: '',
    interests: ['technology', 'stable_career', 'finish_studies', 'travel'],
    skills: {},
    stats: { energy: 100 },
    accounts: [],
    jobs: [],
  } as any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EducationPageComponent, CommonModule], // ✅ IMPORTS para standalone
    }).compileComponents();

    fixture = TestBed.createComponent(EducationPageComponent);
    component = fixture.componentInstance;
    component.character = mockCharacter;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default config', () => {
    expect(component.config.viewMode).toBe('table');
    expect(component.config.itemsPerPage).toBe(50);
    expect(component.config.showFilters).toBe(true);
    expect(component.config.showSearch).toBe(true);
    expect(component.config.showActions).toBe(true);
    expect(component.config.selectable).toBe(false);
    expect(component.config.stickyHeader).toBe(true);
  });

  it('should initialize default properties', () => {
    expect(component.columns).toEqual([]);
    expect(component.actions).toEqual([]);
    expect(component.totalItems).toBe(0);
    expect(component.pageSelect).toBe(0);
    expect(component.trainingId).toBe(null);
    expect(component.showSaveNotification).toBe(false);
    expect(component.showDetails).toBe(false);
    expect(component.isLoading).toBe(false);
    expect(component.isLoadingStudy).toBe(false);
    expect(component.pa).toBe(0);
    expect(component.isProcessable).toBe(true);
  });
});
