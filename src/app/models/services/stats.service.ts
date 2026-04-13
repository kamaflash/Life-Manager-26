import { Character } from '../entities/character.entity';

export type StatKey = keyof Character['stats'];

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

/** Aplica un delta (positivo/negativo) a un stat. Devuelve el nuevo valor. */
export function applyStatDelta(
  character: Character,
  key: string,
  delta: number,
) {
  if (!character.stats || !(key in character.stats)) {
    throw new Error(`Unknown stat: ${key}`);
  }

  // finances is an exception: allow bigger range (min 0)
  if (key === 'finances') {
    character.stats.finances = Math.max(
      0,
      (character.stats.finances || 0) + delta,
    );
    character.updatedAt = new Date().toISOString();
    return character.stats.finances;
  }

  const k = key as StatKey;
  // most stats are 0..100
  const prev = (character.stats[k] ?? 0) as number;
  const next = clamp(prev + delta, 0, 100);
  character.stats[k] = next as number;
  character.updatedAt = new Date().toISOString();
  return next;
}

/** Aplica varios deltas a stats. Recibe array de { key, delta }. */
export function applyStatsDeltas(
  character: Character,
  deltas: { key: string; delta: number }[],
) {
  deltas.forEach((d) => applyStatDelta(character, d.key, d.delta));
}

/** Reglas sencillas de regeneración/decadencia de stats por día. */
export function applyStatRegeneration(character: Character, days = 1) {
  if (days <= 0) return;
  // energy regenera si es baja
  const energyGain = 5 * days;
  const stressDrop = 3 * days;

  applyStatDelta(character, 'energy', energyGain);
  applyStatDelta(character, 'stress', -stressDrop);

  // si energía alta y estrés bajo, ligera recuperación de salud y felicidad
  if (
    (character.stats.energy ?? 0) > 60 &&
    (character.stats.stress ?? 0) < 40
  ) {
    applyStatDelta(character, 'health', 2 * days);
    applyStatDelta(character, 'happiness', 2 * days);
  }
}
