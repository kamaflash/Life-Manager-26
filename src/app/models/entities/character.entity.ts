import { SkillState } from './skill.entity';
import { EducationExperience, SocialExperience } from './experience.entity';
import { JobOffer } from '../../shared/sidebar/components/info-modal/job-offer-card/job-offer-card.component';
import { Account } from '../../core/interfaces';

export interface Relationship {
  id: string;
  personId: string;
  type: 'friend' | 'partner' | 'family' | 'colleague';
  closeness: number; // 0-100
  trust: number; // 0-100
  interactionCount?: number;
}

export interface Item {
  id: string;
  name: string;
  qty?: number;
  description?: string;
}

export interface Stats {
  intelligence: number;
  charisma: number;
  creativity: number;
  resilience: number;
  health: number;
  energy: number;
  happiness: number;
  stress: number;
  finances: number;
}

export interface Character {
  name: string;
  age: number;
  birthDate?: string;
  city?: string;
  newIncome?: number;
  newExpense?: number;
  residentialCity?: string;
  uid: number;
  gender?: string;
  stats: Stats;
  skills: Record<string, SkillState>;
  education: EducationExperience[];
  jobs: JobOffer[];
  social: SocialExperience[];
  interests: string[];
  friends: string[];
  partnerId?: string;
  familyIds?: string[];
  relationships: Relationship[];
  inventory: Item[];
  createdAt: string;
  updatedAt?: string;
  xpAcademy?: number;
  xpJobs?: number;
  avatar?: string;
}
