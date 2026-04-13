import {
  CharacterExpenses,
  CharacterIncome,
  ProgressLevel,
} from '../../core/interfaces';

export interface CharacterPreview {
  // ===== IDENTIDAD =====

  /** Nombre completo del personaje */
  fullName: string;
  avatar: string;

  /** Edad actual del personaje (calculada a partir de la fecha de nacimiento) */
  age: number;

  /** Ciudad de origen o actual del personaje */
  city: any;

  /** Indica si vive en su ciudad de origen ('si') o en otra ('no') */
  residentialCity: 'si' | 'no';
  newIncome: number;
  newExpense: number;
  /** Género con el que se identifica el personaje */
  gender: 'male' | 'female' | 'nonbinary' | 'unspecified';

  // ===== SITUACIÓN VITAL =====

  /** Situación actual del personaje (estudios, trabajo o desempleo) */
  currentSituation:
    | 'high_school'
    | 'vocational_training'
    | 'university'
    | 'unemployed'
    | 'working';

  /** Contexto familiar y nivel de estabilidad */
  familySituation: 'stable_family' | 'working_family' | 'difficult_situation';

  /** Expectativas o presiones familiares percibidas */
  familyExpectations: string[];

  // ===== EDUCACIÓN =====

  /** Nivel educativo alcanzado hasta el momento */
  educationLevel:
    | 'none'
    | 'basic'
    | 'secondary'
    | 'vocational'
    | 'technical'
    | 'highschool'
    | 'university';

  /** Campo principal de estudios o interés educativo (ej: technology, arts) */
  educationField: string;

  /** Especialización dentro del campo educativo (ej: software, design) */
  educationSpecialization: string;

  /** Rendimiento académico histórico del personaje */
  academicPerformance: 'low' | 'average' | 'high' | 'excellent';

  /** Carencias educativas o conocimientos pendientes */
  educationGaps: string[];

  // ===== PROFESIONAL / FUTURO =====

  /** Área profesional de mayor interés */
  careerInterest:
    | 'technology'
    | 'health'
    | 'arts'
    | 'business'
    | 'education'
    | 'sports'
    | 'construction'
    | 'creative'
    | 'social'
    | 'science'
    | 'hospitality'
    | 'other';

  /** Aspiración principal a medio/largo plazo */
  aspiration:
    | 'university'
    | 'vocational_training'
    | 'employment'
    | 'entrepreneurship';

  /** Tiempo disponible para estudiar o trabajar */
  availableTime: 'full_time' | 'part_time' | 'limited';

  /** Recursos de aprendizaje utilizados (libros, cursos, plataformas, etc.) */
  learningResources: string[];

  /** Habilidades técnicas conocidas por el personaje */
  technicalSkills: string[];

  /** Fortalezas personales (soft skills o rasgos destacados) */
  strengths: string[];

  // ===== ECONOMÍA =====

  /** Tipo de apoyo económico recibido */
  economicSupport: 'none' | 'partial_support' | 'full_support';

  /** Ingresos mensuales totales */
  monthlyIncome: number;

  /** Fuentes de ingresos actuales */
  incomeSources: string[];
  incomes: CharacterIncome;

  /** Ahorros acumulados */
  savings: number;

  /** Deudas pendientes */
  debts: number;

  /** Gastos mensuales desglosados */
  expenses: CharacterExpenses;

  // ===== RETOS, APOYO Y METAS =====

  /** Dificultades personales, sociales o económicas */
  challenges: string[];

  /** Red de apoyo (familia, amigos, mentores, instituciones) */
  supportSystem: string[];

  /** Objetivos a largo plazo */
  longTermGoals: string[];

  /** Objetivos a corto plazo */
  shortTermGoals: string[];

  // ===== EXPERIENCIA =====

  /** Experiencia académica acumulada */
  academicXp: number;

  /** Experiencia laboral acumulada */
  workXp: number;

  // ===== NIVELES =====

  /** Nivel académico actual del personaje */
  academicLevel: ProgressLevel;

  /** Nivel profesional/laboral actual del personaje */
  workLevel: ProgressLevel;
}
