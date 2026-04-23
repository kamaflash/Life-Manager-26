import { Pipe, PipeTransform, inject } from '@angular/core';
import { I18nService } from '../services/i18n.service';

@Pipe({
  name: 'translate',
  standalone: true,
  pure: false, // Necesario para que el pipe se actualice cuando cambie el idioma
})
export class TranslatePipe implements PipeTransform {
  private i18nService = inject(I18nService);

  transform(key: string, ...params: any[]): string {
    if (!key) {
      return '';
    }

    // Intentar traducir
    const translation = this.i18nService.translate(key, ...params);



    return translation;
  }
}
