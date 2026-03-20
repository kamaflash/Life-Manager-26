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
    interests: [
      'technology',
      'stable_career',
      'finish_studies',
      'travel',
    ],
    skills: {},
    stats: { energy: 100 },
    accounts: [],
    jobs: [],
  }as any;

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

  it('should return grouped interests correctly', () => {
    const groups = component.getInterestGroups();
    expect(groups.length).toBe(3);

    expect(groups[0].category).toBe('Intereses Profesionales');
    expect(groups[0].items).toContain('technology');

    expect(groups[1].category).toBe('Metas a Largo Plazo');
    expect(groups[1].items).toContain('stable_career');
    expect(groups[1].items).toContain('travel');

    expect(groups[2].category).toBe('Metas Inmediatas');
    expect(groups[2].items).toContain('finish_studies');
  });

  it('should return correct label for known interest', () => {
    expect(component.getInterestLabel('technology')).toBe('Tecnología');
    expect(component.getInterestLabel('stable_career')).toBe('Carrera estable');
  });

  it('should return formatted label for unknown interest', () => {
    expect(component.getInterestLabel('unknown_interest')).toBe('unknown interest');
  });
});
