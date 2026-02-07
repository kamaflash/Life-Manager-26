import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DOCUMENT } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SpinnerService } from '../../models/services/spinner/spinner.service';
import { SpinnerComponent } from "../../shared/spinner/spinner.component";
import { SnackbarComponent } from "../../shared/snackbar/snackbar.component";

// Interface para temas
interface ThemeOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  swatchClass: string;
  gradient: string;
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

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule, SpinnerComponent, SnackbarComponent],
  templateUrl: './setting.component.html',
  styleUrl: './setting.component.scss'
})
export class SettingsComponent implements OnInit {
  // Temas disponibles
  themes: ThemeOption[] = [
  {
    id: 'light',
    name: 'Claro',
    description: 'Tema claro por defecto',
    icon: 'light_mode',
    swatchClass: 'swatch--light',
    gradient: 'linear-gradient(90deg,#eef2ff,#e9d5ff,#fee2e2)'
  },
  {
    id: 'dark',
    name: 'Oscuro',
    description: 'Tema oscuro por defecto',
    icon: 'dark_mode',
    swatchClass: 'swatch--indigo',
    gradient: 'linear-gradient(90deg,#6366F1,#8B5CF6,#EC4899)'
  },
  {
    id: 'indigo',  // Cambiado de 'theme-indigo' a 'indigo'
    name: 'Índigo',
    description: 'Oscuro pero brillante',
    icon: 'palette',
    swatchClass: 'swatch--indigo',
    gradient: 'linear-gradient(90deg,#4f46e5,#7c3aed,#a78bfa)'
  },
  {
    id: 'emerald', // Cambiado de 'theme-emerald' a 'emerald'
    name: 'Esmeralda',
    description: 'Fresco y claro',
    icon: 'park',
    swatchClass: 'swatch--emerald',
    gradient: 'linear-gradient(90deg,#10b981,#34d399,#6ee7b7)'
  },
  {
    id: 'rose',    // Cambiado de 'theme-rose' a 'rose'
    name: 'Rosa',
    description: 'Elegante y vibrante',
    icon: 'favorite',
    swatchClass: 'swatch--rose',
    gradient: 'linear-gradient(90deg,#c026d3,#f43f5e,#fb7185)'
  },
  {
    id: 'sapphire', // Cambiado de 'theme-sapphire' a 'sapphire'
    name: 'Zafiro',
    description: 'Luminoso y limpio',
    icon: 'water_drop',
    swatchClass: 'swatch--sapphire',
    gradient: 'linear-gradient(90deg,#60a5fa,#93c5fd,#bfdbfe)'
  },
  {
    id: 'teal',    // Cambiado de 'theme-teal' a 'teal'
    name: 'Verde Azulado',
    description: 'Oscuro y moderno',
    icon: 'waves',
    swatchClass: 'swatch--teal',
    gradient: 'linear-gradient(90deg,#0d9488,#14b8a6,#2dd4bf)'
  },
  {
    id: 'amber',   // Cambiado de 'theme-amber' a 'amber'
    name: 'Ámbar',
    description: 'Cálido y suave',
    icon: 'wb_sunny',
    swatchClass: 'swatch--amber',
    gradient: 'linear-gradient(90deg,#fde68a,#fcd34d,#f59e0b)'
  }
];

  // Configuración del usuario
  settings: UserSettings = {
    theme: 'light', // Cambiado a 'light' por defecto
    notifications: true,
    compactMode: false,
    soundEnabled: true,
    autoSave: true,
    language: 'es',
    fontSize: 'medium'
  };

  // Idiomas disponibles
  languages = [
    { code: 'es', name: 'Español', flag: '🇪🇸' },
    { code: 'en', name: 'English', flag: '🇺🇸' },
    { code: 'fr', name: 'Français', flag: '🇫🇷' },
    { code: 'de', name: 'Deutsch', flag: '🇩🇪' }
  ];

  // Tamaños de fuente
  fontSizes = [
    { id: 'small', name: 'Pequeño', description: 'Más contenido en pantalla' },
    { id: 'medium', name: 'Mediano', description: 'Tamaño por defecto' },
    { id: 'large', name: 'Grande', description: 'Mejor legibilidad' }
  ];

  activeTab: 'theme' | 'general' | 'appearance' | 'account' = 'theme';
  showSaveNotification = false;
isLoading = false;
  constructor(@Inject(DOCUMENT) private document: Document,private spinner: SpinnerService) {
    const saved = localStorage.getItem('lm_theme') || 'light';
    this.applyTheme(saved);
    if (localStorage.getItem('lm_compact') === '1')
      document.body.classList.add('compact');
  }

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

  // Aplicar tema al documento
  applyTheme(theme: string) {
    // remove theme classes
    document.documentElement.classList.remove(
      'dark',
      'theme-indigo',
      'theme-emerald',
      'theme-rose',
      'theme-sapphire',
      'theme-teal',
      'theme-amber',
    );
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else if (theme !== 'light')
      document.documentElement.classList.add(`theme-${theme}`);
    localStorage.setItem('lm_theme', theme);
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

  // Aplicar tamaño de fuente
  private applyFontSize(size: string): void {
    const sizes: { [key: string]: string } = {
      small: '90%',
      medium: '100%',
      large: '110%'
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
    if (confirm('¿Estás seguro de que quieres resetear toda la configuración a los valores por defecto?')) {
      this.settings = {
        theme: 'light', // Cambiado a 'light'
        notifications: true,
        compactMode: false,
        soundEnabled: true,
        autoSave: true,
        language: 'es',
        fontSize: 'medium'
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

  // Cambiar pestaña
  setActiveTab(tab: 'theme' | 'general' | 'appearance' | 'account'): void {
    this.activeTab = tab;
  }

  // Exportar configuración
  exportSettings(): void {
    const dataStr = JSON.stringify(this.settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = `configuracion-juego-${new Date().toISOString().slice(0,10)}.json`;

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
        alert('Error al importar la configuración. Asegúrate de que el archivo es válido.');
      }

      // Resetear input
      input.value = '';
    };

    reader.readAsText(file);
  }
}
