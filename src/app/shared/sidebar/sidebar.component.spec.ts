import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { SidebarComponent } from './sidebar.component';
import { UserService } from '../../models/services/users/users.service';
import { BaseService } from '../../models/services/base/base-service.service';
import { Router } from '@angular/router';
import { of, Subject } from 'rxjs';

describe('SidebarComponent', () => {
  let component: SidebarComponent;
  let fixture: ComponentFixture<SidebarComponent>;
  let mockUserService: jasmine.SpyObj<UserService>;
  let mockBaseService: jasmine.SpyObj<BaseService>;
  let mockRouter: jasmine.SpyObj<Router>;

  beforeEach(async () => {
    const userServiceSpy = jasmine.createSpyObj('UserService', ['reloadData'], {
      user: { persons: { accounts: [{ balance: 100 }] } },
      paChange: of(5),
    });
    const baseServiceSpy = jasmine.createSpyObj('BaseService', ['getItems']);
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);

    await TestBed.configureTestingModule({
      imports: [SidebarComponent],
      providers: [
        { provide: UserService, useValue: userServiceSpy },
        { provide: BaseService, useValue: baseServiceSpy },
        { provide: Router, useValue: routerSpy },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SidebarComponent);
    component = fixture.componentInstance;
    mockUserService = TestBed.inject(
      UserService,
    ) as jasmine.SpyObj<UserService>;
    mockBaseService = TestBed.inject(
      BaseService,
    ) as jasmine.SpyObj<BaseService>;
    mockRouter = TestBed.inject(Router) as jasmine.SpyObj<Router>;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize expandedStates and balance on ngOnInit', () => {
    mockBaseService.getItems.and.returnValue(of([]));
    component.ngOnInit();
    expect(component.expandedStates.length).toBe(
      component.actionCategories.length,
    );
    expect(component.expandedStates[0]).toBeTrue();
    expect(component.balance).toBe(100);
  });

  it('should toggle accordion state', () => {
    component.expandedStates = [true, false, false];
    component.toggleAccordion(1);
    expect(component.expandedStates[1]).toBeTrue();
    component.toggleAccordion(0);
    expect(component.expandedStates[0]).toBeFalse();
  });

  it('should execute action "Buscar Trabajo" and open modal', () => {
    const action = { name: 'Buscar Trabajo' };
    const category = { name: 'Empleo' };
    component.executeAction(action, category);
    expect(component.tipeModal).toBe('searchJobs');
    expect(component.showModal).toBeTrue();
    expect(component.actionTitle).toBe('Buscar Trabajo');
  });

  it('should navigate to /scholarship when action is "Becas"', () => {
    const action = { name: 'Becas' };
    const category = { name: 'Formación' };
    component.executeAction(action, category);
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/scholarship']);
  });

  it('should format cost correctly', () => {
    expect(component.formatCost(5, 'search')).toBe('5 PA');
    expect(component.formatCost(0, 'subscribe')).toBe('0 PA');
    expect(component.formatCost('Gratis', 'none')).toBe('Gratis PA');
  });

  it('should toggle sidebar', () => {
    component.sidebarOpen = true;
    component.toggleSidebar();
    expect(component.sidebarOpen).toBeFalse();
    component.toggleSidebar();
    expect(component.sidebarOpen).toBeTrue();
  });

  it('should close modal and reset tipeModal', () => {
    component.showModal = true;
    component.tipeModal = 'test';
    component.closedModal();
    expect(mockUserService.reloadData).toHaveBeenCalled();
    expect(component.showModal).toBeFalse();
    expect(component.tipeModal).toBe('null');
  });

  it('should emit notification on setNotification', () => {
    spyOn(component.notifications, 'emit');
    component.selectedProduct = { name: 'Producto Test' };
    component.setNotification();
    expect(mockUserService.reloadData).toHaveBeenCalledTimes(2); // cerrado modal + setNotification
    expect(component.notifications.emit).toHaveBeenCalledWith(
      component.selectedProduct,
    );
  });

  it('should fetch products in getAllProducts', fakeAsync(() => {
    const mockProducts = [
      { name: 'Producto1', category: 'finanzas', pa: 5 },
      { name: 'Producto2', category: 'social', pa: 2 },
    ];
    mockBaseService.getItems.and.returnValue(of(mockProducts));

    component.getAllProducts();
    tick();

    expect(component.products).toEqual(mockProducts);
    // Comprueba que las categorías recibieron los productos correspondientes
    const finanzasCategory = component.actionCategories.find(
      (c) => c.id === 'finanzas',
    );
    expect(finanzasCategory?.actions.length).toBeGreaterThan(0);
    expect(finanzasCategory?.actions[0].name).toBe('Producto1');
  }));
});
