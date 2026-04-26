import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationsAdminComponent } from './notifications-admin.component';
import { UserService } from '../../models/services/users/users.service';
import { BaseService } from '../../models/services/base/base-service.service';
import { TableConfigService } from '../../models/services/table-config.service';
import { of } from 'rxjs';
import { Character } from '../../core/interfaces';
import { I18nService } from '../../core/services/i18n.service';

describe('NotificationsAdminComponent', () => {
  let component: NotificationsAdminComponent;
  let fixture: ComponentFixture<NotificationsAdminComponent>;
  let userService: jasmine.SpyObj<UserService>;
  let baseService: jasmine.SpyObj<BaseService>;
  let tableConfigService: jasmine.SpyObj<TableConfigService>;

  beforeEach(async () => {
    const userServiceSpy = jasmine.createSpyObj(
      'UserService',
      ['getUser', 'reloadData'],
      {
        userChange: of(null),
        user: { persons: { accounts: [{ balance: 100 }] } },
        paChange: of(5),
      },
    );
    const baseServiceSpy = jasmine.createSpyObj('BaseService', ['getItems']);
    const tableConfigServiceSpy = jasmine.createSpyObj('TableConfigService', [
      'getTableConfig',
    ]);

    const i18nServiceSpy = jasmine.createSpyObj('I18nService', ['translate', 'init']);
    i18nServiceSpy.translate.and.returnValue('translated');
    i18nServiceSpy.init.and.returnValue(void 0);

    await TestBed.configureTestingModule({
      imports: [NotificationsAdminComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: BaseService, useValue: baseServiceSpy },
        { provide: TableConfigService, useValue: tableConfigServiceSpy },        { provide: I18nService, useValue: i18nServiceSpy },      ],
    }).compileComponents();

    userService = TestBed.inject(UserService) as jasmine.SpyObj<UserService>;
    baseService = TestBed.inject(BaseService) as jasmine.SpyObj<BaseService>;
    tableConfigService = TestBed.inject(
      TableConfigService,
    ) as jasmine.SpyObj<TableConfigService>;

    fixture = TestBed.createComponent(NotificationsAdminComponent);
    component = fixture.componentInstance;
  });

  describe('Initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize default properties', () => {
      expect(component.notifications).toEqual([]);
      expect(component.totalItems).toBe(0);
      expect(component.pageSelect).toBe(0);
      expect(component.itemsPerPage).toBe(10);
      expect(component.loading).toBe(false);
      expect(component.selectedNotification).toBe(null);
      expect(component.selectedResourceData).toBe(null);
      expect(component.loadingDetails).toBe(false);
    });
  });

  describe('Input Bindings', () => {
    it('should accept character input', () => {
      const mockCharacter: Character = {
        id: '1',
        username: 'testuser',
        email: 'test@example.com',
        accounts: [],
      } as any;

      component.character = mockCharacter;
      expect(component.character).toEqual(mockCharacter);
    });
  });
});
