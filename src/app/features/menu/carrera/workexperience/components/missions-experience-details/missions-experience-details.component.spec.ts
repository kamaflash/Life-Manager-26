import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MissionsExperienceDetailsComponent } from './missions-experience-details.component';

describe('MissionsExperienceDetailsComponent', () => {
  let component: MissionsExperienceDetailsComponent;
  let fixture: ComponentFixture<MissionsExperienceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MissionsExperienceDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MissionsExperienceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
