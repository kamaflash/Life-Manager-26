import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';

import { CalendarpageComponent } from './calendarpage.component';
import { UserService } from '../../models/services/users/users.service';
import { I18nService } from '../../core/services/i18n.service';

describe('CalendarpageComponent', () => {
  let component: CalendarpageComponent;
  let fixture: ComponentFixture<CalendarpageComponent>;

  beforeEach(async () => {
    const userServiceMock = {
      user: { persons: { id: 1 } },
    };
    const i18nServiceMock = {
      translate: jasmine.createSpy('translate').and.returnValue('translated'),
      init: jasmine.createSpy('init'),
    };

    await TestBed.configureTestingModule({
      imports: [CalendarpageComponent, HttpClientTestingModule],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        { provide: I18nService, useValue: i18nServiceMock },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CalendarpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
