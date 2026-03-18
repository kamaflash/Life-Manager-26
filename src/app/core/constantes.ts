export const ACADEMIC_XP_LEVELS = {
  LEVEL_1: 0,
  LEVEL_2: 100,
  LEVEL_3: 250,
  LEVEL_4: 500,
  LEVEL_5: 900,
};

export const WORK_XP_LEVELS = {
  LEVEL_1: 0,
  LEVEL_2: 150,
  LEVEL_3: 350,
  LEVEL_4: 700,
  LEVEL_5: 1200,
};
export const AcademicActionsXp = {
  STUDY_DAY: 10,
  FINISH_COURSE: 50,
  GOOD_PERFORMANCE: 20,
  USE_RESOURCE: 5,
};

export const WorkActionsXp = {
  WORK_DAY: 15,
  PROJECT_DONE: 40,
  STABLE_JOB: 25,
  ENTREPRENEURSHIP: 30,
};

export const PROVINCIAS_ESPAÑA = [
  { label: 'Álava', keyValue: 'alava', avgRoomRent: 450 },
  { label: 'Albacete', keyValue: 'albacete', avgRoomRent: 300 },
  { label: 'Alicante', keyValue: 'alicante', avgRoomRent: 400 },
  { label: 'Almería', keyValue: 'almeria', avgRoomRent: 320 },
  { label: 'Asturias', keyValue: 'asturias', avgRoomRent: 380 },
  { label: 'Ávila', keyValue: 'avila', avgRoomRent: 250 },
  { label: 'Badajoz', keyValue: 'badajoz', avgRoomRent: 240 },
  { label: 'Balears, Illes', keyValue: 'illes_balears', avgRoomRent: 500 },
  { label: 'Barcelona', keyValue: 'barcelona', avgRoomRent: 620 },
  { label: 'Bizkaia', keyValue: 'bizkaia', avgRoomRent: 520 },
  { label: 'Burgos', keyValue: 'burgos', avgRoomRent: 280 },
  { label: 'Cáceres', keyValue: 'caceres', avgRoomRent: 230 },
  { label: 'Cádiz', keyValue: 'cadiz', avgRoomRent: 310 },
  { label: 'Cantabria', keyValue: 'cantabria', avgRoomRent: 380 },
  { label: 'Castellón', keyValue: 'castellon', avgRoomRent: 290 },
  { label: 'Ceuta', keyValue: 'ceuta', avgRoomRent: 350 },
  { label: 'Ciudad Real', keyValue: 'ciudad_real', avgRoomRent: 190 },
  { label: 'Córdoba', keyValue: 'cordoba', avgRoomRent: 260 },
  { label: 'Cuenca', keyValue: 'cuenca', avgRoomRent: 280 },
  { label: 'Girona', keyValue: 'girona', avgRoomRent: 470 },
  { label: 'Granada', keyValue: 'granada', avgRoomRent: 300 },
  { label: 'Guadalajara', keyValue: 'guadalajara', avgRoomRent: 290 },
  { label: 'Gipuzkoa', keyValue: 'gipuzkoa', avgRoomRent: 550 },
  { label: 'Huelva', keyValue: 'huelva', avgRoomRent: 210 },
  { label: 'Huesca', keyValue: 'huesca', avgRoomRent: 300 },
  { label: 'Jaén', keyValue: 'jaen', avgRoomRent: 250 },
  { label: 'La Rioja', keyValue: 'la_rioja', avgRoomRent: 330 },
  { label: 'Las Palmas', keyValue: 'las_palmas', avgRoomRent: 360 },
  { label: 'León', keyValue: 'leon', avgRoomRent: 270 },
  { label: 'Lleida', keyValue: 'lleida', avgRoomRent: 340 },
  { label: 'Lugo', keyValue: 'lugo', avgRoomRent: 240 },
  { label: 'Madrid', keyValue: 'madrid', avgRoomRent: 600 },
  { label: 'Málaga', keyValue: 'malaga', avgRoomRent: 440 },
  { label: 'Murcia', keyValue: 'murcia', avgRoomRent: 320 },
  { label: 'Navarra', keyValue: 'navarra', avgRoomRent: 480 },
  { label: 'Ourense', keyValue: 'ourense', avgRoomRent: 240 },
  { label: 'Palencia', keyValue: 'palencia', avgRoomRent: 230 },
  { label: 'Pontevedra', keyValue: 'pontevedra', avgRoomRent: 290 },
  { label: 'Salamanca', keyValue: 'salamanca', avgRoomRent: 280 },
  {
    label: 'Santa Cruz de Tenerife',
    keyValue: 'santa_cruz_de_tenerife',
    avgRoomRent: 400,
  },
  { label: 'Segovia', keyValue: 'segovia', avgRoomRent: 260 },
  { label: 'Sevilla', keyValue: 'sevilla', avgRoomRent: 380 },
  { label: 'Soria', keyValue: 'soria', avgRoomRent: 250 },
  { label: 'Tarragona', keyValue: 'tarragona', avgRoomRent: 310 },
  { label: 'Teruel', keyValue: 'teruel', avgRoomRent: 280 },
  { label: 'Toledo', keyValue: 'toledo', avgRoomRent: 330 },
  { label: 'València', keyValue: 'valencia', avgRoomRent: 410 },
  { label: 'Valladolid', keyValue: 'valladolid', avgRoomRent: 290 },
  { label: 'Vizcaya', keyValue: 'vizcaya', avgRoomRent: 510 },
  { label: 'Zamora', keyValue: 'zamora', avgRoomRent: 240 },
  { label: 'Zaragoza', keyValue: 'zaragoza', avgRoomRent: 380 },
  { label: 'Melilla', keyValue: 'melilla', avgRoomRent: 330 },
];
export const TECHNICAL_SKILLS_DATA = [
  {
    label: 'Informática básica',
    keyValue: 'basic_computer',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },

  {
    label: 'Ofimática (Word, Excel)',
    keyValue: 'office',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },

  {
    label: 'Programación básica',
    keyValue: 'basic_programming',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },

  {
    label: 'Diseño gráfico',
    keyValue: 'graphic_design',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },

  {
    label: 'Mecánica',
    keyValue: 'mechanics',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },

  {
    label: 'Electricidad',
    keyValue: 'electricity',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },

  {
    label: 'Cocina',
    keyValue: 'cooking',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },

  {
    label: 'Idiomas',
    keyValue: 'languages',
    xp: 0,
    level: 1,
    lastPracticed: "",
    decayRate: "",
    locked: false,
  },
];

export const SOFT_SKILLS_DATA = [
  {
    label: 'Matemáticas y lógica',
    keyValue: 'math_logic',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
  {
    label: 'Comunicación verbal',
    keyValue: 'verbal_communication',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
  {
    label: 'Creatividad',
    keyValue: 'creativity',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
  {
    label: 'Trabajo en equipo',
    keyValue: 'teamwork',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
  {
    label: 'Responsabilidad',
    keyValue: 'responsibility',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
  {
    label: 'Adaptabilidad',
    keyValue: 'adaptability',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
  {
    label: 'Liderazgo',
    keyValue: 'leadership',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
  {
    label: 'Resolución de problemas',
    keyValue: 'problem_solving',
    xp: 0,
    level: 1,
    lastPracticed: '',
    decayRate: '',
    locked: false,
  },
];
export const GENDER_OPTIONS_DATA = [
  {
    label: 'Hombre',
    keyValue: 'male',
    icon: 'man',
    locked: false,
  },
  {
    label: 'Mujer',
    keyValue: 'female',
    icon: 'woman',
    locked: false,
  },
  {
    label: 'No binario',
    keyValue: 'nonbinary',
    icon: 'person',
    locked: false,
  },
  {
    label: 'Prefiero no decirlo',
    keyValue: 'unspecified',
    icon: 'sentiment_satisfied',
    locked: false,
  },
];

export const EXPECTATIONS_DATA = [
  {
    label: 'Que estudie una carrera',
    keyValue: 'expect_university',
    locked: false,
  },
  {
    label: 'Que aprenda un oficio',
    keyValue: 'expect_trade',
    locked: false,
  },
  {
    label: 'Que ayude en el negocio familiar',
    keyValue: 'expect_family_business',
    locked: false,
  },
  {
    label: 'Que trabaje cuanto antes',
    keyValue: 'expect_work',
    locked: false,
  },
  {
    label: 'Que decida por mí mismo',
    keyValue: 'expect_independence',
    locked: false,
  },
];
export const LIFE_GOALS_DATA = [
  {
    label: 'Tener una carrera estable',
    keyValue: 'stable_career',
    locked: false,
  },
  {
    label: 'Crear mi propio negocio',
    keyValue: 'own_business',
    locked: false,
  },
  {
    label: 'Viajar y conocer mundo',
    keyValue: 'travel',
    locked: false,
  },
  {
    label: 'Formar una familia',
    keyValue: 'family',
    locked: false,
  },
  {
    label: 'Contribuir a la sociedad',
    keyValue: 'contribute',
    locked: false,
  },
  {
    label: 'Ser reconocido en mi campo',
    keyValue: 'recognition',
    locked: false,
  },
  {
    label: 'Equilibrio vida-trabajo',
    keyValue: 'work_life_balance',
    locked: false,
  },
  {
    label: 'Independencia financiera',
    keyValue: 'financial_independence',
    locked: false,
  },
];

export const LIFE_GOAL_DATA_2 = [
              {
                label: 'Terminar mis estudios actuales',
                keyValue: 'finish_studies',
                checked: false,
              },
              {
                label: 'Aprender una nueva habilidad',
                keyValue: 'learn_skill',
                checked: false,
              },
              {
                label: 'Conseguir mi primer trabajo',
                keyValue: 'first_job',
                checked: false,
              },
              { label: 'Ahorrar dinero', keyValue: 'save_money', checked: false },
              {
                label: 'Mejorar mis notas',
                keyValue: 'improve_grades',
                checked: false,
              },
              {
                label: 'Hacer nuevos amigos',
                keyValue: 'new_friends',
                checked: false,
              },
              {
                label: 'Participar en actividades extraescolares',
                keyValue: 'extracurricular',
                checked: false,
              },
              {
                label: 'Tomar decisiones sobre mi futuro',
                keyValue: 'future_decisions',
                checked: false,
              },
            ]
export const TRAINING_STATUS_LABEL = {
  AVAILABLE: 'Disponible',
  IN_PROGRESS: 'En curso',
  COMPLETED: 'Completado',
  FAILED: 'Fallido'
};

export const TRAINING_TYPE_LABEL = {
  COURSE: 'Curso',
  DEGREE: 'Grado',
  MASTER: 'Máster',
  CERTIFICATION: 'Certificación',
  WORKSHOP: 'Taller',
  VOCATIONAL_TRAINING: 'Formación Profesional',
  HIGH_SCHOOL: 'Bachillerato'
};

export const DIFFICULTY_LABEL = {
  BASIC: 'Básico',
  INTERMEDIATE: 'Intermedio',
  ADVANCED: 'Avanzado',
  EXPERT: 'Experto'
};

export const HIGH_SCHOOL = {
  "id": 105,
  "code": "HIGH_SCHOOL_01",
  "name": "Estudios Secundaria",
  "description": "Estudiando Bachillerato",
  "category": "education",
  "type": "HIGH_SCHOOL",
  "difficulty": "BASIC",
  "minEducationLevel": "none",
  "minAcademicLevel": 0,
  "minAcademicXp": 0,
  "maxAcademicXp": 100,
  "allowedCareers": [
    "other"
  ],
  "durationHours": 300,
  "cost": 0,
  "effort": 30,
  "academicXpReward": 180,
  "skillsUnlocked": [
    "reading",
    "writing",
    "basic_math"
  ],
  "repeatable": false,
  "active": true,
  "xp": 180,
  "level": 1,
  "lastPracticed": "2026-02-07T23:25:08.819Z",
  "decayRate": 0.03,
  "locked": false
};

export const FORMACION_PROFESIONAL = {
  "id": 104,
  "code": "FORMACION_PROFESIONAL_01",
  "name": "Formación Profesional",
  "description": "Curso de formación profesional orientado a habilidades prácticas y desarrollo académico.",
  "category": "education",
  "type": "VOCATIONAL_TRAINING",
  "difficulty": "BASIC",
  "minEducationLevel": "technical",
  "minAcademicLevel": 0,
  "minAcademicXp": 0,
  "maxAcademicXp": 100,
  "allowedCareers": [
    "technology",
    "science",
    "other"
  ],
  "durationHours": 300,
  "cost": 0,
  "effort": 50,
  "academicXpReward": 180,
  "skillsUnlocked": [
    "basic_skills",
    "logic_thinking",
    "communication"
  ],
  "repeatable": false,
  "active": true,
  "xp": 80,
  "level": 1,
  "lastPracticed": "2026-02-07T23:25:08.819Z",
  "decayRate": 0.05,
  "locked": false

};
export const SKILL_LABELS: Record<any, string> = {
  basic_programming: 'Programación básica',
  git: 'Git',
  problem_solving: 'Resolución de problemas',
  java: 'Java',
  spring: 'Spring',
  sql: 'SQL',
  api_design: 'Diseño de APIs',
  javascript: 'JavaScript',
  angular: 'Angular',
  react: 'React',
  css: 'CSS',
  docker: 'Docker',
  kubernetes: 'Kubernetes',
  ci_cd: 'CI/CD',
  aws: 'AWS',
  selenium: 'Selenium',
  api_testing: 'Testing de APIs',

  patient_care: 'Atención al paciente',
  medical_records: 'Gestión de historiales médicos',
  basic_first_aid: 'Primeros auxilios básicos',
  medication_management: 'Gestión de medicación',
  first_aid: 'Primeros auxilios',
  physiotherapy: 'Fisioterapia',
  rehabilitation_plans: 'Planes de rehabilitación',
  sample_preparation: 'Preparación de muestras',
  lab_equipment: 'Manejo de equipo de laboratorio',
  data_entry: 'Entrada de datos',
  customer_service: 'Atención al cliente',
  scheduling: 'Gestión de citas',

  adobe_photoshop: 'Adobe Photoshop',
  illustrator: 'Adobe Illustrator',
  creativity: 'Creatividad',
  art_history: 'Historia del arte',
  curation: 'Curaduría',
  organization: 'Organización',
  painting: 'Pintura',
  sculpture: 'Escultura',
  digital_art: 'Arte digital',
  teaching: 'Enseñanza',
  animation: 'Animación',
  adobe_after_effects: 'Adobe After Effects',

  business_analysis: 'Análisis de negocio',
  excel: 'Excel',
  presentation: 'Presentación',
  project_management: 'Gestión de proyectos',
  communication: 'Comunicación',
  planning: 'Planificación',
  financial_analysis: 'Análisis financiero',
  reporting: 'Elaboración de informes',
  recruitment: 'Reclutamiento',
  conflict_resolution: 'Resolución de conflictos',
  strategic_planning: 'Planificación estratégica',
  market_analysis: 'Análisis de mercado',

  curriculum_design: 'Diseño curricular',
  pedagogy: 'Pedagogía',
  digital_tools: 'Herramientas digitales',
  edtech_tools: 'Herramientas EdTech',
  technical_support: 'Soporte técnico',
  training: 'Formación',
  programming: 'Programación',
  student_support: 'Apoyo al estudiante',
  assessment_design: 'Diseño de evaluaciones',

  social_media: 'Redes sociales',
  basic_design: 'Diseño básico',
  typing: 'Mecanografía',
  teamwork: 'Trabajo en equipo',
  punctuality: 'Puntualidad',
  basic_computer: 'Informática básica'
};
export enum Category {
  TECHNOLOGY = 'TECHNOLOGY',
  HEALTH = 'HEALTH',
  CONSTRUCTION = 'CONSTRUCTION',
  BUSINESS = 'BUSINESS',
  CREATIVE = 'CREATIVE',
  SOCIAL = 'SOCIAL',
  SCIENCE = 'SCIENCE',
  HOSPITALITY = 'HOSPITALITY',
  ARTS = 'ARTS',
  EDUCATION = 'EDUCATION',
  OTHER = 'OTHER'
}
export const CATEGORY_LABELS: Record<any, string> = {
  [Category.TECHNOLOGY]: 'Tecnología',
  [Category.HEALTH]: 'Salud',
  [Category.CONSTRUCTION]: 'Construcción',
  [Category.BUSINESS]: 'Negocios',
  [Category.CREATIVE]: 'Creativo',
  [Category.SOCIAL]: 'Social',
  [Category.SCIENCE]: 'Ciencia',
  [Category.HOSPITALITY]: 'Hostelería',
  [Category.ARTS]: 'Arte',
  [Category.EDUCATION]: 'Educación',
  [Category.OTHER]: 'Otros'
};

export const EDUCATION_LABELS = {
  none: 'Ninguno',
  basic: 'Básico',
  secondary: 'Secundaria',
  vocational: 'Vocacional',
  technical: 'Técnico',
  highschool: 'Bachillerato',
  university: 'Universidad',
};
