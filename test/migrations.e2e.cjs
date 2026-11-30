const { test } = require('node:test');
const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const { spawnSync } = require('node:child_process');
const { Client } = require('pg');
const { ConfigModule, ConfigService } = require('@nestjs/config');
const { DataSource } = require('typeorm');
const { Test } = require('@nestjs/testing');
const { databaseOptions } = require('../dist/config/typeorm.config');
const { validateDatabaseEnvironment } = require('../dist/config/env.validation');

// Usa .env.test como conexión administrativa y solo elimina la base temporal que crea.
test('E2E: migraciones, autenticación, roles y CRUD en PostgreSQL aislado', { timeout: 180000 }, async (t) => {
  assert.equal(process.env.NODE_ENV, 'test', 'Carga la configuración con npm run test:e2e');
  await ConfigModule.forRoot({ validate: validateDatabaseEnvironment });
  const config = validateDatabaseEnvironment(process.env);
  assert.ok(
    config.DB_NAME === 'postgres' || /_test(?:_admin)?$/i.test(config.DB_NAME),
    'DB_NAME en .env.test debe ser postgres o una base administrativa con sufijo _test',
  );
  const name = `auto_body_ops_test_${randomBytes(8).toString('hex')}`;
  const admin = new Client({ host: config.DB_HOST, port: config.DB_PORT, user: config.DB_USER, password: config.DB_PASS, database: config.DB_NAME });
  await admin.connect();
  let created = false;
  let source;
  let app;
  t.after(async () => {
    try {
      if (app) await app.close();
    } finally {
      try {
        if (source?.isInitialized) await source.destroy();
      } finally {
        try {
          if (created) await admin.query(`DROP DATABASE "${name}" WITH (FORCE)`);
        } finally {
          await admin.end();
        }
      }
    }
  });
  await admin.query(`CREATE DATABASE "${name}"`);
  created = true;
  Object.assign(process.env, { DB_NAME: name, DB_SYNC: 'false', JWT_SECRET: randomBytes(32).toString('hex'), JWT_EXPIRES_IN: '3600' });
  function cli(command, compiled = false, extra = []) {
    const result = spawnSync(process.execPath, [
      ...(compiled ? [] : ['-r', 'ts-node/register']),
      'node_modules/typeorm/cli.js', command, '-d', compiled ? 'dist/data-source.js' : 'src/data-source.ts', ...extra,
    ], { env: process.env, encoding: 'utf8', timeout: 30000 });
    assert.equal(result.status, 0, `${command}: ${result.error ?? ''}\n${result.stdout}\n${result.stderr}`);
    return result.stdout;
  }
  cli('migration:run');
  source = new DataSource(databaseOptions(new ConfigService(validateDatabaseEnvironment(process.env))));
  await source.initialize();
  assert.equal(await source.showMigrations(), false);
  const applied = await source.query('SELECT * FROM typeorm_migrations');
  assert.equal(applied.length, source.migrations.length);
  cli('migration:run');
  assert.equal((await source.query('SELECT * FROM typeorm_migrations')).length, applied.length);
  assert.equal((await source.driver.createSchemaBuilder().log()).upQueries.length, 0, 'migraciones y entidades deben coincidir');
  cli('migration:generate', false, ['.tmp/NoDebeGenerarse', '--check']);
  t.diagnostic('Aplicación inicial, repetición sin cambios y generación sin diferencias: correctas.');
  for (let i = 0; i < applied.length; i++) cli('migration:revert');
  assert.equal((await source.query('SELECT * FROM typeorm_migrations')).length, 0);
  const remaining = await source.query("SELECT tablename FROM pg_tables WHERE schemaname = 'public' AND tablename <> 'typeorm_migrations'");
  assert.deepEqual(remaining, []);
  cli('migration:run', true);
  assert.equal(await source.showMigrations(), false);
  assert.equal((await source.driver.createSchemaBuilder().log()).upQueries.length, 0);
  t.diagnostic('Reversión completa y reaplicación desde dist con synchronize=false: correctas.');

  const { AppModule } = require('../dist/app.module');
  async function start() {
    const testingModule = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = testingModule.createNestApplication({ logger: ['error'], abortOnError: false });
    await app.listen(0, '127.0.0.1');
    return app.getUrl();
  }
  let base = await start();
  const request = (method, path, body, token) => fetch(base + path, {
    method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  async function login(credentials) {
    const response = await request('POST', '/auth/login', credentials);
    assert.equal(response.status, 200);
    const body = await response.json();
    assert.ok(body.data.access_token);
    return body.data.access_token;
  }
  async function registerAndLogin(nombre, credentials) {
    const response = await request('POST', '/auth/register', { nombre, ...credentials });
    assert.equal(response.status, 201);
    const body = await response.json();
    assert.ok(body.data?.id);
    return login(credentials);
  }
  async function assertErrorShape(response, expectedStatus, expectedPath) {
    assert.equal(response.status, expectedStatus);
    const body = await response.json();
    assert.equal(body.statusCode, expectedStatus);
    assert.ok(body.message);
    assert.ok(body.error);
    assert.equal(body.path, expectedPath);
    assert.ok(Number.isFinite(Date.parse(body.timestamp)));
  }
  const credentials = { email: 'verificacion@example.com', password: 'ClavePrueba123!' };
  const token = await registerAndLogin('Verificación', credentials);
  const invalid = await request('POST', '/clientes', {}, token);
  await assertErrorShape(invalid, 400, '/clientes');
  const env = {
    ...process.env,
    ADMIN_EMAIL: 'admin@example.com',
    ADMIN_PASSWORD: randomBytes(24).toString('hex'),
  };
  for (let attempt = 0; attempt < 2; attempt++) {
    const seed = spawnSync(process.execPath, ['dist/scripts/seed-admin.js'], {
      env, encoding: 'utf8', timeout: 30000,
    });
    assert.equal(seed.status, 0, seed.stderr);
  }
  const adminToken = await login({ email: env.ADMIN_EMAIL, password: env.ADMIN_PASSWORD });
  const otherCredentials = { email: 'otra@example.com', password: 'ClavePrueba123!' };
  const otherToken = await registerAndLogin('Otra cuenta', otherCredentials);
  const id = '00000000-0000-4000-8000-000000000001';
  for (const path of ['/ordenes', '/clientes', '/vehiculos']) {
    assert.equal((await request('GET', path)).status, 401);
    assert.equal((await request('GET', path, undefined, token)).status, 403);
    const list = await request('GET', path, undefined, adminToken);
    assert.equal(list.status, 200);
    if (path === '/ordenes') {
      const body = await list.json();
      assert.ok(Array.isArray(body.data));
      assert.deepEqual(Object.keys(body.meta).sort(), ['limit', 'page', 'totalItems', 'totalPages']);
    }
    for (const badToken of [undefined, 'invalido']) {
      for (const [method, target] of [['POST', path], ['PATCH', `${path}/${id}`], ['DELETE', `${path}/${id}`]]) {
        assert.equal((await request(method, target, method === 'DELETE' ? undefined : {}, badToken)).status, 401, `${method} ${target}`);
      }
    }
  }
  const clienteResponse = await request('POST', '/clientes', { nombreCompleto: 'Ana Pérez', telefono: '+593991234567' }, token);
  assert.equal(clienteResponse.status, 201);
  const { data: cliente } = await clienteResponse.json();
  await assertErrorShape(await request('GET', '/clientes'), 401, '/clientes');
  await assertErrorShape(await request('GET', '/clientes', undefined, token), 403, '/clientes');
  const allowedList = await request('GET', '/clientes', undefined, adminToken);
  assert.equal(allowedList.status, 200);
  const vehiculoResponse = await request('POST', '/vehiculos', { placa: 'ABC1234', marca: 'Toyota', modelo: 'Corolla', anio: 2020, clienteId: cliente.id }, token);
  assert.equal(vehiculoResponse.status, 201);
  const { data: vehiculo } = await vehiculoResponse.json();
  const clienteVehiculos = await request('GET', `/clientes/${cliente.id}/vehiculos`);
  assert.equal(clienteVehiculos.status, 200);
  assert.equal((await clienteVehiculos.json()).data[0].id, vehiculo.id);
  const ordenResponse = await request('POST', '/ordenes', { placaVehiculo: 'ABC1234', marca: 'Toyota', modelo: 'Corolla', anio: 2020, nombreCliente: 'Ana Pérez', telefonoCliente: '+593991234567', tipoServicio: 'PINTURA', descripcionDanio: 'Rayón en puerta', costoEstimado: 250 }, token);
  assert.equal(ordenResponse.status, 201);
  const { data: orden } = await ordenResponse.json();
  const records = [['/ordenes', orden.id, { estado: 'LISTO' }], ['/vehiculos', vehiculo.id, { modelo: 'Yaris' }], ['/clientes', cliente.id, { nombreCompleto: 'Ana Actualizada' }]];
  for (const [path, id, patch] of records) {
    const target = `${path}/${id}`;
    assert.equal((await request('PATCH', target, patch, otherToken)).status, 403);
    assert.equal((await request('DELETE', target, undefined, otherToken)).status, 403);
    assert.equal((await request('PATCH', target, patch, token)).status, 200);
    assert.equal((await request('PATCH', target, patch, adminToken)).status, 200);
  }
  assert.equal((await request('DELETE', `/clientes/${cliente.id}`, undefined, token)).status, 409);
  await app.close();
  app = undefined;
  base = await start();
  for (const [path, id, patch] of records) {
    const response = await request('GET', `${path}/${id}`);
    assert.equal(response.status, 200);
    const { data: saved } = await response.json();
    for (const [key, value] of Object.entries(patch)) assert.equal(saved[key], value);
    assert.equal((await request('DELETE', `${path}/${id}`, undefined, path === '/ordenes' ? adminToken : token)).status, 204);
  }
  t.diagnostic('Login real, 401 sin credenciales, POST 201, PATCH 200, DELETE 204 y persistencia tras reiniciar: correctos en órdenes, clientes y vehículos.');
});
