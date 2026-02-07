export enum SkillCategory {
  Cognitive = "cognitive",
  Technical = "technical",
  Creative = "creative",
  Social = "social",
  Emotional = "emotional",
  Physical = "physical",
  Life = "life",
  Financial = "financial",
  Digital = "digital",
  Relationship = "relationship",
  Health = "health",
}

export interface Skill {
  key: string; // unique key, e.g. 'programming' or 'empathy'
  name: string;
  category: SkillCategory;
  description?: string;
  defaultDecayRate?: number; // xp lost per day of inactivity
  tags?: string[];
}

export interface SkillState {
  keyValue: string;
  xp: number;
  level: number;
  lastPracticed?: string; // ISO date
  decayRate?: number;
  locked?: boolean;
}

export function xpToLevel(xp: number) {
  // simple progression: 100 xp per level with gentle scaling
  return Math.floor(1 + Math.log10(Math.max(1, xp)) * 10);
}
