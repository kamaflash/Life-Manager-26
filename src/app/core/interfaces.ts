import { JobOffer } from './../shared/sidebar/components/info-modal/job-offer-card/job-offer-card.component';
// app/interfaces/all-interfaces.ts

import { Stats } from '../models/entities/character.entity';
import { InventoryEntry } from '../features/profile/eyelashes/inventary-page/inventary-page.component';

// ==================== REGISTRO Y FORMULARIOS ====================

// Tipos para el formulario de registro
export interface RegisterFormData {
  fullName: string;
  age: number;
  country: string;
  careerGoal: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptTerms: boolean;
  newsletter: boolean;
}

// Tipos para país
export interface Country {
  code: string;
  name: string;
  flag: string;
}

// Tipos para formularios dinámicos
export interface FormField {
  name: string;
  label: string;
  type:
    | 'text'
    | 'image-selector'
    | 'email'
    | 'number'
    | 'password'
    | 'select'
    | 'date'
    | 'textarea'
    | 'difficulty-selector'
    | 'checkbox-simple'
    | 'submit-button'
    | 'checkbox-group'
    | 'link-button';

  placeholder?: string;
  icon?: string;
  required?: boolean;
  disabled?: boolean;
  hidden?: boolean;
  grid?: boolean; // Ocupa múltiples columnas en grid
  fullWidth?: boolean; // Ocupa todo el ancho disponible
  minDate?: string; // Para campos de fecha
  maxDate?: string;

  // Para selects
  options?: {
    label?: string;
    keyValue?: string;
    xp?: number;
    level?: number;
    lastPracticed?: string;
    decayRate?: string;
    locked?: boolean;
    icon?: string;
    description?: string;
  }[];

  maxSelections?: number; // Para checkbox-group
  description?: string;

  // Para difficulty-selector
  buttons?: {
    label: string;
    value: any;
    description?: string;
    icon?: string;
    image?: string;
  }[];

  // Validaciones
  min?: number;
  max?: number;

  // Condicional
  showWhen?: {
    field: string;
    value: any;
  };

  // Específico para password
  showStrength?: boolean;
}

export interface FormSection {
  title?: string;
  icon?: string;
  description?: string;
  fullWidth?: boolean; // Toda la sección en ancho completo
  fields: FormField[];
}

export interface FormConfig {
  sections: FormSection[];
  columns?: number;
  showProgress?: boolean;
  currentStep?: number;
  totalSteps?: number;
  showSocialLogin?: boolean;
}

export interface PasswordStrength {
  score: number;
  text: string;
  color: string;
}

// ==================== DATOS DE CUENTA Y PERSONAJE ====================

export interface AccountData {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
}

export interface CharacterData {
  characterName: string;
  characterAge: number;
  characterGender: 'male' | 'female' | 'nonbinary' | 'prefer_not_say';
  background: 'graduate' | 'professional' | 'career_change' | 'entrepreneur';
  startingCity: 'madrid' | 'barcelona' | 'nyc' | 'silicon_valley';
  careerPath: 'software' | 'data' | 'finance' | 'marketing' | 'management';
}

export interface CompleteRegistrationData {
  account: AccountData;
  character: CharacterData;
}

export interface CharacterExpenses {
  housing: number;
  food: number;
  transport: number;
  education: number;
  other: number;
}

export interface CharacterIncome {
  nomina: number;
  educationIncome: number;
  otherIncome: number;
}

// ==================== PERSONAJE Y SISTEMA DE JUEGO ====================

// Interfaz principal del personaje
export interface Character {
  id: string;
  name: string;
  avatar?: string;
  age: number;
  gender: string;
  stats: {
    intelligence: number;
    charisma: number;
    creativity: number;
    resilience: number;
    health: number;
    energy: number;
    happiness: number;
    stress: number;
    finances: number;
  };
  skills: Record<
    string,
    {
      keyValue: string;
      level: number;
      xp: number;
      locked: boolean;
    }
  >;
  interests: string[];
  education: Education[];
  createdAt: string;
  updatedAt: string;
  accounts: Account[];
  jobs: JobOffer[];
  inventory?: InventoryEntry[];

  // Experiencia
  xpAcademy: number;
  xpJobs: number;
  level: number;
}

// Información personal extendida del personaje
export interface CharacterPersonalInfo {
  birthDate?: string;
  birthplace?: string;
  nationality?: string;
  occupation?: string;
  relationshipStatus?:
    | 'SINGLE'
    | 'DATING'
    | 'MARRIED'
    | 'DIVORCED'
    | 'COMPLICATED';
  personalityTraits?: string[];
  biography?: string;
  avatarUrl?: string;
}

// Metas y objetivos del personaje
export interface Goal {
  id: string;
  title: string;
  description: string;
  type: 'CAREER' | 'EDUCATION' | 'FINANCIAL' | 'PERSONAL' | 'SOCIAL' | 'HEALTH';
  targetValue: number;
  currentValue: number;
  deadline?: string;
  completed: boolean;
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  rewards?: {
    xp: number;
    money: number;
    items?: string[];
    unlockables?: string[];
  };
}

// Relaciones sociales del personaje
export interface Relationship {
  id: string;
  characterId: string;
  characterName: string;
  type: 'FRIEND' | 'FAMILY' | 'ROMANTIC' | 'PROFESSIONAL' | 'RIVAL';
  level: number;
  trust: number;
  lastInteraction: string;
  history: Interaction[];
  status: 'ACTIVE' | 'INACTIVE' | 'BROKEN';
}

export interface Interaction {
  id: string;
  date: string;
  type: string;
  description: string;
  relationshipChange: number;
}

// Inventario del personaje
export interface InventoryItem {
  id: number;

  // 🧾 Info básica
  name: string;
  description?: string;
  img?: string;

  // 📦 Inventario
  quantity: number;
  stackable?: boolean;

  // 💰 Economía
  price: number;
  sellable?: boolean;

  // ⚡ Gameplay
  paCost?: number;
  usageType?: 'CONSUMABLE' | 'EQUIPMENT' | 'PASSIVE';

  // 🎯 Estado
  usable?: boolean;
  active?: boolean;

  // ⏳ Sistema tiempo
  cooldownHours?: number;
  lastUsedAt?: Date | string;

  // 🎨 Game feel
  rarity?: 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';

  // ✨ Efectos
  effects?: {
    type: string; // energy, happiness, money, etc
    value: number;
  }[];

  // 📅 Meta
  acquiredDate: Date | string;
}

export interface ItemEffect {
  stat: string;
  value: number;
  duration?: number; // en horas
}

// Logros del personaje
export interface Achievement {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  unlockDate?: string;
  icon: string;
  points: number;
  secret: boolean;
  category: 'GENERAL' | 'ACADEMIC' | 'FINANCIAL' | 'SOCIAL' | 'SKILL';
}

// Estado del juego
export interface GameState {
  day: number;
  week: number;
  month: number;
  year: number;
  season: 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
  timeOfDay: 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT';
  location: string;
}

// Configuración del personaje
export interface CharacterSettings {
  difficulty: 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT';
  autoSave: boolean;
  notifications: boolean;
  theme: string;
  language: string;
}

// Personaje detallado (extensión de Character)
export interface DetailedCharacter extends Character {
  personalInfo?: CharacterPersonalInfo;
  goals?: Goal[];
  relationships?: Relationship[];
  inventory?: InventoryEntry[];
  achievements?: Achievement[];
  gameState?: GameState;
  settings?: CharacterSettings;
}

// ==================== EDUCACIÓN ====================

export interface Education {
  id: number;
  characterId: number;
  trainingId: number;
  trainingName: string;
  trainingType: TrainingType;
  trainingDifficulty: TrainingDifficulty;
  status: TrainingStatus;
  progress: number;
  investedHours: number;
  startedAt: string; // ISO string
  finishedAt: string | null;
  academicXpGained: number | null;
  applied: boolean;
}

export type TrainingStatus =
  | 'AVAILABLE'
  | 'IN_PROGRESS'
  | 'COMPLETED'
  | 'FAILED';
export type TrainingType =
  | 'COURSE'
  | 'DEGREE'
  | 'MASTER'
  | 'CERTIFICATION'
  | 'WORKSHOP'
  | 'VOCATIONAL_TRAINING' // FP
  | 'HIGH_SCHOOL';
export type TrainingDifficulty =
  | 'BASIC'
  | 'INTERMEDIATE'
  | 'ADVANCED'
  | 'EXPERT';

// ==================== FINANZAS ====================

export interface Account {
  id: number;
  ownerType: 'CHARACTER' | 'USER' | 'BUSINESS';
  ownerId: number;
  balance: number;
  savings?: number | null;
  debt?: number | null;
  incomes: Income[];
  expenses: Expense[];
  transactions?: Transaction[];
}

export interface Income {
  id: number;
  source: string;
  amount: number;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'ONE_TIME';
  active: boolean;
  externalRefType: string;
  externalRefId: number;
  description?: string;
  category?: IncomeCategory;
  startDate?: string;
  endDate?: string | null;
}

export interface Expense {
  id: number;
  concept: string;
  amount: number;
  category: ExpenseCategory;
  frequency: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'ONE_TIME';
  essential: boolean;
  startDate: string;
  endDate: string | null;
  active: boolean;
  externalRefType: string;
  externalRefId: number;
  description?: string;
}

export interface Transaction {
  id: number;
  type: 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'INVESTMENT';
  amount: number;
  description: string;
  date: string;
  category: string;
  accountId: number;
  balanceAfter: number;
}

export type IncomeCategory =
  | 'SALARY'
  | 'FREELANCE'
  | 'INVESTMENT'
  | 'GIFT'
  | 'ALLOWANCE'
  | 'BUSINESS'
  | 'OTHER';

export type ExpenseCategory =
  | 'HOUSING'
  | 'FOOD'
  | 'TRANSPORT'
  | 'UTILITIES'
  | 'HEALTHCARE'
  | 'EDUCATION'
  | 'ENTERTAINMENT'
  | 'SHOPPING'
  | 'DEBT_PAYMENT'
  | 'SAVINGS'
  | 'OTHER';

// ==================== ACCIONES Y CATEGORÍAS ====================

export interface Action {
  name: string;
  description: string;
  icon: string;
  cost?: number | string;
  costType?: 'subscribe' | 'search' | 'requirement' | 'none';
  academicXpReward?: string;
  showArrow?: boolean;
}

export interface ActionCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  badge: string;
  actions: Action[];
}

export type ProgressLevel =
  | 'LEVEL_1'
  | 'LEVEL_2'
  | 'LEVEL_3'
  | 'LEVEL_4'
  | 'LEVEL_5';

// ==================== FORMACIÓN Y CURSOS ====================

export interface Formation {
  id: number;
  code: string;
  name: string;
  description: string;
  category: string;
  type: 'COURSE' | 'WORKSHOP' | 'CERTIFICATION';
  difficulty: 'BASIC' | 'INTERMEDIATE' | 'ADVANCED';
  minEducationLevel: string;
  minAcademicLevel: number;
  minAcademicXp: number;
  maxAcademicXp: number;
  durationHours: number;
  cost: number;
  effort: number;
  academicXpReward: number;
  repeatable: boolean;
  active: boolean;
  stats: Stats;
}

// ==================== TARJETAS DE ACCIÓN ====================

export interface ActionCard {
  id: number;
  name: string;
  description: string;
  icon: string;
  cost: number;
  costType: 'subscribe' | 'money';
  academicXpReward: string;
  showArrow: boolean;
}

// ==================== CONFIGURACIÓN Y TEMAS ====================

export interface ThemeOption {
  id: string;
  name: string;
  description: string;
  icon: string;
  swatchClass: string;
  gradient: string;
  cssClass: string; // Nueva propiedad para la clase CSS real
}

export interface UserSettings {
  theme: string;
  notifications: boolean;
  compactMode: boolean;
  soundEnabled: boolean;
  autoSave: boolean;
  language: string;
  fontSize: 'small' | 'medium' | 'large';
}

// ==================== NOTIFICACIONES ====================

export interface Notification {
  id: number;
  type: 'message' | 'event' | 'system' | 'achievement' | 'warning';
  title: string;
  message: string;
  time: string;
  read: boolean;
  priority: 'low' | 'medium' | 'high';
  actionUrl?: string;
  actionLabel?: string;
}

// ==================== CALENDARIO Y EVENTOS ====================

export interface CalendarEvent {
  id: number;
  title: string;
  description?: string;
  date: Date;
  time: string;
  duration: number; // en minutos
  type: 'MEETING' | 'TASK' | 'REMINDER' | 'EVENT' | 'DEADLINE';
  color: string;
  location?: string;
  attendees?: string[];
  repeat?: 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  completed: boolean;
}

// ==================== ESTADÍSTICAS Y MÉTRICAS ====================

export interface StatsSummary {
  totalIncome: number;
  totalExpenses: number;
  netBalance: number;
  totalDebt: number;
  totalSavings: number;
  skillCount: number;
  avgSkillLevel: number;
  activeEducationCount: number;
  completedGoals: number;
  achievementPoints: number;
  playTimeHours: number;
}

export interface MonthlyFinancialRecord {
  month: string;
  income: number;
  expenses: number;
  balance: number;
  savings: number;
}

// ==================== ENUMS Y TIPOS UTILITARIOS ====================

export type Gender = 'male' | 'female' | 'nonbinary' | 'prefer_not_say';
export type Difficulty = 'BASIC' | 'INTERMEDIATE' | 'ADVANCED' | 'EXPERT';
export type Frequency = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'ONE_TIME';
export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER' | 'INVESTMENT';
export type RelationshipType =
  | 'FRIEND'
  | 'FAMILY'
  | 'ROMANTIC'
  | 'PROFESSIONAL'
  | 'RIVAL';
export type ItemType =
  | 'EQUIPMENT'
  | 'CONSUMABLE'
  | 'MATERIAL'
  | 'DOCUMENT'
  | 'KEY_ITEM';
export type AchievementCategory =
  | 'GENERAL'
  | 'ACADEMIC'
  | 'FINANCIAL'
  | 'SOCIAL'
  | 'SKILL';
export type Season = 'SPRING' | 'SUMMER' | 'AUTUMN' | 'WINTER';
export type TimeOfDay = 'MORNING' | 'AFTERNOON' | 'EVENING' | 'NIGHT';

// ==================== TIPOS PARA COMPONENTES ====================

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type SpinnerType =
  | 'circle'
  | 'dots'
  | 'ring'
  | 'pulse'
  | 'bars'
  | 'dual-ring';
export type SpinnerColor =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'success'
  | 'warning'
  | 'danger'
  | 'light'
  | 'dark'
  | 'white'
  | 'theme';

export type SpinnerMode = 'inline' | 'fullscreen' | 'container';

// ==================== TIPOS PARA HEADER Y NAVEGACIÓN ====================

export interface NavItem {
  id: string;
  name: string;
  icon: string;
  link?: string;
  dropdown?: NavDropdownItem[];
}

export interface NavDropdownItem {
  name: string;
  icon: string;
  link: string;
  description?: string;
  badge?: string;
}

// ==================== RESPUESTAS DE API ====================

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ==================== FILTROS Y BÚSQUEDAS ====================

export interface FilterOptions {
  search?: string;
  category?: string;
  difficulty?: Difficulty;
  minCost?: number;
  maxCost?: number;
  activeOnly?: boolean;
  sortBy?: 'name' | 'cost' | 'difficulty' | 'date';
  sortOrder?: 'asc' | 'desc';
}

// ==================== ESTADOS Y PROGRESO ====================

export interface ProgressBar {
  current: number;
  max: number;
  label: string;
  color: string;
  showPercentage?: boolean;
}

export interface LevelProgress {
  currentLevel: number;
  currentXp: number;
  xpToNextLevel: number;
  totalXp: number;
  percentage: number;
}

// ==================== ARCHIVOS Y RECURSOS ====================

export interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: string;
  description?: string;
}

// Interfaces para tipado
export interface MetricCard {
  id: string;
  title: string;
  value: number | string;
  change: number;
  changeType: 'positive' | 'negative' | 'neutral';
  icon: string;
  color:
    | 'primary'
    | 'success'
    | 'warning'
    | 'danger'
    | 'info'
    | 'indigo'
    | 'purple';
  format?: 'number' | 'percent' | 'currency' | 'duration';
  suffix?: string;
  prefix?: string;
  description?: string;
  loading?: boolean;
}

export interface ChartData {
  labels: string[];
  datasets: {
    label: string;
    data: number[];
    color?: string;
    type?: 'line' | 'bar';
    fill?: boolean;
  }[];
}

export interface ActivityItem {
  id: string;
  title: string;
  description: string;
  timestamp: Date;
  type: 'success' | 'error' | 'warning' | 'info' | 'update';
  user?: string;
  userAvatar?: string;
  metadata?: any;
}

export interface TopItem {
  id: string;
  name: string;
  value: number;
  change: number;
  avatar?: string;
  icon?: string;
  color?: string;
}

export interface QuickStat {
  id: string;
  label: string;
  value: number | string;
  icon: string;
  trend: 'up' | 'down' | 'stable';
  color: string;
  format?: string;
}

export enum SkillTabType {
  DASHBOARD = 'dashboard',
  SKILLS = 'skills',
  GAPS = 'gaps',
}

export interface SkillTab {
  id: SkillTabType;
  label: string;
  icon: string;
}

export interface Skill {
  id: string;
  name: string;
  category:
    | 'frontend'
    | 'backend'
    | 'database'
    | 'devops'
    | 'cloud'
    | 'mobile'
    | 'ai-ml'
    | 'tools'
    | 'soft'
    | 'other';
  level: number; // 1-5
  experience: number; // meses de experiencia
  lastUsed: Date;
  favorite: boolean;
  projects: number;
  certified: boolean;
  description: string;
  tags: string[];
}

export interface SkillCategory {
  id: string;
  name: string;
  icon: string;
  color: string;
  count: number;
  totalLevel: number;
}

export interface SkillProgress {
  label: string;
  value: number;
  target: number;
  progress: number;
}
export interface Course {
  id: number;
  code: string;
  name: string;
  description: string;
  category: string;
  type: string;
  difficulty: string;
  minEducationLevel: string;
  minAcademicLevel: number;
  minAcademicXp: number;
  maxAcademicXp: number;
  allowedCareers: string[];
  durationHours: number;
  cost: number;
  effort: number;
  academicXpReward: number;
  skillsUnlocked: string[];
  repeatable: boolean;
  active: boolean;
  xp: number | null;
  level: number | null;
  lastPracticed: string | null;
  decayRate: number | null;
  locked: boolean | null;
  stats: Stats;
}

export interface CharacterTrainingDto {
  id: number;
  characterId: number;
  vacancyId: number;
  positionId: number;
  appliedAt: string | null;
  status: string;
  matchedSkills: string[];
  matchScore: number;
}
export const CONTRACT_LABELS = {
  full_time: 'Jornada completa',
  part_time: 'Media jornada',
  temporary: 'Temporal',
  freelance: 'Freelance',
};

export const WORK_MODALITY_LABELS = {
  onsite: 'Presencial',
  hybrid: 'Híbrido',
  remote: 'Remoto',
};

export interface Scholarship {
  id: number;
  name: string;
  description: string;
  amount: number; // Monto total o mensual (según frecuencia)
  frequency?: 'ONE_TIME' | 'MONTHLY' | 'YEARLY'; // Opcional
  requirements: string[]; // Lista de requisitos
  eligibility?: 'ELIGIBLE' | 'NOT_ELIGIBLE' | 'ALREADY_APPLIED'; // Estado de elegibilidad para el personaje actual
  deadline?: string; // Fecha límite (ISO)
  image?: string; // URL de imagen opcional
}
// types/advance.types.ts
export enum AdvanceType {
    NORMAL_DAY = "NORMAL_DAY",
    WEEKEND = "WEEKEND",
    VACATION = "VACATION",
    WORK_SHIFT = "WORK_SHIFT",
    STUDY_SESSION = "STUDY_SESSION",
    SLEEP = "SLEEP",
    FAST_TRAVEL = "FAST_TRAVEL",
    MONTH_END = "MONTH_END"  // ← Este es el que necesitas
}

export interface TimeAdvanceRequest {
  characterId: number;
  advanceType: AdvanceType;
  targetTime?: Date;
  forceAdvance?: boolean;
}

// core/interfaces.ts
export interface DayInfo {
    dayName: string;
    dayOfWeek: number;
    isWeekend: boolean;
    isVacation: boolean;
    isHoliday: boolean;
    season: string;
    // ✨ Nuevos campos (coinciden con el DTO)
    currentDay: number;
    currentMonth: number;
    currentYear: number;
    daysInMonth: number;
    isLastDayOfMonth: boolean;
    isLastWeekOfMonth: boolean;
    isLastThreeDays: boolean;
    daysUntilEndOfMonth: number;
    monthProgress: number;
    isPayDay: boolean;
    isMonthEndEvent: boolean;
}
// interfaces/time-advance.interface.ts
// interfaces.ts - Corrige las definiciones duplicadas

export interface TimeAdvanceResponse {
  success: boolean;
  message: string;
  newActualityAt: string;  // ← CAMBIAR a string (el backend devuelve string)
  paRemaining: number;
  energyChange: number;
  stressChange: number;
  statChanges: Record<string, number> | null;  // ← Permitir null
  events: BackendEvent[];
  dayInfo: DayInfo | null;  // ← Permitir null
}
// Interfaz para eventos del backend
export interface BackendEvent {
  type: string;
  title: string;
  description: string;
  icon: string | null;
  color: string | null;
  energyGain: number;
  stressReduction: number;
  moneyEarned: number;
  xpGained: number;
  skillsUnlocked: string[] | null;
  itemsReceived: any[] | null;
  metadata: any;
  date: string; // ← Agregar fecha actualizada

}

// Interfaz para eventos que muestra la UI
export interface DayEvent {
  type: string;
  title: string;
  description: string;
  energyGain: number;
  stressReduction: number;
  moneyEarned?: number;
  xpGained?: number;
  skillsUnlocked?: string[] | null;
  itemsReceived?: any[] | null;
  metadata?: any;
}

export interface DayInfo {
  dayName: string;
  dayOfWeek: number;
  isWeekend: boolean;
  isVacation: boolean;
  isHoliday: boolean;
  season: string;
  weather?: string;
}

export interface TimeAdvanceRequest {
  characterId: number;
  advanceType: AdvanceType;
  targetTime?: Date;
  forceAdvance?: boolean;
}
// En el mismo archivo, añade estas interfaces:

// IRPF Interfaces
export interface TaxWithholdingHistory {
  characterId: number;
  year: number;
  monthlyWithholdings: MonthlyWithholding[];
  totalAnnualGross: number;
  totalAnnualWithheld: number;
  averageRate: number;
}

export interface MonthlyWithholding {
  period: string; // YearMonth format "2025-01"
  grossIncome: number;
  irpfRate: number;
  irpfWithheld: number;
}

export interface TaxFiling {
  id: number;
  characterId: number;
  taxYear: number;
  totalGrossIncome: number;
  totalDeductions: number;
  taxableBase: number;
  calculatedTax: number;
  totalWithheld: number;
  result: number;
  resultType: 'TO_PAY' | 'TO_RECEIVE' | 'NEUTRAL' | 'DRAFT';
  status: 'DRAFT' | 'SUBMITTED' | 'PROCESSING' | 'COMPLETED' | 'CANCELLED';
  filingDate: string | null;
  paymentDeadline: string | null;
  amountToPay: number;
  amountToReceive: number;
  paymentStatus: 'PENDING' | 'PAID' | 'OVERDUE' | 'REFUNDED';
  submittedAt: string | null;
  createdAt: string;
}

export interface TaxFilingPeriod {
  id: number;
  taxYear: number;
  name: string;
  filingStartDate: string;
  filingEndDate: string;
  status: 'UPCOMING' | 'ACTIVE' | 'CLOSED';
  minimumTaxable: number;
  lateFilingAllowed: boolean;
  lateFilingPenalty: number;
}

export interface TaxDashboard {
  characterId: number;
  characterName: string;
  totalWithheldCurrentYear: number;
  estimatedTax: number;
  estimatedResult: number;
  daysUntilDeadline: number;
}

export interface TaxNotification {
  id: number;
  characterId: number;
  taxFilingId: number;
  notificationType: string;
  title: string;
  message: string;
  status: string;
  amount: number;
  createdAt: string;
}

export interface CartItem {
    product: Product;
    quantity: number;
}

export interface Product {
    id: number;
    name: string;
    price: number;
    discountPrice?: number;
    img?: string;
    icon?: string;
    category: string;
    rarity?: string;
    requiredLevel?: number;
    description?: string;
}
