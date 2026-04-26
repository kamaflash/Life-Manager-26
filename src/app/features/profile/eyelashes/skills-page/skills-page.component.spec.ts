import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SkillsPageComponent } from './skills-page.component';
import { CommonModule } from '@angular/common';
import { Character } from '../../../../core/interfaces';

describe('SkillsPageComponent', () => {
  let component: SkillsPageComponent;
  let fixture: ComponentFixture<SkillsPageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SkillsPageComponent, CommonModule], // Standalone component
    }).compileComponents();

    fixture = TestBed.createComponent(SkillsPageComponent);
    component = fixture.componentInstance;

    // Mock de character
    component.character = {
      id: 1,
      name: 'Test Character',
      skills: {},
    } as unknown as Character;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default config', () => {
    expect(component.config.viewMode).toBe('table');
    expect(component.config.itemsPerPage).toBe(10);
    expect(component.config.showFilters).toBe(true);
    expect(component.config.showSearch).toBe(true);
    expect(component.config.showActions).toBe(true);
    expect(component.config.selectable).toBe(false);
    expect(component.config.stickyHeader).toBe(true);
  });

  it('should initialize default properties', () => {
    expect(component.skills).toEqual([]);
    expect(component.loading).toBe(false);
    expect(component.totalItems).toBe(0);
    expect(component.totalPages).toBe(0);
    expect(component.pageSelect).toBe(0);
    expect(component.pageSize).toBe(10);
    expect(component.sortBy).toBe('keyValue');
    expect(component.sortDir).toBe('asc');
    expect(component.searchKeyword).toBe('');
    expect(component.showDetails).toBe(false);
    expect(component.selectedSkill).toBe(null);
  });
});
