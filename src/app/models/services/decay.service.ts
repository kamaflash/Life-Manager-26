import { Character } from "../entities/character.entity";
import { SKILL_MAP } from "../data/skills-catalog";
import { applyStatDelta } from "./stats.service";

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const CATEGORY_DEFAULT_DECAY: Record<string, number> = {
  cognitive: 0.2,
  technical: 0.5,
  creative: 0.25,
  social: 0.6,
  emotional: 0.2,
  physical: 0.4,
  life: 0.1,
  financial: 0.08,
  digital: 0.3,
  relationship: 0.9,
  health: 0.3,
};

function getDecayRateForSkill(key: string) {
  const meta = SKILL_MAP.get(key);
  if (!meta) return 0.2;
  return meta.defaultDecayRate ?? CATEGORY_DEFAULT_DECAY[meta.category] ?? 0.2;
}

function decreaseSkillXp(character: Character, skillKey: string, xp: number) {
  const s = character.skills[skillKey];
  if (!s) return;
  s.xp = Math.max(0, s.xp - xp);
  s.level = Math.max(1, Math.floor(s.xp / 100) + 1);
}

/**
 * Aplica decadencia a skills según tiempo desde lastPracticed. Devuelve lista de cambios aplicados.
 */
export function applySkillDecay(character: Character, now = new Date()) {
  const changes: { key: string; xpLost: number }[] = [];
  Object.values(character.skills).forEach((s) => {
    const last = s.lastPracticed
      ? new Date(s.lastPracticed)
      : new Date(character.updatedAt || character.createdAt);
    const days = Math.floor((now.getTime() - last.getTime()) / MS_PER_DAY);
    if (days <= 0) return;
    const rate = getDecayRateForSkill(s.keyValue);
    const xpLoss = Math.ceil(rate * days);
    if (xpLoss > 0) {
      decreaseSkillXp(character, s.keyValue, xpLoss);
      changes.push({ key: s.keyValue, xpLost: xpLoss });
    }
  });

  // aplique regeneraciones pasivas de stats por día
  const days = 1; // para ahora, asumimos 1 día ha pasado cuando esta función se llama
  // energy y stress se gestionan en applyStatRegeneration; aquí aplicamos una llamada simple
  applyStatDelta(character, "energy", 5 * days);
  applyStatDelta(character, "stress", -3 * days);

  character.updatedAt = new Date().toISOString();
  return changes;
}
