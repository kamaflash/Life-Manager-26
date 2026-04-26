import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { StatusPageComponent } from './status-page.component';
import { I18nService } from '../../../../core/services/i18n.service';

describe('StatusPageComponent', () => {
  let component: StatusPageComponent;
  let fixture: ComponentFixture<StatusPageComponent>;

  beforeEach(async () => {
    const i18nServiceMock = {
      translate: jasmine.createSpy('translate').and.returnValue('translated'),
      init: jasmine.createSpy('init'),
    };

    await TestBed.configureTestingModule({
      imports: [StatusPageComponent, HttpClientTestingModule],
      providers: [
        { provide: I18nService, useValue: i18nServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(StatusPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
