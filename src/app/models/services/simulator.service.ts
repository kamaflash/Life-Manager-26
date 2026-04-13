import { Character } from '../entities/character.entity';
import { applyActionWithTradeoffs, ACTIONS } from './skill.service';
import { applySkillDecay } from './decay.service';

export interface SimActionStep {
  name: string;
  descriptor: ReturnType<(typeof ACTIONS)[keyof typeof ACTIONS]>;
  daysAfter?: number; // tiempo a avanzar tras la acción
}

/** Ejecuta una acción sobre el personaje. */
export interface ActionDescriptor {
  gains: { key: string; xp: number }[];
  tradeoffs?: { key: string; xp: number }[];
}

export function performAction(
  character: Character,
  descriptor: ActionDescriptor,
) {
  applyActionWithTradeoffs(character, descriptor.gains, descriptor.tradeoffs);
}

/** Avanza el tiempo N días y aplica decadencia/regeneración. */
export function advanceTime(character: Character, days = 1) {
  // llamamos a decay varias veces (por simplicidad) - en un motor real considerar scheduler
  for (let i = 0; i < days; i++) {
    applySkillDecay(character, new Date(Date.now() + i * 24 * 60 * 60 * 1000));
  }
}

/** Simula una secuencia de pasos. Devuelve log de eventos. */
export function simulateSequence(character: Character, steps: SimActionStep[]) {
  const log: string[] = [];
  steps.forEach((s) => {
    log.push(`Action: ${s.name}`);
    performAction(character, s.descriptor);
    log.push(`  Performed ${s.name}`);
    if (s.daysAfter && s.daysAfter > 0) {
      advanceTime(character, s.daysAfter);
      log.push(`  Advanced ${s.daysAfter} days`);
    }
  });
  return log;
}
