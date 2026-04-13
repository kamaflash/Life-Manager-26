import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractExperienceComponent } from './contract-experience.component';

describe('ContractExperienceComponent', () => {
  let component: ContractExperienceComponent;
  let fixture: ComponentFixture<ContractExperienceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContractExperienceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContractExperienceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
