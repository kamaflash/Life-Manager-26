import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { SearchComponent } from './search.component';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { TableConfigService } from '../../../../models/services/table-config.service';
import { of } from 'rxjs';
import { TableComponent } from '../../../table/table.component';
import { CourseCardComponent } from '../info-modal/course-card/course-card.component';
import { SnackbarComponent } from '../../../snackbar/snackbar.component';
import { JobOfferCardComponent } from '../info-modal/job-offer-card/job-offer-card.component';
import { ModalComponent } from '../../../modal/modal.component';
import { CommonModule } from '@angular/common';
import { I18nService } from '../../../../core/services/i18n.service';

describe('SearchComponent', () => {
  let component: SearchComponent;
  let fixture: ComponentFixture<SearchComponent>;
  let mockUserService: any;
  let mockBaseService: any;
  let mockTableConfig: any;

  beforeEach(async () => {
    mockUserService = {
      user: {
        persons: {
          id: 1,
          accounts: [{}], // evita error al leer accounts[0]
          jobs: [], // evita error al leer jobs
          xpAcademy: 0,
          xpJobs: 0,
          interests: ['technology'],
          city: '',
          skills: { skill1: { keyValue: 'skill1' } },
        },
      },
      reloadData: jasmine.createSpy('reloadData'),
      pa: 5,
    };

    mockBaseService = {
      getItems: jasmine
        .createSpy('getItems')
        .and.returnValue(of({ formations: [] })),
      postItem: jasmine.createSpy('postItem').and.returnValue(of({})),
    };

    mockTableConfig = {
      getCourseColumns: jasmine
        .createSpy('getCourseColumns')
        .and.returnValue([]),
    };

    const mockI18nService = {
      translate: jasmine.createSpy('translate').and.returnValue('translated text'),
      init: jasmine.createSpy('init'),
    };

    await TestBed.configureTestingModule({
      imports: [
        TableComponent,
        CourseCardComponent,
        SnackbarComponent,
        JobOfferCardComponent,
        ModalComponent,
        CommonModule,
      ],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: BaseService, useValue: mockBaseService },
        { provide: TableConfigService, useValue: mockTableConfig },
        { provide: I18nService, useValue: mockI18nService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SearchComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize account on ngOnInit', () => {
    component.ngOnInit();
    expect(component.account).toEqual(mockUserService.user.persons.accounts[0]);
  });

  it('should call baseService.getItems in loadCourses', fakeAsync(() => {
    component.typeSearch = 'course';
    component.loadCourses();
    tick();
    expect(mockBaseService.getItems).toHaveBeenCalled();
    expect(component.courses).toEqual([]);
  }));

  it('should call baseService.getItems in loadCourses for jobs', fakeAsync(() => {
    component.typeSearch = 'searchJobs';
    component.loadCourses();
    tick();
    expect(mockBaseService.getItems).toHaveBeenCalled();
  }));

  it('should map character training correctly in subscribe', fakeAsync(() => {
    const training = { id: 1, vacancies: [{ id: 10 }] };
    component.subscribe(training);
    tick(3000); // para simular el setTimeout
    expect(mockBaseService.postItem).toHaveBeenCalled();
    expect(mockUserService.reloadData).toHaveBeenCalled();
    expect(component.showSaveNotification).toBeTrue();
    expect(component.modalAlert).toBeFalse();
  }));
});
