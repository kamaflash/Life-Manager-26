import { Character } from '../entities/character.entity';

export const SAMPLE_CHAR_ALEX: Character = {
  name: 'Alex',
  age: 25,
  uid: 1,
  birthDate: new Date('1999-04-15').toISOString(),
  city: 'New York',
  residentialCity: 'Brooklyn',
  gender: 'non-binary',
  stats: {
    intelligence: 60,
    charisma: 55,
    creativity: 40,
    resilience: 50,
    health: 80,
    energy: 70,
    happiness: 60,
    stress: 20,
    finances: 1500,
  },
  skills: {
    programming: {
      keyValue: 'programming',
      xp: 250,
      level: 3,
      lastPracticed: new Date().toISOString(),
    },
    learning: {
      keyValue: 'learning',
      xp: 120,
      level: 2,
      lastPracticed: new Date().toISOString(),
    },
    communication: { keyValue: 'communication', xp: 80, level: 1 },
  },
  education: [],
  jobs: [],
  social: [],
  interests: ['games', 'music', 'coding'],
  friends: [],
  relationships: [],
  inventory: [],
  createdAt: new Date().toISOString(),
};

export const SAMPLE_CHAR_BETH: Character = {
  name: 'Beth',
  age: 32,
  uid: 2,

  gender: 'female',
  stats: {
    intelligence: 70,
    charisma: 65,
    creativity: 55,
    resilience: 60,
    health: 75,
    energy: 65,
    happiness: 68,
    stress: 30,
    finances: 3200,
  },
  skills: {
    marketing: {
      keyValue: 'marketing',
      xp: 400,
      level: 5,
      lastPracticed: new Date().toISOString(),
    },
    communication: { keyValue: 'communication', xp: 200, level: 3 },
    leadership: { keyValue: 'leadership', xp: 150, level: 2 },
  },
  education: [],
  jobs: [],
  social: [],
  interests: ['reading', 'running', 'startups'],
  friends: [],
  relationships: [],
  inventory: [],
  createdAt: new Date().toISOString(),
};

export const SAMPLE_CHARACTERS = [SAMPLE_CHAR_ALEX, SAMPLE_CHAR_BETH];
