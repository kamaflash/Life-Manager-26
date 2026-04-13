import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InfoProductComponent } from './info-product.component';
import { of, throwError } from 'rxjs';
import { UserService } from '../../../../models/services/users/users.service';
import { BaseService } from '../../../../models/services/base/base-service.service';

// Mocks
class MockUserService {
  user = {
    persons: {
      id: 1,
    },
  };

  reloadData = jasmine.createSpy('reloadData');
}

class MockBaseService {
  postItem = jasmine.createSpy('postItem');
}

describe('InfoProductComponent', () => {
  let component: InfoProductComponent;
  let fixture: ComponentFixture<InfoProductComponent>;
  let userService: MockUserService;
  let baseService: MockBaseService;

  const mockProduct = {
    id: 10,
    name: 'Test Product',
    description: 'Desc',
    price: 100,
    category: 'product',
    active: true,
    effects: [{ category: 'ENERGY', value: 5 }],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InfoProductComponent],
      providers: [
        { provide: UserService, useClass: MockUserService },
        { provide: BaseService, useClass: MockBaseService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(InfoProductComponent);
    component = fixture.componentInstance;

    // ❌ No usar la clase del mock, usar el token real
    userService = TestBed.inject(UserService) as unknown as MockUserService;
    baseService = TestBed.inject(BaseService) as unknown as MockBaseService;

    component.product = mockProduct;

    fixture.detectChanges();
  });

  // --------------------------------------------------
  // BASIC
  // --------------------------------------------------
  it('should create', () => {
    expect(component).toBeTruthy();
  });

  // --------------------------------------------------
  // FORMAT METHODS
  // --------------------------------------------------
  it('should format currency correctly', () => {
    const result = component.formatCurrency(1000);
    expect(result).toContain('€');
  });

  it('should return category label', () => {
    const label = component.getCategoryLabel('product');
    expect(label).toBe('Producto');
  });

  it('should return effect label', () => {
    const label = component.getEffectLabel('ENERGY');
    expect(label).toBe('Energía');
  });

  it('should return default effect label if unknown', () => {
    const label = component.getEffectLabel('UNKNOWN');
    expect(label).toBe('UNKNOWN');
  });

  // --------------------------------------------------
  // SOLICITAR PRODUCTO (SUCCESS)
  // --------------------------------------------------
  it('should call API and emit closed on success', (done) => {
    baseService.postItem.and.returnValue(of({}));

    component.closed.subscribe((result) => {
      expect(result).toEqual(mockProduct);
      expect(component.isLoading).toBeFalse();
      expect(userService.reloadData).toHaveBeenCalled();
      done();
    });

    component.solicitarProducto(mockProduct);

    expect(component.isLoading).toBeTrue();
  });

  // --------------------------------------------------
  // SOLICITAR PRODUCTO (ERROR)
  // --------------------------------------------------
  it('should handle error when API fails', () => {
    baseService.postItem.and.returnValue(throwError(() => new Error('Error')));

    component.solicitarProducto(mockProduct);

    expect(component.isLoading).toBeFalse();
  });

  // --------------------------------------------------
  // EVENT EMITTER
  // --------------------------------------------------
  it('should emit closed manually', (done) => {
    component.closed.subscribe((value) => {
      expect(value).toEqual(mockProduct);
      done();
    });

    component.closed.emit(mockProduct);
  });
});
