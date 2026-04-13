import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CourseCardComponent } from './course-card.component';
import { EventEmitter } from '@angular/core';

describe('CourseCardComponent', () => {
  let component: CourseCardComponent;
  let fixture: ComponentFixture<CourseCardComponent>;

  const mockCourse = {
    id: '1',
    name: 'Curso Test',
    category: 'technology',
    difficulty: 'BASIC',
    career: 'technology',
    type: 'COURSE',
    educationLevel: 'bachelor',
    active: true,
    locked: false,
    xp: null,
    cost: 100,
    stats: {
      intelligence: 50,
      charisma: 20,
      finances: 200,
    },
  } as any;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CourseCardComponent], // 🔹 IMPORTANTE: usar imports para standalone
    }).compileComponents();

    fixture = TestBed.createComponent(CourseCardComponent);
    component = fixture.componentInstance;
    component.course = { ...mockCourse };
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should return correct labels', () => {
    expect(component.getCategoryLabel('technology')).toBe('Tecnología');
    expect(component.getDifficultyLabel('BASIC')).toBe('Básico');
    expect(component.getCareerLabel('technology')).toBe('Tecnología');
    expect(component.getTypeLabel('COURSE')).toBe('Curso');
    expect(component.getEducationLevelLabel('bachelor')).toBe('Licenciatura');
  });

  it('should return status class and text correctly', () => {
    expect(component.getStatusClass()).toBe('active');
    expect(component.getStatusText()).toBe('Disponible');

    component.course.active = false;
    expect(component.getStatusClass()).toBe('inactive');
    expect(component.getStatusText()).toBe('Inactivo');

    component.course.active = true;
    component.course.locked = true;
    expect(component.getStatusClass()).toBe('locked');
    expect(component.getStatusText()).toBe('Bloqueado');
  });

  it('should return button text and icon correctly', () => {
    component.course.locked = true;
    expect(component.getButtonText()).toBe('Bloqueado');
    expect(component.getButtonIcon()).toBe('lock');

    component.course.locked = false;
    component.course.active = false;
    expect(component.getButtonText()).toBe('Inactivo');
    expect(component.getButtonIcon()).toBe('pause');

    component.course.active = true;
    component.course.xp = 10;
    expect(component.getButtonText()).toBe('Continuar');
    expect(component.getButtonIcon()).toBe('play_arrow');

    component.course.xp = null;
    expect(component.getButtonText()).toBe('Suscribirse');
    expect(component.getButtonIcon()).toBe('school');
  });

  it('should emit subscribe event on onSubscribeClick if active and not locked', () => {
    spyOn(component.subscribe, 'emit');

    component.course.active = true;
    component.course.locked = false;
    component.onSubscribeClick();
    expect(component.subscribe.emit).toHaveBeenCalledWith(component.course);

    component.course.active = false;
    component.onSubscribeClick();
    expect(component.subscribe.emit).toHaveBeenCalledTimes(1);

    component.course.active = true;
    component.course.locked = true;
    component.onSubscribeClick();
    expect(component.subscribe.emit).toHaveBeenCalledTimes(1);
  });

  it('should emit back event on back()', () => {
    spyOn(component.backDetails, 'emit');
    component.back();
    expect(component.backDetails.emit).toHaveBeenCalledWith(false);
  });

  it('should correctly calculate setDisabledButton', () => {
    component.balance = 50;
    expect(component.setDisabledButton({ ...component.course })).toBeTrue();

    component.balance = 150;
    expect(component.setDisabledButton({ ...component.course })).toBeFalse();
  });

  it('should return correct stats array', () => {
    const stats = component.getStatsArray();
    expect(stats.length).toBe(3);
    expect(stats).toContain(
      jasmine.objectContaining({
        key: 'intelligence',
        label: 'Inteligencia',
        value: 50,
      }),
    );
    expect(stats).toContain(
      jasmine.objectContaining({
        key: 'charisma',
        label: 'Carisma',
        value: 20,
      }),
    );
    expect(stats).toContain(
      jasmine.objectContaining({
        key: 'finances',
        label: 'Finanzas',
        value: 200,
      }),
    );
  });

  it('should return correct stat icon', () => {
    expect(component.getStatIcon('intelligence')).toBe('psychology');
    expect(component.getStatIcon('charisma')).toBe('people');
    expect(component.getStatIcon('unknown')).toBe('info');
  });

  it('should calculate stat percentage correctly', () => {
    expect(component.getStatPercentage(50, 'intelligence')).toBe(50);
    expect(component.getStatPercentage(120, 'intelligence')).toBe(100); // no más de 100
    expect(component.getStatPercentage(500, 'finances')).toBe(50); // 500/1000*100
  });

  it('ngOnChanges should update balance', () => {
    component.balance = 0;
    component.ngOnChanges({
      balance: {
        currentValue: 200,
        previousValue: 0,
        firstChange: false,
        isFirstChange: () => false,
      },
    } as any);
    expect(component.balance).toBe(200);
  });
});
