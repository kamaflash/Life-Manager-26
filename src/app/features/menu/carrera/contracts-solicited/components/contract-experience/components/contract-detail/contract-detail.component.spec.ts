import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { ContractDetailComponent } from './contract-detail.component';
import { I18nService } from '../../../../../../../../core/auth.service';

describe('ContractDetailComponent', () => {
  let component: ContractDetailComponent;
  let fixture: ComponentFixture<ContractDetailComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ContractDetailComponent, HttpClientTestingModule],
      providers: [
        { provide: I18nService, useValue: { translate: jasmine.createSpy('translate').and.returnValue('translated'), init: jasmine.createSpy('init') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ContractDetailComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
