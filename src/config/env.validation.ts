export function validateDatabaseEnvironment(env: Record<string, unknown>) {
  const result = { ...env };
  for (const key of ['DB_HOST', 'DB_USER', 'DB_PASS', 'DB_NAME']) {
    if (typeof env[key] !== 'string' || !env[key].trim()) {
      throw new Error(
        `Falta ${key}. Configura el archivo .env según .env.example.`,
      );
    }
  }
  const dbSsl = env.DB_SSL ?? 'false';
  if (dbSsl !== 'true' && dbSsl !== 'false') {
    throw new Error('DB_SSL debe ser true o false.');
  }
  result.DB_SSL = dbSsl === 'true';
  for (const [key, fallback] of [
    ['PORT', 3000],
    ['DB_PORT', 5432],
  ] as const) {
    const value = Number(env[key] ?? fallback);
    if (!Number.isInteger(value) || value < 1 || value > 65535) {
      throw new Error(`${key} debe ser un puerto entero entre 1 y 65535.`);
    }
    result[key] = value;
  }
  if (env.DB_SYNC !== undefined && env.DB_SYNC !== 'false') {
    throw new Error('DB_SYNC debe ser false. Usa las migraciones en todos los entornos.');
  }
  result.DB_SYNC = false;
  return result;
}

export function validateEnvironment(env: Record<string, unknown>) {
  const result = validateDatabaseEnvironment(env);
  if (typeof env.JWT_SECRET !== 'string' || env.JWT_SECRET.trim().length < 32) {
    throw new Error('JWT_SECRET debe contener al menos 32 caracteres.');
  }
  if (typeof env.CORS_ORIGINS !== 'string' || !env.CORS_ORIGINS.trim()) {
    throw new Error('CORS_ORIGINS debe contener una lista de orígenes permitidos.');
  }

  const origins = env.CORS_ORIGINS.split(',').map((origin) => origin.trim());
  if (origins.some((origin) => !origin)) {
    throw new Error('CORS_ORIGINS contiene un origen vacío.');
  }
  result.CORS_ORIGINS = [
    ...new Set(
      origins.map((origin) => {
        let parsed: URL;
        try {
          parsed = new URL(origin);
        } catch {
          throw new Error(`Origen inválido en CORS_ORIGINS: ${origin}`);
        }

        if (
          !['http:', 'https:'].includes(parsed.protocol) ||
          parsed.pathname !== '/' ||
          parsed.search ||
          parsed.hash ||
          parsed.username ||
          parsed.password
        ) {
          throw new Error(`Origen inválido en CORS_ORIGINS: ${origin}`);
        }
        return parsed.origin;
      }),
    ),
  ];
  return result;
}
