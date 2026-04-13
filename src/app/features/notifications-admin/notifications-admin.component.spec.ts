import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NotificationsAdminComponent } from './notifications-admin.component';
import { UserService } from '../../models/services/users/users.service';
import { BaseService } from '../../models/services/base/base-service.service';
import { TableConfigService } from '../../models/services/table-config.service';
import { of } from 'rxjs';
import { Character } from '../../core/interfaces';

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

    await TestBed.configureTestingModule({
      imports: [NotificationsAdminComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: BaseService, useValue: baseServiceSpy },
        { provide: TableConfigService, useValue: tableConfigServiceSpy },
      ],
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

    it('should initialize default config and empty arrays', () => {
      expect(component.config).toBeTruthy();
      expect(component.config.viewMode).toBe('table');
      expect(component.config.itemsPerPage).toBe(10);
      expect(component.config.showFilters).toBe(true);

      expect(component.columns).toEqual([]);
      expect(component.actions).toEqual([]);
      expect(component.transactions).toEqual([]);

      expect(component.financialSummary.totalBalance).toBe(0);
      expect(component.financialSummary.accountsCount).toBe(0);
      expect(component.isTransactionsExpanded).toBe(false);
      expect(component.loading).toBe(false);
      expect(component.showModal).toBe(false);
    });
  });

  describe('Currency Formatting', () => {
    it('should format positive, negative, decimal, and zero values', () => {
      expect(component.formatCurrency(100)).toContain('100');
      expect(component.formatCurrency(100.5)).toContain('100,50');
      expect(component.formatCurrency(-50)).toContain('50');
      expect(component.formatCurrency(0)).toContain('0');
    });
  });

  describe('Transactions Toggle', () => {
    it('should toggle transactions expanded state', () => {
      expect(component.isTransactionsExpanded).toBe(false);
      component.toggleTransactions();
      expect(component.isTransactionsExpanded).toBe(true);
      component.toggleTransactions();
      expect(component.isTransactionsExpanded).toBe(false);
    });
  });

  describe('Modal Management', () => {
    it('should show modal on row click and store response', (done) => {
      const mockCharacter: Character = {
        id: '1',
        username: 'testuser',
        email: 'test@example.com',
        accounts: [],
      } as any;

      component.character = mockCharacter;

      // Simulamos respuesta con la propiedad esperada
      const mockResponse = {
        notifications: [{ id: '1', title: 'Test Training' }],
      };
      baseService.getItems.and.returnValue(of(mockResponse));

      const row = { trainingId: '1' };
      component.onRowClick(row);

      setTimeout(() => {
        expect(component.showModal).toBe(true);
        expect(component.row).toEqual(mockResponse);
        done();
      }, 100);
    });
  });

  describe('Pagination', () => {
    it('should increment page and call getTransactions on load more', () => {
      const mockCharacter: Character = {
        id: '1',
        username: 'testuser',
        email: 'test@example.com',
        accounts: [],
      } as any;

      component.character = mockCharacter;
      const initialPage = component.pageSelect;

      // Simulamos respuesta con notifications como array
      const mockResponse = { notifications: [], totalItems: 0 };
      baseService.getItems.and.returnValue(of(mockResponse));

      spyOn(component, 'getTransactions');

      component.loadCoursesJobs();

      expect(component.pageSelect).toBe(initialPage + 1);
      expect(component.getTransactions).toHaveBeenCalled();
    });
  });

  describe('Table Event Handlers', () => {
    it('should handle action click, load more, selection change, bulk action, plus data', () => {
      expect(() => {
        component.onActionClick({
          action: { id: 'edit', label: '', icon: '' },
          row: {},
        });
        component.onLoadMore();
        component.onSelectionChange([]);
        component.onBulkAction([]);
        component.onPlusData([]);
      }).not.toThrow();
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
