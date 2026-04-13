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
type ActiveTab = 'theme' | 'general' | 'appearance' | 'account';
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
    { id: 'theme', label: 'settings.theme', icon: 'palette' },
    { id: 'general', label: 'settings.general', icon: 'settings' },
    { id: 'appearance', label: 'settings.appearance', icon: 'visibility' },
    { id: 'account', label: 'settings.account', icon: 'person' },
  ];

  // Asegurar que activeTab y setActiveTab usen el mismo tipo
  activeTab: ActiveTab = 'theme';

  setActiveTab(tab: ActiveTab): void {
    this.activeTab = tab;
  }
  // Temas disponibles - actualizados para coincidir con tu CSS
  themes: ThemeOption[] = [
    {
      id: 'light',
      name: 'Claro',
      description: 'Tema claro por defecto',
      icon: 'light_mode',
      swatchClass: 'swatch--light',
      gradient: 'linear-gradient(90deg,#eef2ff,#e9d5ff,#fee2e2)',
      cssClass: 'light',
    },
    {
      id: 'dark',
      name: 'Oscuro',
      description: 'Tema oscuro por defecto',
      icon: 'dark_mode',
      swatchClass: 'swatch--dark',
      gradient: 'linear-gradient(90deg, #4f46e5, #d946ef, #ec4899)',
      cssClass: 'dark',
    },
    {
      id: 'dark2',
      name: 'Oscuro 2',
      description: 'Tema oscuro profundo',
      icon: 'dark_mode',
      swatchClass: 'swatch--dark2',
      gradient: 'linear-gradient(90deg,#111827,#1f2933)',
      cssClass: 'dark2',
    },
    {
      id: 'indigo',
      name: 'Índigo',
      description: 'Oscuro pero brillante',
      icon: 'light_mode',
      swatchClass: 'swatch--indigo',
      gradient: 'linear-gradient(90deg, #1877f2, #2d88ff, #6ca0f5)',
      cssClass: 'theme-indigo',
    },
    {
      id: 'indigo2',
      name: 'Índigo 2',
      description: 'Variante más oscura',
      icon: 'dark_mode',
      swatchClass: 'swatch--indigo2',
      gradient: 'linear-gradient(90deg, #2d88ff, #1877f2, #6ca0f5)',
      cssClass: 'theme-indigo2',
    },
    {
      id: 'emerald',
      name: 'Esmeralda',
      description: 'Fresco y claro',
      icon: 'light_mode',
      swatchClass: 'swatch--emerald',
      gradient: 'linear-gradient(90deg, #8cc63f, #a5d600, #c0e34b)',
      cssClass: 'theme-emerald',
    },
    {
      id: 'emerald2',
      name: 'Esmeralda 2',
      description: 'Variante más suave',
      icon: 'dark_mode',
      swatchClass: 'swatch--emerald2',
      gradient: 'linear-gradient(90deg, #6a994e, #8cc63f, #a5d600)',
      cssClass: 'theme-emerald2',
    },
    {
      id: 'rose',
      name: 'Rosa',
      description: 'Elegante y vibrante',
      icon: 'light_mode',
      swatchClass: 'swatch--rose',
      gradient: 'linear-gradient(90deg, #f58529, #dd2a7b, #8134af)',
      cssClass: 'theme-rose',
    },
    {
      id: 'rose2',
      name: 'Rosa 2',
      description: 'Variante más intensa',
      icon: 'dark_mode',
      swatchClass: 'swatch--rose2',
      gradient: 'linear-gradient(90deg, #f58529, #dd2a7b, #8134af)',
      cssClass: 'theme-rose2',
    },
    {
      id: 'sapphire',
      name: 'Zafiro',
      description: 'Luminoso y limpio',
      icon: 'light_mode',
      swatchClass: 'swatch--sapphire',
      gradient: 'linear-gradient(90deg, #1da1f2, #1a91da, #0d8bd9',
      cssClass: 'theme-sapphire',
    },
    {
      id: 'sapphire2',
      name: 'Zafiro 2',
      description: 'Variante más oscura',
      icon: 'dark_mode',
      swatchClass: 'swatch--sapphire2',
      gradient: 'linear-gradient(90deg, #1da1f2, #1a91da, #0d8bd9)',
      cssClass: 'theme-sapphire2',
    },
    {
      id: 'teal',
      name: 'Verde Azulado',
      description: 'Oscuro y moderno',
      icon: 'light_mode',
      swatchClass: 'swatch--teal',
      gradient: 'linear-gradient(90deg, #24292e, #2b3137, #333b41)',
      cssClass: 'theme-teal',
    },
    {
      id: 'amber',
      name: 'Ámbar',
      description: 'Cálido y suave',
      icon: 'dark_mode',
      swatchClass: 'swatch--amber',
      gradient: 'linear-gradient(90deg, #161b22, #21262d, #30363d)',
      cssClass: 'theme-amber',
    },
  ];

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

    // Si no hay configuración guardada, usar tema claro por defecto
    if (!saved) {
      this.settings.theme = 'light';
    }

    // Aplicar tema actual
    this.applyTheme(this.settings.theme);

    // Aplicar modo compacto
    if (this.settings.compactMode) {
      this.document.body.classList.add('compact');
    } else {
      this.document.body.classList.remove('compact');
    }

    // Aplicar tamaño de fuente
    this.applyFontSize(this.settings.fontSize);
  }

  // Cambiar tema
  changeTheme(themeId: string): void {
    this.settings.theme = themeId;
    this.applyTheme(themeId);
    this.saveSettings();
  }

  // Aplicar tema al documento - Método mejorado
  applyTheme(themeId: string): void {
    // Encontrar el tema en el array
    const theme = this.themes.find((t) => t.id === themeId);
    if (!theme) return;

    // Remover todas las clases de tema posibles
    const themeClasses = [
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
    ];

    themeClasses.forEach((cls) => {
      document.documentElement.classList.remove(cls);
    });

    // Aplicar la clase del tema (si no es light, que usa :root por defecto)
    if (themeId !== 'light') {
      document.documentElement.classList.add(theme.cssClass);
    }

    // Guardar en localStorage
    localStorage.setItem('lm_theme', themeId);
  }

  // Método alternativo más simple si prefieres
  applyThemeSimple(themeId: string): void {
    // Lista de todas las clases de tema
    const allThemeClasses = [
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
    ];

    // Remover todas las clases
    allThemeClasses.forEach((cls) => {
      document.documentElement.classList.remove(cls);
    });

    // Aplicar el tema correspondiente
    if (themeId === 'dark') {
      document.documentElement.classList.add('dark');
    } else if (themeId === 'dark2') {
      document.documentElement.classList.add('dark2');
    } else if (themeId !== 'light') {
      // Para los temas con prefijo 'theme-'
      document.documentElement.classList.add(`theme-${themeId}`);
    }

    localStorage.setItem('lm_theme', themeId);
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

      this.applyTheme('light');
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
        this.applyTheme(this.settings.theme);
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

  // Método para obtener el tema actual
  getCurrentTheme(): ThemeOption | undefined {
    return this.themes.find((t) => t.id === this.settings.theme);
  }
}
