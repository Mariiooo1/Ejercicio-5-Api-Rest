const request = require('supertest');
const { app, resetContacts } = require('../src/app');

describe('Pruebas de la API de contactos', () => {
  
  beforeEach(() => {
    resetContacts(); 
  });

  it('GET /api/contacts devuelve status 200 y un array', async () => {
    const response = await request(app).get('/api/contacts');
    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });

  it('GET /api/contacts/:id devuelve el contacto correcto', async () => {
    const response = await request(app).get('/api/contacts/1');
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Carlos Acosta'); 
  });

  it('GET /api/contacts/:id devuelve 404 para un ID inexistente', async () => {
    const response = await request(app).get('/api/contacts/999');
    expect(response.status).toBe(404); 
  });

  it('POST /api/contacts crea el contacto y devuelve el 201', async () => {
    const newContact = { name: 'Nicolas', email: 'nicolas@gmail.com', phone: '3153016026' };
    const response = await request(app).post('/api/contacts').send(newContact);
    
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty('id');
    expect(response.body.name).toBe('Nicolas');
  });

  it('POST /api/contacts devuelve 400 si falta el name', async () => {
    const badContact = { email: 'sinname@test.com' };
    const response = await request(app).post('/api/contacts').send(badContact);
    expect(response.status).toBe(400);
  });

  it('POST /api/contacts devuelve 400 si el email no tiene @', async () => {
    const badContact = { name: 'Pedro', email: 'emailfalso.com' };
    const response = await request(app).post('/api/contacts').send(badContact);
    expect(response.status).toBe(400);
  });

  it('PUT /api/contacts/:id actualiza correctamente los campos enviados', async () => {
    const changes = { name: 'Carlos Actualizado' };
    const response = await request(app).put('/api/contacts/1').send(changes);
    
    expect(response.status).toBe(200);
    expect(response.body.name).toBe('Carlos Actualizado');
  });

  it('DELETE /api/contacts/:id elimina el contacto y devuelve confirmación', async () => {
    const response = await request(app).delete('/api/contacts/1');
    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Contacto eliminado.');

    const getResponse = await request(app).get('/api/contacts');
    expect(getResponse.body.length).toBe(1); 
  });

  it('DELETE /api/contacts/:id devuelve 404 para ID inexistente', async () => {
    const response = await request(app).delete('/api/contacts/999');
    expect(response.status).toBe(404);
  });
});