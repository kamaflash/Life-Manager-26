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

    // Mock de character con skills como objetos completos
    component.character = {
      id: 1,
      name: 'Test Character',
      skills: {
        math_logic: { keyValue: 'math_logic', level: 1, xp: 80, locked: false },
        creativity: { keyValue: 'creativity', level: 2, xp: 70, locked: false },
        leadership: { keyValue: 'leadership', level: 3, xp: 60, locked: true },
      },
    } as unknown as Character;

    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should return an array of skills', () => {
    const skillsArray = component.getSkillsArray();
    expect(skillsArray.length).toBe(3);
    expect(skillsArray[0]).toEqual({
      keyValue: 'math_logic',
      level: 1,
      xp: 80,
      locked: false,
    });
  });

  it('should return correct icon for each skill', () => {
    expect(component.getSkillIcon('math_logic')).toBe('calculate');
    expect(component.getSkillIcon('creativity')).toBe('palette');
    expect(component.getSkillIcon('leadership')).toBe('star');
    expect(component.getSkillIcon('unknown')).toBe('psychology'); // default
  });

  it('should return correct label for each skill', () => {
    expect(component.getSkillLabel('math_logic')).toBe('Matemáticas y Lógica');
    expect(component.getSkillLabel('creativity')).toBe('Creatividad');
    expect(component.getSkillLabel('leadership')).toBe('Liderazgo');
    expect(component.getSkillLabel('unknown_skill')).toBe('UNKNOWN SKILL'); // fallback
    expect(component.getSkillLabel(null)).toBe('—');
    expect(component.getSkillLabel(undefined)).toBe('—');
  });
});
