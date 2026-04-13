import { Skill, SkillCategory } from '../entities/skill.entity';

// Gran catálogo de habilidades realistas categorizadas para un juego de gestión de vida
export const SKILLS_CATALOG: Skill[] = [
  // Cognitive
  {
    key: 'problem_solving',
    name: 'Problem Solving',
    category: SkillCategory.Cognitive,
    description: 'Analizar y resolver problemas complejos.',
  },
  {
    key: 'memory',
    name: 'Memory',
    category: SkillCategory.Cognitive,
    description: 'Retener y recuperar información con eficacia.',
  },
  {
    key: 'logic',
    name: 'Logic & Reasoning',
    category: SkillCategory.Cognitive,
  },
  {
    key: 'learning',
    name: 'Learning Ability',
    category: SkillCategory.Cognitive,
  },
  { key: 'research', name: 'Research', category: SkillCategory.Cognitive },

  // Technical
  {
    key: 'programming',
    name: 'Programming',
    category: SkillCategory.Technical,
  },
  {
    key: 'data_analysis',
    name: 'Data Analysis',
    category: SkillCategory.Technical,
  },
  {
    key: 'sys_admin',
    name: 'System Administration',
    category: SkillCategory.Technical,
  },
  {
    key: 'networking',
    name: 'Networking (IT)',
    category: SkillCategory.Technical,
  },
  {
    key: 'electronics',
    name: 'Electronics',
    category: SkillCategory.Technical,
  },
  { key: 'carpentry', name: 'Carpentry', category: SkillCategory.Technical },
  { key: 'mechanics', name: 'Mechanics', category: SkillCategory.Technical },

  // Creative
  { key: 'writing', name: 'Writing', category: SkillCategory.Creative },
  {
    key: 'drawing',
    name: 'Drawing & Illustration',
    category: SkillCategory.Creative,
  },
  { key: 'music', name: 'Music', category: SkillCategory.Creative },
  {
    key: 'graphic_design',
    name: 'Graphic Design',
    category: SkillCategory.Creative,
  },
  { key: 'photography', name: 'Photography', category: SkillCategory.Creative },

  // Social
  {
    key: 'communication',
    name: 'Communication',
    category: SkillCategory.Social,
  },
  { key: 'empathy', name: 'Empathy', category: SkillCategory.Social },
  { key: 'negotiation', name: 'Negotiation', category: SkillCategory.Social },
  {
    key: 'networking_skill',
    name: 'Networking',
    category: SkillCategory.Social,
  },
  { key: 'leadership', name: 'Leadership', category: SkillCategory.Social },

  // Emotional
  { key: 'resilience', name: 'Resilience', category: SkillCategory.Emotional },
  {
    key: 'stress_management',
    name: 'Stress Management',
    category: SkillCategory.Emotional,
  },
  {
    key: 'emotional_intelligence',
    name: 'Emotional Intelligence',
    category: SkillCategory.Emotional,
  },

  // Physical / practical life
  { key: 'stamina', name: 'Stamina', category: SkillCategory.Physical },
  { key: 'strength', name: 'Strength', category: SkillCategory.Physical },
  {
    key: 'coordination',
    name: 'Coordination',
    category: SkillCategory.Physical,
  },
  { key: 'cooking', name: 'Cooking', category: SkillCategory.Physical },
  { key: 'driving', name: 'Driving', category: SkillCategory.Physical },

  // Life skills
  {
    key: 'time_management',
    name: 'Time Management',
    category: SkillCategory.Life,
  },
  {
    key: 'financial_management',
    name: 'Financial Management',
    category: SkillCategory.Financial,
  },
  {
    key: 'household_management',
    name: 'Household Management',
    category: SkillCategory.Life,
  },
  { key: 'gardening', name: 'Gardening', category: SkillCategory.Life },

  // Education / domain knowledge
  { key: 'math', name: 'Mathematics', category: SkillCategory.Cognitive },
  { key: 'science', name: 'Science', category: SkillCategory.Cognitive },
  { key: 'history', name: 'History', category: SkillCategory.Cognitive },
  { key: 'languages', name: 'Languages', category: SkillCategory.Cognitive },

  // Professional / workplace
  {
    key: 'project_management',
    name: 'Project Management',
    category: SkillCategory.Technical,
  },
  { key: 'sales', name: 'Sales', category: SkillCategory.Social },
  {
    key: 'customer_service',
    name: 'Customer Service',
    category: SkillCategory.Social,
  },
  { key: 'marketing', name: 'Marketing', category: SkillCategory.Technical },
  {
    key: 'business_strategy',
    name: 'Business Strategy',
    category: SkillCategory.Technical,
  },

  // Digital
  {
    key: 'digital_literacy',
    name: 'Digital Literacy',
    category: SkillCategory.Digital,
  },
  {
    key: 'social_media',
    name: 'Social Media Management',
    category: SkillCategory.Digital,
  },

  // Financial specifics
  { key: 'investing', name: 'Investing', category: SkillCategory.Financial },
  { key: 'budgeting', name: 'Budgeting', category: SkillCategory.Financial },
  { key: 'taxes', name: 'Tax Knowledge', category: SkillCategory.Financial },

  // Relationships & parenting
  {
    key: 'dating',
    name: 'Dating & Courtship',
    category: SkillCategory.Relationship,
  },
  { key: 'parenting', name: 'Parenting', category: SkillCategory.Relationship },

  // Health
  { key: 'first_aid', name: 'First Aid', category: SkillCategory.Health },
  { key: 'nutrition', name: 'Nutrition', category: SkillCategory.Health },
];

export const SKILL_KEY_SET = new Set(SKILLS_CATALOG.map((s) => s.key));

// Mapa para búsquedas rápidas por key
export const SKILL_MAP = new Map(SKILLS_CATALOG.map((s) => [s.key, s]));
