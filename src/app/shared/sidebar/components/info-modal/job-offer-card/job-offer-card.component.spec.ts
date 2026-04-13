import { ComponentFixture, TestBed } from '@angular/core/testing';
import { JobOfferCardComponent, JobOffer } from './job-offer-card.component';
import { NO_ERRORS_SCHEMA } from '@angular/core';

describe('JobOfferCardComponent', () => {
  let component: JobOfferCardComponent;
  let fixture: ComponentFixture<JobOfferCardComponent>;

  const mockJobOffer: JobOffer = {
    id: 1,
    title: 'Test Job',
    description: 'Job description',
    category: 'TECHNOLOGY',
    requiredEducationLevel: 'BACHELOR',
    minXp: 3,
    active: true,
    contractType: 'FULL_TIME',
    workModality: 'HYBRID',
    salaryMin: 2000,
    salaryMax: 4000,
    location: 'Remote',
    remoteFriendly: true,
    visaSponsorship: false,
    perks: 'Perks test',
    requiredSkills: ['git', 'teamwork'],
    companyId: 10,
    companyName: 'Test Company',
    experienceRequired: null,
    vacancies: [
      {
        id: 1,
        salary: 2000,
        payNumber: 12,
        active: true,
        availableSlots: 1,
        positionId: null,
      },
      { id: 2, salary: 2500, payNumber: 12, active: false, positionId: null },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JobOfferCardComponent],
      schemas: [NO_ERRORS_SCHEMA], // 🔥 evita NG0201
    }).compileComponents();

    fixture = TestBed.createComponent(JobOfferCardComponent);
    component = fixture.componentInstance;
    component.jobOffer = mockJobOffer;
    fixture.detectChanges();
  });

  // ------------------------------------------------------------
  // CREACIÓN
  // ------------------------------------------------------------
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // ------------------------------------------------------------
  // FORMATOS
  // ------------------------------------------------------------
  it('should format currency correctly', () => {
    const result = component.formatCurrency(1500);
    expect(result).toContain('€');
  });

  it('should format date correctly', () => {
    const result = component.formatDate('2026-03-20');
    expect(result).toBe('20/03/26');
  });

  it('should return empty string if date is undefined', () => {
    expect(component.formatDate(undefined)).toBe('');
  });

  it('should calculate annual salary correctly', () => {
    expect(component.getAnnualSalary(2000, 12)).toBe(24000);
  });

  // ------------------------------------------------------------
  // LABELS
  // ------------------------------------------------------------
  it('should return category label', () => {
    expect(component.getCategoryLabel('TECHNOLOGY')).toBe('Tecnología');
  });

  it('should return unknown category as is', () => {
    expect(component.getCategoryLabel('UNKNOWN')).toBe('UNKNOWN');
  });

  it('should return education level label', () => {
    expect(component.getEducationLevelLabel('BACHELOR')).toBe('Grado');
  });

  it('should return skill label', () => {
    expect(component.getSkillLabel('git')).toBe('Git');
  });

  it('should format unknown skill', () => {
    expect(component.getSkillLabel('unknown_skill')).toBe('unknown skill');
  });

  it('should return contract type label', () => {
    expect(component.getContractTypeLabel('FULL_TIME')).toBe(
      'Jornada completa',
    );
  });

  it('should return work modality label', () => {
    expect(component.getWorkModalityLabel('HYBRID')).toBe('Híbrido');
  });

  // ------------------------------------------------------------
  // MÉTODOS AUXILIARES
  // ------------------------------------------------------------
  it('should count available slots correctly', () => {
    expect(component.getAvailableSlotsCount()).toBe(1);
  });

  it('should return 0 if no jobOffer', () => {
    component.jobOffer = undefined;
    expect(component.getAvailableSlotsCount()).toBe(0);
  });

  it('should format required skills labels', () => {
    const result = component.getRequiredSkillsLabels(['git', 'teamwork']);
    expect(result).toBe('Git, Equipo');
  });

  it('should return empty string for empty required skills', () => {
    expect(component.getRequiredSkillsLabels([])).toBe('');
  });

  it('should format optional skills labels', () => {
    const result = component.getOptionalSkillsLabels([
      'git',
      'problem_solving',
    ]);
    expect(result).toBe('Git, Resolución');
  });

  it('should return empty string for optional skills', () => {
    expect(component.getOptionalSkillsLabels([])).toBe('');
  });

  // ------------------------------------------------------------
  // EVENTOS
  // ------------------------------------------------------------
  it('should emit apply event', (done) => {
    component.apply.subscribe((id) => {
      expect(id).toBe(123);
      done();
    });
    component.applyToVacancy(123);
  });

  it('should emit backDetails event', (done) => {
    component.backDetails.subscribe(() => {
      expect(true).toBeTrue();
      done();
    });
    component.saveJobOffer();
  });

  it('should emit subscribe event with jobOffer', (done) => {
    component.subscribe.subscribe((job) => {
      expect(job).toEqual(mockJobOffer);
      done();
    });
    component.shareJobOffer();
  });
});
