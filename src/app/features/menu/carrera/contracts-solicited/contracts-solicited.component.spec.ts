import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ContractsSolicitedComponent } from './contracts-solicited.component';

describe('ContractsSolicitedComponent', () => {
  let component: ContractsSolicitedComponent;
  let fixture: ComponentFixture<ContractsSolicitedComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContractsSolicitedComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ContractsSolicitedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
