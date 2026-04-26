import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { of } from 'rxjs';
import { FinancesPageComponent } from './finances-page.component';
import { BaseService } from '../../../../models/services/base/base-service.service';
import { UserService } from '../../../../models/services/users/users.service';
import { TableConfigService } from '../../../../models/services/table-config.service';
import { I18nService } from '../../../../core/services/i18n.service';

describe('FinancesPageComponent', () => {
  let component: FinancesPageComponent;
  let fixture: ComponentFixture<FinancesPageComponent>;
  let baseServiceSpy: jasmine.SpyObj<BaseService>;

  const mockCharacter = {
    accounts: [
      {
        id: 1,
        transactions: [],
      },
    ],
  } as any;

  beforeEach(async () => {
    baseServiceSpy = jasmine.createSpyObj('BaseService', ['getItems']);

    await TestBed.configureTestingModule({
      imports: [FinancesPageComponent, HttpClientTestingModule],
      providers: [
        { provide: BaseService, useValue: baseServiceSpy },
        { provide: UserService, useValue: {} },
        { provide: TableConfigService, useValue: {} },
        { provide: I18nService, useValue: { translate: jasmine.createSpy('translate').and.returnValue('translated'), init: jasmine.createSpy('init') } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(FinancesPageComponent);
    component = fixture.componentInstance;

    component.character = mockCharacter;

    baseServiceSpy.getItems.and.returnValue(
      of({
        trasactions: [],
        balance: 1000,
        incomes: 2000,
        expenses: 1000,
      }),
    );

    fixture.detectChanges();
  });

  // ========================
  // INIT
  // ========================
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should call getTransactions on init', () => {
    expect(baseServiceSpy.getItems).toHaveBeenCalled();
  });

  it('should set transactions data correctly', () => {
    expect(component.transactions).toEqual([]);
    expect(component.balance).toBe(1000);
    expect(component.incomes).toBe(2000);
    expect(component.expenses).toBe(1000);
  });

  // ========================
  // FORMAT
  // ========================
  it('should format currency correctly', () => {
    const result = component.formatCurrency(1234.5);
    expect(result).toContain('€');
  });

  // ========================
  // TOGGLE
  // ========================
  it('should toggle transactions expansion', () => {
    const initial = component.isTransactionsExpanded;
    component.toggleTransactions();
    expect(component.isTransactionsExpanded).toBe(!initial);
  });

  // ========================
  // ACCOUNT TRANSACTIONS
  // ========================
  it('should return transactions for account', () => {
    const result = component.getTransactionsForAccount(1);
    expect(result).toEqual([]);
  });

  it('should return empty array if account not found', () => {
    const result = component.getTransactionsForAccount(999);
    expect(result).toEqual([]);
  });

  // ========================
  // ROW CLICK
  // ========================
  it('should open modal on row click', () => {
    const mockResponse = { data: 'test' };
    baseServiceSpy.getItems.and.returnValue(of(mockResponse));

    component.onRowClick({ trainingId: 10 });

    expect(component.showModal).toBeTrue();
    expect(component.row).toEqual(mockResponse);
  });

  // ========================
  // TABLE EVENTS
  // ========================
  it('should handle load more', () => {
    spyOn(console, 'log');
    component.onLoadMore();
    expect(console.log).toHaveBeenCalled();
  });

  it('should handle selection change', () => {
    spyOn(console, 'log');
    component.onSelectionChange([1, 2]);
    expect(console.log).toHaveBeenCalled();
  });

  it('should handle bulk action', () => {
    spyOn(console, 'log');
    component.onBulkAction([1, 2]);
    expect(console.log).toHaveBeenCalled();
  });

  it('should handle plus data', () => {
    spyOn(console, 'log');
    component.onPlusData([1]);
    expect(console.log).toHaveBeenCalled();
  });

  // ========================
  // COLUMNS GENERATION
  // ========================
  it('should generate columns correctly', () => {
    const columns = component['generateColumnsFromCourseSearch']([]);
    expect(columns.length).toBeGreaterThan(0);
  });

  it('should render description column with icon', () => {
    const columns = component['generateColumnsFromCourseSearch']([]);
    const descriptionColumn = columns.find((c) => c.key === 'description');

    const html = descriptionColumn?.render?.('Compra supermercado', {});
    expect(html).toContain('shopping_cart');
  });

  it('should render amount column correctly', () => {
    const columns = component['generateColumnsFromCourseSearch']([]);
    const amountColumn = columns.find((c) => c.key === 'amount');

    const result = amountColumn?.render?.(100, {});
    expect(result).toContain('€');
  });

  it('should render type column correctly', () => {
    const columns = component['generateColumnsFromCourseSearch']([]);
    const typeColumn = columns.find((c) => c.key === 'type');

    const result = typeColumn?.render?.('INCOME', { type: 'INCOME' });
    expect(result.text).toBe('Ingreso');
  });

  it('should render date column correctly', () => {
    const columns = component['generateColumnsFromCourseSearch']([]);
    const dateColumn = columns.find((c) => c.key === 'executedAt');

    const result = dateColumn?.render?.(new Date().toISOString(), {});
    expect(result).toContain('/');
  });
});
