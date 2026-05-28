const request = require('supertest');
const { app, resetContacts } = require('../src/app');

describe('Pruebas de la API de contactos', () => {

  beforeEach(() => {
    resetContacts();
  });

  describe('Bloque A — Validación de email con regex (POST)', () => {
    it('Devuelve 400 cuando el email es "@"', async () => {
      const response = await request(app).post('/api/contacts').send({ name: 'Test', email: '@' });
      expect(response.status).toBe(400);
      expect(response.body.error).toMatch(/email/i);
    });

    it('Devuelve 400 cuando el email es "usuario@"', async () => {
      const response = await request(app).post('/api/contacts').send({ name: 'Test', email: 'usuario@' });
      expect(response.status).toBe(400);
      expect(response.body.error).toMatch(/email/i);
    });

    it('Devuelve 400 cuando el email es "@dominio.com"', async () => {
      const response = await request(app).post('/api/contacts').send({ name: 'Test', email: '@dominio.com' });
      expect(response.status).toBe(400);
      expect(response.body.error).toMatch(/email/i);
    });

    it('Devuelve 400 cuando el email es "sin-arroba"', async () => {
      const response = await request(app).post('/api/contacts').send({ name: 'Test', email: 'sin-arroba' });
      expect(response.status).toBe(400);
      expect(response.body.error).toMatch(/email/i);
    });

    it('Devuelve 201 cuando el email tiene formato válido', async () => {
      const response = await request(app).post('/api/contacts').send({ name: 'Test', email: 'usuario@dominio.com' });
      expect(response.status).toBe(201);
      expect(response.body.email).toBe('usuario@dominio.com');
    });
  });

  describe('Bloque B — Detección de email duplicado', () => {
    it('Crear un contacto con un email ya existente devuelve 409', async () => {
      const response = await request(app).post('/api/contacts').send({ name: 'Test', email: 'ana@example.com' });
      expect(response.status).toBe(409);
      expect(response.body).toHaveProperty('error');
    });

    it('Crear con email en mayúsculas devuelve 409 si ya existe (case-insensitive)', async () => {
      const response = await request(app).post('/api/contacts').send({ name: 'Test', email: 'ANA@EXAMPLE.COM' });
      expect(response.status).toBe(409);
      expect(response.body).toHaveProperty('error');
    });

    it('Verificar que no se creó el contacto duplicado', async () => {
      await request(app).post('/api/contacts').send({ name: 'Test', email: 'ana@example.com' });
      const listRes = await request(app).get('/api/contacts');
      expect(listRes.body).toHaveLength(3); 
    });
  });

  describe('Bloque C — Búsqueda y filtros (GET)', () => {
    it('?search=ana devuelve solo contactos cuyo nombre o email contiene "ana"', async () => {
      const response = await request(app).get('/api/contacts?search=ana');
      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Ana');
    });

    it('?search=ANA devuelve resultados (case-insensitive)', async () => {
      const response = await request(app).get('/api/contacts?search=ANA');
      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Ana');
    });

    it('?search=example filtra por email', async () => {
      const response = await request(app).get('/api/contacts?search=example');
      expect(response.body.length).toBeGreaterThan(0);
    });

    it('?search=xyznoexiste devuelve un array vacío', async () => {
      const response = await request(app).get('/api/contacts?search=xyznoexiste');
      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it('?favorite=true devuelve solo contactos con favorite: true', async () => {
      const response = await request(app).get('/api/contacts?favorite=true');
      expect(response.body.every(c => c.favorite === true)).toBe(true);
      expect(response.body).toHaveLength(1);
      expect(response.body[0].name).toBe('Luis');
    });

    it('?favorite=true devuelve un array vacío si ninguno es favorito', async () => {
      await request(app).patch('/api/contacts/2/favorite'); // Cambia a Luis a false
      const response = await request(app).get('/api/contacts?favorite=true');
      expect(response.body).toEqual([]);
    });

    it('Sin query params devuelve todos los contactos', async () => {
      const response = await request(app).get('/api/contacts');
      expect(response.body).toHaveLength(3);
    });
  });

  describe('Bloque D — Toggle de favorito (PATCH)', () => {
    it('PATCH /api/contacts/1/favorite en Ana devuelve favorite: true', async () => {
      const response = await request(app).patch('/api/contacts/1/favorite');
      expect(response.status).toBe(200);
      expect(response.body.favorite).toBe(true);
    });

    it('Llamarlo dos veces sobre el mismo contacto regresa a favorite: false', async () => {
      await request(app).patch('/api/contacts/1/favorite');
      const response = await request(app).patch('/api/contacts/1/favorite');
      expect(response.status).toBe(200);
      expect(response.body.favorite).toBe(false);
    });

    it('Llamarlo en Luis (inicia en true) devuelve favorite: false', async () => {
      const response = await request(app).patch('/api/contacts/2/favorite');
      expect(response.status).toBe(200);
      expect(response.body.favorite).toBe(false);
    });

    it('Devuelve 404 para un ID inexistente', async () => {
      const response = await request(app).patch('/api/contacts/999/favorite');
      expect(response.status).toBe(404);
    });

    it('Después del toggle, el cambio está persistido', async () => {
      await request(app).patch('/api/contacts/1/favorite');
      const response = await request(app).get('/api/contacts/1');
      expect(response.body.favorite).toBe(true);
    });
  });

  describe('Bloque E — PUT mejorado', () => {
    it('Actualizar solo el name devuelve 200', async () => {
      const response = await request(app).put('/api/contacts/1').send({ name: 'Ana Modificada' });
      expect(response.status).toBe(200);
      expect(response.body.name).toBe('Ana Modificada');
    });

    it('Intentar actualizar con un email de formato inválido devuelve 400', async () => {
      const response = await request(app).put('/api/contacts/1').send({ email: 'correo-falso' });
      expect(response.status).toBe(400);
    });

    it('Intentar actualizar con el email de otro contacto devuelve 409', async () => {
      const response = await request(app).put('/api/contacts/1').send({ email: 'luis@example.com' });
      expect(response.status).toBe(409);
    });

    it('Actualizar el email con el mismo email del contacto devuelve 200', async () => {
      const response = await request(app).put('/api/contacts/1').send({ email: 'ana@example.com' });
      expect(response.status).toBe(200);
    });

    it('Actualizar un ID inexistente devuelve 404', async () => {
      const response = await request(app).put('/api/contacts/999').send({ name: 'Fantasma' });
      expect(response.status).toBe(404);
    });
  });

  describe('Bloque F — Middleware de error', () => {
    it('Ruta inexistente devuelve 404 en formato JSON', async () => {
      const response = await request(app)
        .get('/api/ruta-que-no-existe')
        .expect('Content-Type', /json/);
      
      expect(response.status).toBe(404);
      expect(response.body).toHaveProperty('error');
    });

    it('Errores de negocio incluyen un campo status numérico', async () => {
      const res404 = await request(app).get('/api/contacts/9999');
      expect(res404.body).toHaveProperty('status', 404);

      const res400 = await request(app).post('/api/contacts').send({ name: 'Test' });
      expect(res400.body).toHaveProperty('status', 400);

      const res409 = await request(app).post('/api/contacts').send({ name: 'Test', email: 'ana@example.com' });
      expect(res409.body).toHaveProperty('status', 409);
    });
  });
});