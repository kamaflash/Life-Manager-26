import { Character } from '../entities/character.entity';
import { SkillState } from '../entities/skill.entity';
import { SKILL_KEY_SET } from '../data/skills-catalog';

/**
 * Añade XP a una habilidad del personaje; actualiza level y lastPracticed.
 * Devuelve la nueva SkillState.
 */
export function addSkillXp(
  character: Character,
  skillKey: string,
  xp: number,
  multiplier = 1,
): SkillState {
  if (!SKILL_KEY_SET.has(skillKey)) {
    throw new Error(`Unknown skill: ${skillKey}`);
  }

  const now = new Date().toISOString();
  const prev = character.skills[skillKey] || { key: skillKey, xp: 0, level: 1 };
  const totalXp = Math.round(xp * multiplier);
  const newXp = Math.max(0, prev.xp + totalXp);
  const newLevel = Math.max(1, Math.floor(newXp / 100) + 1);
  const next: SkillState = {
    ...prev,
    xp: newXp,
    level: newLevel,
    lastPracticed: now,
  };
  character.skills[skillKey] = next;
  character.updatedAt = now;
  return next;
}

/**
 * Aplica una acción que otorga/retira XP a un conjunto de habilidades.
 * tradeoffs: array de { key, deltaXp } que también se aplican (pueden ser negativos).
 */
import { applyStatDelta } from './stats.service';
import { computeXpMultiplier } from './progression.service';

export function applyActionWithTradeoffs(
  character: Character,
  changes: { key: string; xp: number }[],
  tradeoffs?: { key: string; xp: number }[],
) {
  // aplicar primarios: si el key es skill => XP (con multiplicador), si no y es stat => delta de stat
  changes.forEach((c) => {
    if (SKILL_KEY_SET.has(c.key)) {
      const mult = computeXpMultiplier(character, c.key);
      addSkillXp(character, c.key, c.xp, mult);
    } else if (c.key in character.stats) {
      // tratar 'xp' como delta para stat
      applyStatDelta(character, c.key, c.xp);
    } else {
      console.warn(`Unknown target for change: ${c.key}`);
    }
  });

  // aplicar tradeoffs (pueden ser negativos)
  if (tradeoffs) {
    tradeoffs.forEach((t) => {
      if (SKILL_KEY_SET.has(t.key)) {
        const mult = computeXpMultiplier(character, t.key);
        addSkillXp(character, t.key, t.xp, mult);
      } else if (t.key in character.stats) {
        applyStatDelta(character, t.key, t.xp);
      } else {
        console.warn(`Unknown tradeoff target: ${t.key}`);
      }
    });
  }
  character.updatedAt = new Date().toISOString();
}

/**
 * Ejemplos de acciones del juego con ganancias y costes (tradeoffs).
 * - "studyCourse": sube learning, specific subject, baja social_energy
 * - "workOvertime": sube job-related skills y finanzas, sube estrés y baja energía
 */
export const ACTIONS = {
  studyCourse: (subjectKey: string, hours = 4) => ({
    gains: [
      { key: 'learning', xp: 10 * (hours / 2) },
      { key: subjectKey, xp: 12 * (hours / 2) },
      { key: 'memory', xp: 6 * (hours / 2) },
    ],
    tradeoffs: [{ key: 'energy', xp: -5 * Math.ceil(hours / 2) }],
  }),

  attendNetworking: (hours = 3) => ({
    gains: [
      { key: 'networking_skill', xp: 8 * (hours / 2) },
      { key: 'communication', xp: 6 * (hours / 2) },
    ],
    tradeoffs: [{ key: 'time_management', xp: -3 * (hours / 2) }],
  }),

  workOvertime: (hours = 4) => ({
    gains: [
      { key: 'project_management', xp: 10 * (hours / 2) },
      { key: 'financial_management', xp: 6 * (hours / 2) },
    ],
    tradeoffs: [
      { key: 'stress_management', xp: -8 * (hours / 2) },
      { key: 'energy', xp: -10 * (hours / 2) },
    ],
  }),

  cookMeal: (quality = 1) => ({
    gains: [{ key: 'cooking', xp: 5 * quality }],
    tradeoffs: [{ key: 'time_management', xp: -2 }],
  }),
};

/**
 * Nota: algunos 'keys' del ejemplo de tradeoffs (p.ej. 'energy') son parte
 * de 'stats' y no de 'skills'. Antes de aplicar tradeoffs que afectan a stats,
 * gestiona los cambios desde la lógica de Stats del personaje (no aquí).
 */
