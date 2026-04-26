import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InfoExperienceDetailsComponent } from './info-experience-details.component';

describe('InfoExperienceDetailsComponent', () => {
  let component: InfoExperienceDetailsComponent;
  let fixture: ComponentFixture<InfoExperienceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoExperienceDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InfoExperienceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
