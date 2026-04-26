import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { WorkPageComponent } from './work-page.component';
import { I18nService } from '../../../../core/services/i18n.service';

describe('WorkPageComponent', () => {
  let component: WorkPageComponent;
  let fixture: ComponentFixture<WorkPageComponent>;

  beforeEach(async () => {
    const i18nServiceMock = {
      translate: jasmine.createSpy('translate').and.returnValue('translated'),
      init: jasmine.createSpy('init'),
    };

    await TestBed.configureTestingModule({
      imports: [WorkPageComponent, HttpClientTestingModule],
      providers: [
        { provide: I18nService, useValue: i18nServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WorkPageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
