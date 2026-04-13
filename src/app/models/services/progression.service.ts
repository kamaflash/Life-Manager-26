import { Character } from '../entities/character.entity';
import { SKILL_MAP } from '../data/skills-catalog';

/**
 * Calcula un multiplicador de XP basado en educación, experiencia laboral y maestría.
 * Reglas simples, ajustables para balanceo:
 * - Educación: suma basada en horas del curso que otorgue la skill (max +0.5)
 * - Trabajo: experiencia en role con skillsGained aumenta (max +0.4)
 * - Maestría: niveles altos dan pequeño bonus (cada nivel sobre 4: +0.02)
 * - Soft cap: si xp es muy alto reduce multiplicador (inercia)
 */
export function computeXpMultiplier(character: Character, skillKey: string) {
  let mult = 1;
  const meta = SKILL_MAP.get(skillKey);
  if (!meta) return mult;

  // educación
  let eduBoost = 0;
  character.education.forEach((e) => {
    (e.skillsGained || []).forEach((s) => {
      if (s.key === skillKey) {
        // hours -> bonus, 1000 horas -> +0.5
        eduBoost += Math.min(0.5, (e.hours || 0) / 1000);
      }
    });
  });
  mult += eduBoost;

  // trabajo
  const workBoost = 0;
  // character.jobs.forEach((j) => {
  //   (j.skillsGained || []).forEach((s) => {
  //     if (s.key === skillKey) {
  //       // months -> bonus, asumimos cada 12 meses -> +0.05
  //       const start = new Date(j.startDate).getTime();
  //       const end = j.endDate ? new Date(j.endDate).getTime() : Date.now();
  //       const months = Math.max(0, Math.floor((end - start) / (1000 * 60 * 60 * 24 * 30)));
  //       workBoost += Math.min(0.4, (months / 12) * 0.05);
  //     }
  //   });
  // });
  mult += workBoost;

  // mastery: level-based bonus
  const s = character.skills[skillKey];
  if (s) {
    const extraLevels = Math.max(0, s.level - 4);
    mult += Math.min(0.5, extraLevels * 0.02);
    // soft cap for very high xp
    if (s.xp >= 1000) {
      mult *= 0.9;
    }
  }

  // small adjustment por categoría (example)
  if (meta.category === 'technical') mult += 0.02;

  return Math.max(0.1, +mult.toFixed(3));
}
