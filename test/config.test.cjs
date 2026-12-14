const { test } = require('node:test');
const assert = require('node:assert/strict');
const { ConfigService } = require('@nestjs/config');
const { validateEnvironment } = require('../dist/config/env.validation');
const { typeOrmConfig } = require('../dist/config/typeorm.config');
const { AppController } = require('../dist/app.controller');
const { AppService } = require('../dist/app.service');

const valid = { DB_HOST: 'localhost', DB_USER: 'test', DB_PASS: 'test-only', DB_NAME: 'test', JWT_SECRET: 'test-secret-at-least-32-characters-long', CORS_ORIGINS: 'http://localhost:5173' };

test('convierte puertos y no interpreta false como verdadero', () => {
  const env = validateEnvironment({ ...valid, DB_PORT: '5433', DB_SYNC: 'false', DB_SSL: 'false' });
  assert.equal(env.PORT, 3000);
  assert.equal(env.DB_PORT, 5433);
  assert.equal(env.DB_SYNC, false);
  assert.equal(env.DB_SSL, false);
});

test('exige migraciones también en desarrollo', () => {
  assert.equal(validateEnvironment(valid).DB_SYNC, false);
  assert.throws(() => validateEnvironment({ ...valid, DB_SYNC: 'true' }), /DB_SYNC/);
});

for (const key of ['DB_HOST', 'DB_USER', 'DB_PASS', 'DB_NAME']) {
  test(`rechaza ${key} vacía`, () => {
    assert.throws(() => validateEnvironment({ ...valid, [key]: '' }), new RegExp(key));
  });
}

for (const port of ['0', '65536', 'abc', '3.5', '']) {
  test(`rechaza el puerto ${JSON.stringify(port)}`, () => {
    assert.throws(() => validateEnvironment({ ...valid, PORT: port }), /PORT/);
  });
}

test('impide sincronizar en producción', () => {
  assert.throws(() => validateEnvironment({ ...valid, NODE_ENV: 'production', DB_SYNC: 'true' }), /DB_SYNC/);
});

test('habilita TLS para bases administradas cuando DB_SSL=true', () => {
  const env = validateEnvironment({ ...valid, DB_SSL: 'true' });
  const options = typeOrmConfig(new ConfigService(env));
  assert.equal(options.ssl, true);
});

test('rechaza valores no booleanos en DB_SSL', () => {
  assert.throws(() => validateEnvironment({ ...valid, DB_SSL: 'required' }), /DB_SSL/);
});

test('normaliza y deduplica los orígenes CORS permitidos', () => {
  const env = validateEnvironment({
    ...valid,
    CORS_ORIGINS: ' https://app.example.com/,http://localhost:5173,https://app.example.com',
  });
  assert.deepEqual(env.CORS_ORIGINS, ['https://app.example.com', 'http://localhost:5173']);
});

for (const value of ['', 'http://localhost:5173,', 'https://example.com/path', '*', 'ftp://example.com']) {
  test(`rechaza CORS_ORIGINS inválido: ${JSON.stringify(value)}`, () => {
    assert.throws(() => validateEnvironment({ ...valid, CORS_ORIGINS: value }), /CORS_ORIGINS|Origen inválido/);
  });
}

test('TypeORM utiliza las variables validadas y registra entidades de los módulos', () => {
  const env = validateEnvironment({ ...valid, DB_PORT: '5433', DB_SYNC: 'false' });
  const options = typeOrmConfig(new ConfigService(env));
  assert.equal(options.type, 'postgres');
  assert.equal(options.port, 5433);
  assert.equal(options.database, valid.DB_NAME);
  assert.equal(options.ssl, false);
  assert.equal(options.synchronize, false);
  assert.equal(options.autoLoadEntities, true);
});

test('conserva la respuesta inicial del apartado A', () => {
  assert.equal(new AppController(new AppService()).getHello(), 'Hello World!');
});

for (const value of [undefined, '', 'corto', ' '.repeat(40)]) {
  test(`rechaza JWT_SECRET inválido: ${JSON.stringify(value)}`, () => {
    assert.throws(() => validateEnvironment({ ...valid, JWT_SECRET: value }), /JWT_SECRET/);
  });
}
