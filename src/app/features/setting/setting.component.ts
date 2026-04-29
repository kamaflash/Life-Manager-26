import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SpinnerService } from '../../models/services/spinner/spinner.service';
import { SpinnerComponent } from '../../shared/spinner/spinner.component';
import { SnackbarComponent } from '../../shared/snackbar/snackbar.component';
import { I18nService } from '../../core/services/i18n.service';
import { TranslatePipe } from '../../core/pipes/translate.pipe';

// Interface para temas
interface ThemeOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  swatchClass: string;
  gradient: string;
  cssClass: string; // Nueva propiedad para la clase CSS real
}

// Interface para ajustes
interface UserSettings {
  theme: string;
  notifications: boolean;
  compactMode: boolean;
  soundEnabled: boolean;
  autoSave: boolean;
  language: string;
  fontSize: 'small' | 'medium' | 'large';
}
type ActiveTab =  'general' | 'appearance' | 'account';
@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SpinnerComponent,
    SnackbarComponent,
    TranslatePipe,
  ],
  templateUrl: './setting.component.html',
  styleUrl: './setting.component.scss',
})
export class SettingsComponent implements OnInit {
  settingsTabs: { id: ActiveTab; label: string; icon: string }[] = [
    { id: 'general', label: 'settings.general', icon: 'settings' },
    { id: 'appearance', label: 'settings.appearance', icon: 'visibility' },
    { id: 'account', label: 'settings.account', icon: 'person' },
  ];

  // Asegurar que activeTab y setActiveTab usen el mismo tipo
  activeTab: ActiveTab = 'general';

  setActiveTab(tab: ActiveTab): void {
    this.activeTab = tab;
  }
  // Configuración del usuario
  settings: UserSettings = {
    theme: 'light',
    notifications: true,
    compactMode: false,
    soundEnabled: true,
    autoSave: true,
    language: 'es',
    fontSize: 'medium',
  };

  // Idiomas disponibles
  languages = [
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' },
  ];

  // Tamaños de fuente
  fontSizes = [
    { id: 'small', name: 'Pequeño', description: 'Más contenido en pantalla' },
    { id: 'medium', name: 'Mediano', description: 'Tamaño por defecto' },
    { id: 'large', name: 'Grande', description: 'Mejor legibilidad' },
  ];

  showSaveNotification = false;
  isLoading = false;

  constructor(
    @Inject(DOCUMENT) private document: Document,
    private spinner: SpinnerService,
    private i18nService: I18nService,
  ) {}

  ngOnInit(): void {
    this.loadSettings();
    // Mostrar spinner
    this.spinner.show('Procesando solicitud...');

    setTimeout(() => {
      // Ocultar spinner después de 2 segundos (simulando una operación)
      this.spinner.hide();
    }, 2000);
  }

  // Cargar configuración guardada
  loadSettings(): void {
    const saved = localStorage.getItem('userSettings');
    if (saved) {
      this.settings = { ...this.settings, ...JSON.parse(saved) };
    }

    // Aplicar modo compacto
    if (this.settings.compactMode) {
      this.document.body.classList.add('compact');
    } else {
      this.document.body.classList.remove('compact');
    }

    // Aplicar tamaño de fuente
    this.applyFontSize(this.settings.fontSize);
  }

  // Cambiar modo compacto
  toggleCompactMode(): void {
    this.settings.compactMode = !this.settings.compactMode;
    if (this.settings.compactMode) {
      this.document.body.classList.add('compact');
    } else {
      this.document.body.classList.remove('compact');
    }
    this.saveSettings();
  }

  // Cambiar tamaño de fuente
  changeFontSize(size: 'small' | 'medium' | 'large'): void {
    this.settings.fontSize = size;
    this.applyFontSize(size);
    this.saveSettings();
  }

  // Cambiar idioma
  changeLanguage(languageCode: string): void {
    this.settings.language = languageCode;
    this.i18nService.setLanguage(languageCode);
    this.saveSettings();
  }

  // Aplicar tamaño de fuente
  private applyFontSize(size: string): void {
    const sizes: Record<string, string> = {
      small: '90%',
      medium: '100%',
      large: '110%',
    };

    const root = this.document.documentElement;
    root.style.fontSize = sizes[size] || '100%';
  }

  // Guardar configuración
  saveSettings(): void {
    this.isLoading = true;
    localStorage.setItem('userSettings', JSON.stringify(this.settings));
    this.showSaveNotification = true;

    setTimeout(() => {
      this.showSaveNotification = false;
      this.isLoading = false;
    }, 2000);
  }

  // Resetear configuración
  resetSettings(): void {
    if (
      confirm(
        '¿Estás seguro de que quieres resetear toda la configuración a los valores por defecto?',
      )
    ) {
      this.settings = {
        theme: 'light',
        notifications: true,
        compactMode: false,
        soundEnabled: true,
        autoSave: true,
        language: 'es',
        fontSize: 'medium',
      };

      this.document.body.classList.remove('compact');
      this.applyFontSize('medium');

      localStorage.removeItem('userSettings');
      this.showSaveNotification = true;

      setTimeout(() => {
        this.showSaveNotification = false;
      }, 2000);
    }
  }

  // Exportar configuración
  exportSettings(): void {
    const dataStr = JSON.stringify(this.settings, null, 2);
    const dataUri =
      'data:application/json;charset=utf-8,' + encodeURIComponent(dataStr);

    const exportFileDefaultName = `configuracion-juego-${new Date().toISOString().slice(0, 10)}.json`;

    const linkElement = this.document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
  }

  // Importar configuración
  importSettings(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files?.length) return;

    const file = input.files[0];
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const importedSettings = JSON.parse(e.target?.result as string);
        this.settings = { ...this.settings, ...importedSettings };
        this.saveSettings();

        // Aplicar los cambios
        this.applyFontSize(this.settings.fontSize);

        if (this.settings.compactMode) {
          this.document.body.classList.add('compact');
        } else {
          this.document.body.classList.remove('compact');
        }

        alert('Configuración importada correctamente');
      } catch (error) {
        alert(
          'Error al importar la configuración. Asegúrate de que el archivo es válido.',
        );
      }

      // Resetear input
      input.value = '';
    };

    reader.readAsText(file);
  }

}
