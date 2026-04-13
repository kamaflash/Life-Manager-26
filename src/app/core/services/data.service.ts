import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, concat, of, delay, map, finalize } from 'rxjs';
import { BaseService } from './../../models/services/base/base-service.service';
import { environment } from '../../../enviroments/environment';
import { Character } from '../interfaces';
import { UserService } from '../../models/services/users/users.service';

const endpoint = environment.baseUrlSpring + 'systems';

export interface DayEvent {
  description: string;
  action: string;
  result?: any;
}

@Injectable({
  providedIn: 'root',
})
export class DayProgressService {
  lastTime: string | null = null;

  constructor(
    private http: HttpClient,
    private baseService: BaseService,
    private userService: UserService,
  ) {}

  totalSteps = 0; // 👈 añadimos esto

  advanceDay(character: Character): Observable<DayEvent> {
    const currentDate = new Date(this.userService.system.actualityAt);
    currentDate.setDate(currentDate.getDate() + 1);
    const dayOfWeek = currentDate.getDay(); // 0 = domingo, 6 = sábado

    // Rango de fechas de vacaciones
    const year = currentDate.getFullYear();
    const summerStart = new Date(year, 5, 25); // 25 junio (mes 5 porque es 0-index)
    const summerEnd = new Date(year, 8, 10); // 20 septiembre (mes 8)
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    };
    const formattedDate = new Intl.DateTimeFormat('es-ES', options).format(
      currentDate,
    );
    // 👇 Comprobar fin de semana o vacaciones
    if (
      dayOfWeek === 0 ||
      dayOfWeek === 6 ||
      (currentDate >= summerStart && currentDate <= summerEnd)
    ) {
      const wakeup$ = this.baseService
        .postItem(
          endpoint +
            '/weeckend?characterId=' +
            character.id +
            '&slim=' +
            this.userService.system.actualityAt,
          {},
        )
        .pipe(
          map((response: any) => ({
            description: `🌅 Despertándote, hoy ${formattedDate} no hay jornada laboral`,

            action: 'class_start',
            result: response,
          })),
        );
      const processedData$ = this.baseService
        .getItems(endpoint + '/processed-data?characterId=' + character.id)
        .pipe(
          map((response: any) => ({
            description: '📊 Procesando datos del personaje',
            action: 'data_processed',
            result: response,
          })),
        );
      const steps = [wakeup$, processedData$];

      return concat(...steps.map((step) => step.pipe(delay(1000))));
    }

    // Días laborales
    const wakeup$ = this.baseService
      .postItem(endpoint + '/cero_advance?characterId=' + character.id, {})
      .pipe(
        map((response: any) => ({
          description: '🌅 Despertándote',
          action: 'class_start',
          result: response,
        })),
      );

    const education$ = this.baseService
      .postItem(endpoint + '/firts_advance?characterId=' + character.id, {})
      .pipe(
        map((response: any) => ({
          description: '📚 Llendo al instituto',
          action: 'class_start',
          result: response,
        })),
      );

    const educationExit$ = this.baseService
      .postItem(
        endpoint +
          '/seconds_advance?characterId=' +
          character.id +
          '&slim=' +
          this.userService.system.actualityAt,
        {},
      )
      .pipe(
        map((response: any) => ({
          description: '📚 Saliendo del instituto',
          action: 'class_start',
          result: response,
        })),
      );
    const processedData$ = this.baseService
      .getItems(endpoint + '/processed-data?characterId=' + character.id)
      .pipe(
        map((response: any) => ({
          description: '📊 Procesando datos del personaje',
          action: 'data_processed',
          result: response,
        })),
      );
    const end = {
      description: '📚 Jornada formación finalizada',
      action: 'class_start',
      result: 'response',
    };

    // Array dinámico de pasos
    const steps = [
      wakeup$,
      education$,
      educationExit$,
      of(end),
      processedData$,
    ];

    // Total dinámico
    this.totalSteps = steps.length;

    // Delay uniforme
    return concat(...steps.map((step) => step.pipe(delay(1000))));
  }
}
