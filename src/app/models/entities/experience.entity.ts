export interface EducationExperience {
  institution: string;
  courseName: string;
  startDate: string;
  endDate?: string;
  hours?: number;
  level?: string; // e.g. 'Bachelor', 'Certificate'
  grade?: number;
  skillsGained?: { key: string; xp: number }[];
  notes?: string;
  type?: string; // e.g. 'formal', 'online', 'self-taught'
  performance?: number; // 0-100
  completed?: boolean;
}

export interface JobExperience {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate?: string;
  monthlySalary?: number;
  performanceScore?: number; // 0-100
  responsibilities?: string[];
  skillsGained?: { key: string; xp: number }[];
}

export interface SocialExperience {
  id: string;
  eventType: string; // e.g. 'party', 'meeting', 'date'
  date: string;
  durationHours?: number;
  participants?: number;
  socialScore?: number; // subjective outcome
  skillsGained?: { key: string; xp: number }[];
}
