import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface Translation {
  [key: string]: string | Translation;
}

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  private currentLang = 'es';
  private translations: Translation = {};
  private translationsSubject = new BehaviorSubject<Translation>({});
  private langSubject = new BehaviorSubject<string>(this.currentLang);
  private isInitialized = false;

  constructor(private http: HttpClient) {
    // Cargar el idioma guardado o el predeterminado
    this.init();
  }

  /**
   * Inicializa el servicio cargando las traducciones síncronamente
   */
  private init(): void {
    const savedLang = localStorage.getItem('language');
    const langToLoad =
      savedLang && (savedLang === 'es' || savedLang === 'en')
        ? savedLang
        : 'es';

    // Cargar las traducciones síncronamente
    this.loadLanguageSync(langToLoad);
    this.isInitialized = true;
  }

  /**
   * Carga las traducciones de forma síncrona usando fetch
   */
  private loadLanguageSync(lang: string): void {
    try {
      // Usamos fetch en lugar de HttpClient para tener una carga síncrona
      const xhr = new XMLHttpRequest();
      xhr.open('GET', `assets/i18n/${lang}.json`, false); // false = synchronous
      xhr.send();

      if (xhr.status === 200) {
        this.translations = JSON.parse(xhr.responseText);
        this.currentLang = lang;
        this.translationsSubject.next(this.translations);
        this.langSubject.next(lang);
        localStorage.setItem('language', lang);
      } else {
        throw new Error(`Failed to load translations for ${lang}`);
      }
    } catch (error) {
      console.error('Error cargando traducciones:', error);
      // Si falla, intentar cargar el idioma predeterminado
      if (lang !== 'es') {
        this.loadLanguageSync('es');
      }
    }
  }

  /**
   * Carga las traducciones para un idioma específico (asíncrono para cambios)
   */
  loadLanguage(lang: string): Observable<Translation> {
    return this.http.get<Translation>(`assets/i18n/${lang}.json`).pipe(
      tap((translations) => {
        this.translations = translations;
        this.currentLang = lang;
        this.translationsSubject.next(translations);
        this.langSubject.next(lang);
        localStorage.setItem('language', lang);
      }),
    );
  }

  /**
   * Cambia el idioma actual
   */
  setLanguage(lang: string): void {
    if (lang !== this.currentLang) {
      this.loadLanguage(lang).subscribe({
        next: () => {
          console.log('Idioma cambiado a:', lang);
        },
        error: (error) => {
          console.error('Error cambiando de idioma:', error);
        },
      });
    }
  }

  /**
   * Obtiene el idioma actual
   */
  getCurrentLanguage(): string {
    return this.currentLang;
  }

  /**
   * Obtiene el observable del idioma actual
   */
  getCurrentLanguage$(): Observable<string> {
    return this.langSubject.asObservable();
  }

  /**
   * Obtiene el observable de las traducciones
   */
  getTranslations$(): Observable<Translation> {
    return this.translationsSubject.asObservable();
  }

  /**
   * Traduce una clave de texto (síncrono)
   */
  translate(key: string, ...params: any[]): string {
    // Si no está inicializado, intentar cargar las traducciones
    if (!this.isInitialized) {
      this.init();
    }

    const keys = key.split('.');
    let translation: any = this.translations;

    for (const k of keys) {
      if (translation && typeof translation === 'object' && k in translation) {
        translation = translation[k];
      } else {
        return key; // Si no se encuentra la traducción, devuelve la clave original
      }
    }

    if (typeof translation !== 'string') {
      return key;
    }

    // Reemplaza parámetros en la cadena de traducción
    let result = translation;
    params.forEach((param, index) => {
      result = result.replace(new RegExp(`\\{${index}\\}`, 'g'), param);
    });

    return result;
  }

  /**
   * Traduce una clave de texto a un idioma específico (síncrono)
   */
  translateToLanguage(
    key: string,
    targetLang: string,
    ...params: any[]
  ): string {
    // Validar que la clave no sea undefined o null
    if (!key || typeof key !== 'string') {
      return key || '';
    }

    // Cargar temporalmente las traducciones del idioma objetivo
    let targetTranslations: Translation = {};

    try {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', `assets/i18n/${targetLang}.json`, false); // false = synchronous
      xhr.send();

      if (xhr.status === 200) {
        targetTranslations = JSON.parse(xhr.responseText);
      } else {
        throw new Error(`Failed to load translations for ${targetLang}`);
      }
    } catch (error) {
      console.error('Error cargando traducciones para', targetLang, ':', error);
      return key;
    }

    // Realizar la traducción usando las traducciones del idioma objetivo
    const keys = key.split('.');
    let translation: any = targetTranslations;

    for (const k of keys) {
      if (translation && typeof translation === 'object' && k in translation) {
        translation = translation[k];
      } else {
        return key; // Si no se encuentra la traducción, devuelve la clave original
      }
    }

    if (typeof translation !== 'string') {
      return key;
    }

    // Reemplaza parámetros en la cadena de traducción
    let result = translation;
    params.forEach((param, index) => {
      result = result.replace(new RegExp(`\\{${index}\\}`, 'g'), param);
    });

    return result;
  }

  /**
   * Verifica si el servicio está inicializado
   */
  isReady(): boolean {
    return this.isInitialized;
  }
}
