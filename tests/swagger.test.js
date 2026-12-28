process.env.NODE_ENV = 'test';

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../index');
const { sequelize } = require('../models');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await sequelize.close();
});

describe('LokaUMKM API Smoke Test', () => {
  it('GET /api-docs harus mengembalikan HTTP 200 dan halaman Swagger UI', async () => {
    const res = await fetch(`${baseUrl}/api-docs`);
    const html = await res.text();

    assert.equal(res.status, 200);
    assert.match(html, /SwaggerUIBundle/);
    assert.match(html, /LokaUMKM API/);
  });

  it('GET /chatbot harus mengembalikan HTTP 200 dan halaman UI Chatbot', async () => {
    const res = await fetch(`${baseUrl}/chatbot`);
    const html = await res.text();

    assert.equal(res.status, 200);
    assert.match(html, /Asisten LokaUMKM/);
  });

  it('GET /openapi.json harus mengembalikan OpenAPI 3.0.3 dengan 21 operasi dan schema valid', async () => {
    const res = await fetch(`${baseUrl}/openapi.json`);
    const spec = await res.json();

    assert.equal(res.status, 200);
    assert.equal(spec.openapi, '3.0.3');

    const httpMethods = ['get', 'post', 'put', 'patch', 'delete'];
    let operationCount = 0;

    for (const pathObj of Object.values(spec.paths)) {
      for (const method of Object.keys(pathObj)) {
        if (httpMethods.includes(method.toLowerCase())) {
          operationCount += 1;
        }
      }
    }

    assert.equal(operationCount, 21);

    const specText = JSON.stringify(spec);
    const refs = [...specText.matchAll(/"\$ref":"#\/components\/schemas\/([^"]+)"/g)];
    assert.ok(refs.length > 0);

    for (const [, schemaName] of refs) {
      assert.ok(spec.components.schemas[schemaName], `Schema ${schemaName} tidak ditemukan`);
    }
  });

  it('Rute terproteksi tanpa token harus mengembalikan HTTP 401', async () => {
    const resMe = await fetch(`${baseUrl}/api/auth/me`);
    const resOrders = await fetch(`${baseUrl}/api/orders`);

    assert.equal(resMe.status, 401);
    assert.equal(resOrders.status, 401);
  });

  it('POST /api/auth/login dengan body kosong harus mengembalikan HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.status, 'error');
  });

  it('POST /api/chatbot dengan pesan kosong harus mengembalikan HTTP 400', async () => {
    const res = await fetch(`${baseUrl}/api/chatbot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '' }),
    });
    const body = await res.json();

    assert.equal(res.status, 400);
    assert.equal(body.status, 'error');
  });
});