// data.service.ts (TimeAdvanceService) - CORREGIDO
import { Injectable } from '@angular/core';
import { Observable, of, delay, concat, BehaviorSubject } from 'rxjs';
import { mergeMap, tap } from 'rxjs/operators';
import { environment } from '../../../enviroments/environment';
import { BaseService } from '../../models/services/base/base-service.service';
import { UserService } from '../../models/services/users/users.service';
import { AdvanceType, DayEvent, TimeAdvanceRequest, TimeAdvanceResponse, BackendEvent, DayInfo } from '../interfaces';

const endpoint = `${environment.baseUrlSpring}systems`;

@Injectable({
  providedIn: 'root',
})
export class TimeAdvanceService {
  private characterId: number | null = null;

  constructor(
    private baseService: BaseService,
    private userService: UserService
  ) {
    this.characterId = this.userService.user?.persons?.id || null;
    console.log('🔑 Character ID inicializado:', this.characterId);
  }

  advance(request: TimeAdvanceRequest): Observable<TimeAdvanceResponse> {
    console.log('🚀 Enviando petición advance:', request);
    return this.baseService.postItem(`${endpoint}/advance`, request);
  }

  advanceWithSteps(advanceType: AdvanceType): { events$: Observable<DayEvent>, totalEvents: Observable<number> } {
    console.log('📅 advanceWithSteps llamado con tipo:', advanceType);
    console.log('👤 Character ID:', this.characterId);

    if (!this.characterId) {
      console.error('❌ Character ID not found');
      throw new Error('Character ID not found');
    }

    const request: TimeAdvanceRequest = {
      characterId: this.characterId,
      advanceType: advanceType
    };

    // Usar BehaviorSubject para emitir el total cuando se conozca
    const totalEventsSubject = new BehaviorSubject<number>(0);

    const events$ = this.advance(request).pipe(
      mergeMap((response: TimeAdvanceResponse) => {
        console.log('📦 Respuesta del backend:', response);

        if (!response.success) {
          console.error('❌ Respuesta con error:', response.message);
          totalEventsSubject.next(1);
          return of({
            type: 'error',
            title: '❌ Error',
            description: response.message,
            energyGain: 0,
            stressReduction: 0,
            moneyEarned: 0,
            xpGained: 0
          });
        }

        if (!response.events || response.events.length === 0) {
          console.warn('⚠️ No hay eventos en la respuesta');
          totalEventsSubject.next(1);
          return of({
            type: 'completed',
            title: response.success ? '✅ Día completado' : '❌ Error',
            description: response.message,
            energyGain: response.energyChange || 0,
            stressReduction: -(response.stressChange || 0),
            moneyEarned: response.statChanges?.['money'] || 0,
            xpGained: response.statChanges?.['xp'] || 0
          });
        }

        console.log(`📋 Procesando ${response.events.length} eventos`);
        console.log('📋 Eventos recibidos:', response.events.map(e => ({ type: e.type, title: e.title })));

        // Normalizar eventos
        const uiEvents: DayEvent[] = response.events.map((backendEvent: BackendEvent) => ({
          type: backendEvent.type,
          title: backendEvent.title,
          description: backendEvent.description,
          energyGain: backendEvent.energyGain || 0,
          stressReduction: backendEvent.stressReduction || 0,
          moneyEarned: backendEvent.moneyEarned || 0,
          xpGained: backendEvent.xpGained || 0,
          skillsUnlocked: backendEvent.skillsUnlocked ?? undefined,
          itemsReceived: backendEvent.itemsReceived ?? undefined,
          metadata: backendEvent.metadata,
          date: backendEvent.date
        }));

        const total = uiEvents.length;
        console.log(`✅ Total eventos a mostrar: ${total}`);

        // Emitir el total ANTES de comenzar a emitir eventos
        totalEventsSubject.next(total);

        // Crear observable con delay entre eventos
        const eventsWithDelay$ = uiEvents.map((event, index) => {
          console.log(`⏳ Evento ${index + 1}/${uiEvents.length}: ${event.title}`);
          return of(event).pipe(delay(index * 1000));
        });

        return concat(...eventsWithDelay$);
      })
    );

    return { events$, totalEvents: totalEventsSubject.asObservable() };
  }

  getCurrentDayInfo(): Observable<DayInfo> {
    if (!this.characterId) {
      throw new Error('Character ID not found');
    }
    console.log('📅 Obteniendo info del día para character:', this.characterId);
    return this.baseService.getItems(`${endpoint}/day-info/${this.characterId}`);
  }
}
