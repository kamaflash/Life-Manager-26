import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { UserService } from '../../../models/services/users/users.service';
import { BaseService } from '../../../models/services/base/base-service.service';
import { RouterTestingModule } from '@angular/router/testing';
import { of, throwError } from 'rxjs';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { SnackbarComponent } from '../../../shared/snackbar/snackbar.component';
import { FormDynamicComponent } from '../../../shared/form-dynamic/form-dynamic.component';

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let mockUserService: any;
  let mockBaseService: any;

  beforeEach(async () => {
    // Mocks
    mockUserService = {
      login: jasmine.createSpy('login').and.returnValue(of({})),
      user: null,
    };

    mockBaseService = {
      postItemSinToken: jasmine.createSpy('postItemSinToken'),
    };

    await TestBed.configureTestingModule({
      imports: [
        CommonModule,
        FormsModule,
        RouterTestingModule, // <-- Provee Router y ActivatedRoute
        LoginComponent, // Standalone component
        FormDynamicComponent,
        SnackbarComponent,
      ],
      providers: [
        { provide: UserService, useValue: mockUserService },
        { provide: BaseService, useValue: mockBaseService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should emit login event on submit()', () => {
    spyOn(component.login, 'emit');
    component.username = 'testuser';
    component.password = '123456';
    component.submit();
    expect(component.login.emit).toHaveBeenCalledWith({
      username: 'testuser',
      password: '123456',
    });
  });

  it('should handle error in onFormSubmit', fakeAsync(() => {
    const formData = { email: 'a@b.com', password: '123' };
    mockBaseService.postItemSinToken.and.returnValue(
      throwError(() => new Error('Fail')),
    );

    component.onFormSubmit(formData);
    tick();
    expect(component.error).toBe(true);
    tick(3000); // simula setTimeout
    expect(component.isLoading).toBe(false);
    expect(component.error).toBe(false);
  }));

  it('should call onSocialLogin and log mock data', () => {
    spyOn(console, 'log');
    component.onSocialLogin('google');
    expect(console.log).toHaveBeenCalledWith('Inicio de sesión con google');
    expect(console.log).toHaveBeenCalledWith(
      'Datos de red social:',
      jasmine.objectContaining({ email: 'usuario.google@gmail.com' }),
    );
  });

  it('applyTheme should set class and localStorage', () => {
    component.applyTheme('dark');
    expect(document.documentElement.classList.contains('dark')).toBeTrue();
    expect(localStorage.getItem('lm_theme')).toBe('dark');

    component.applyTheme('theme-indigo');
    expect(
      document.documentElement.classList.contains('theme-theme-indigo'),
    ).toBeTrue();
  });
});
