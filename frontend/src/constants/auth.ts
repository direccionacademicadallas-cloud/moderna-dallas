export const ACCESS_LEVELS = {
  TEACHER: 1,
  SUPERVISOR: 2,
  DIRECTOR: 3,
} as const;

export const ACCESS_LEVEL_LABELS = {
  [ACCESS_LEVELS.TEACHER]: 'Profesor',
  [ACCESS_LEVELS.SUPERVISOR]: 'Supervisor',
  [ACCESS_LEVELS.DIRECTOR]: 'Director',
} as const;

export const ACCESS_LEVEL_DESCRIPTIONS = {
  [ACCESS_LEVELS.TEACHER]: 'Profesor Evaluador',
  [ACCESS_LEVELS.SUPERVISOR]: 'Supervisor de Área',
  [ACCESS_LEVELS.DIRECTOR]: 'Director',
} as const;

export const STORAGE_KEYS = {
  AUTH_TOKEN: 'auth_token',
} as const;
