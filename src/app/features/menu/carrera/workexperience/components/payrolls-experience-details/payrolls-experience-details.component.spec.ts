import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PayrollsExperienceDetailsComponent } from './payrolls-experience-details.component';

describe('PayrollsExperienceDetailsComponent', () => {
  let component: PayrollsExperienceDetailsComponent;
  let fixture: ComponentFixture<PayrollsExperienceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PayrollsExperienceDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PayrollsExperienceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
