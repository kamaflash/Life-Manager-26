import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FormConfig } from '../../../core/interfaces';
import { FormDynamicComponent } from '../../../shared/form-dynamic/form-dynamic.component';
import { UserService } from '../../../models/services/users/users.service';
import { BaseService } from '../../../models/services/base/base-service.service';
import { Router } from '@angular/router';
import { environment } from '../../../../enviroments/environment';
import { User } from '../../../core/auth.service';
import { SnackbarComponent } from '../../../shared/snackbar/snackbar.component';
import { TranslatePipe } from '../../../core/pipes/translate.pipe';
const endpoint = environment.baseUrlSpring + 'users';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    FormDynamicComponent,
    SnackbarComponent,
    TranslatePipe,
  ],
  template: `
    <div class="fixed inset-0 flex items-center justify-center">
      <div class="auth-card">
        <!-- Header -->
        <h2 class="auth-title">{{ 'auth.login.title' | translate }}</h2>
        <p class="auth-subtitle">{{ 'auth.login.subtitle' | translate }}</p>

        <!-- Form -->
        <app-form-dynamic
          [config]="registrationConfig"
          [isLoading]="isLoading"
          [isLogin]="true"
          [isRegister]="false"
          (formSubmit)="onFormSubmit($event)"
          (socialLogin)="onSocialLogin($event)"
        >
        </app-form-dynamic>
      </div>
    </div>
    <app-snackbar
      *ngIf="error"
      [message]="'auth.login.error.message' | translate"
      [title]="'auth.login.error.title' | translate"
      [type]="'error'"
      [duration]="3000"
      [position]="'top-right'"
    ></app-snackbar>
  `,
})
export class LoginComponent {
  username = '';
  password = '';

  @Output() login = new EventEmitter<{ username: string; password: string }>();
  @Output() createAccount = new EventEmitter<void>();

  isLoading = false;
  error = false;
  registrationConfig: FormConfig = {
    sections: [
      {
        fields: [
          {
            name: 'email',
            label: '',
            type: 'email',
            icon: 'email',
            placeholder: '',
            required: true,
            fullWidth: true,
          },
          {
            name: 'password',
            label: '',
            type: 'password',
            icon: 'lock',
            placeholder: '',
            required: true,
            fullWidth: true,
          },
          {
            name: 'submit',
            label: '',
            type: 'submit-button',
            fullWidth: true,
          },
        ],
      },
    ],
    columns: 2,
    showProgress: false,
    currentStep: 1,
    totalSteps: 1,
    showSocialLogin: true,
  };

  submit() {
    this.login.emit({
      username: this.username,
      password: this.password,
    });
  }

  constructor(
    private userService: UserService,
    private baseService: BaseService,
    private router: Router,
  ) {
    const saved = localStorage.getItem('lm_theme') || 'light';
    this.applyTheme(saved);
    if (localStorage.getItem('lm_compact') === '1')
      document.body.classList.add('compact');

    // Configurar las traducciones para el formulario
    this.setupFormTranslations();
  }

  private setupFormTranslations(): void {
    this.registrationConfig.sections[0].fields[0].label =
      'auth.login.form.email.label';
    this.registrationConfig.sections[0].fields[0].placeholder =
      'auth.login.form.email.placeholder';
    this.registrationConfig.sections[0].fields[1].label =
      'auth.login.form.password.label';
    this.registrationConfig.sections[0].fields[1].placeholder =
      'auth.login.form.password.placeholder';
    this.registrationConfig.sections[0].fields[2].label =
      'auth.login.form.submit.label';
  }

  /**
   * Maneja el envío del formulario de login
   */
  onFormSubmit(data: any): void {
    this.isLoading = true;

    const url = `${endpoint}/validate`;
    const loginUser = {
      usernamemail: data.email,
      password: data.password,
    };

    this.baseService.postItemSinToken(url, loginUser).subscribe({
      next: (resp: any) => {
        if (resp) {
          this.userService.user = resp;
          if (resp.persons) {
            this.completeLogin(data, '/notifications-admin');
          } else {
            this.completeLogin(data, '/create-person');
          }
        } else {
          this.error = true;
          setTimeout(() => {
            this.isLoading = false;
            this.error = false;
          }, 3000);
        }
      },
      error: (error) => {
        this.error = true;
        setTimeout(() => {
          this.isLoading = false;
          this.error = false;
        }, 3000);
      },
    });
  }

  /**
   * Completa el proceso de login después de validar credenciales
   */
  private completeLogin(data: any, url: string): void {
    this.userService.login(data).subscribe({
      next: () => {
        this.router.navigate([url]);
      },
      error: (error) => {
        this.handleLoginError(error.message || 'Error al iniciar sesión');
      },
      complete: () => {
        this.isLoading = false;
      },
    });
  }

  /**
   * Maneja errores del login
   */
  private handleLoginError(errorMessage: string): void {
    // console.error('Error en el login:', errorMessage);
    //  this.snack.error('Error en el login.');
    // this.isLoading = false;
    // Aquí puedes agregar lógica para mostrar mensajes de error al usuario
    // Ejemplo: this.toastService.showError(errorMessage);
  }

  /**
   * Maneja el login con redes sociales
   */
  onSocialLogin(provider: string): void {
    console.log(`Inicio de sesión con ${provider}`);

    // Aquí implementarías la lógica real de login social
    // Ejemplo: this.userService.socialLogin(provider).subscribe(...)

    // Datos de ejemplo para demostración
    const mockSocialData = this.getMockSocialData(provider);
    console.log('Datos de red social:', mockSocialData);
  }

  /**
   * Devuelve datos mock para demostración de login social
   */
  private getMockSocialData(provider: string): any {
    const providers = {
      google: {
        email: 'usuario.google@gmail.com',
        name: 'Usuario Google',
        provider: 'google',
      },
      linkedin: {
        email: 'usuario@linkedin.com',
        name: 'Usuario LinkedIn',
        provider: 'linkedin',
      },
      facebook: {
        email: 'usuario@facebook.com',
        name: 'Usuario Facebook',
        provider: 'facebook',
      },
    };

    return providers[provider as keyof typeof providers] || {};
  }

  applyTheme(theme: string) {
    // remove theme classes
    document.documentElement.classList.remove(
      'dark',
      'dark2',
      'theme-indigo',
      'theme-indigo2',
      'theme-emerald',
      'theme-emerald2',
      'theme-rose',
      'theme-rose2',
      'theme-sapphire',
      'theme-sapphire2',
      'theme-teal',
      'theme-amber',
    );
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else if (theme !== 'light')
      document.documentElement.classList.add(`theme-${theme}`);
    localStorage.setItem('lm_theme', theme);
  }
}
