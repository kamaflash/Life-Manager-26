import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EmploymentOfficeComponent } from './employment-office.component';

describe('EmploymentOfficeComponent', () => {
  let component: EmploymentOfficeComponent;
  let fixture: ComponentFixture<EmploymentOfficeComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EmploymentOfficeComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EmploymentOfficeComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
