import { ComponentFixture, TestBed } from '@angular/core/testing';

import { IrpfExperienceDetailsComponent } from './irpf-experience-details.component';

describe('IrpfExperienceDetailsComponent', () => {
  let component: IrpfExperienceDetailsComponent;
  let fixture: ComponentFixture<IrpfExperienceDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [IrpfExperienceDetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(IrpfExperienceDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
