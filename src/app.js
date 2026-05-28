const express = require('express');
const app = express();

app.use(express.json());

let contacts = [];
let nextId = 1;

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateContact({ name, email }) {
  if (!name || name.trim() === '') {
    return { valid: false, error: 'El campo name es requerido.' };
  }
  if (!email || !EMAIL_REGEX.test(email)) {
    return { valid: false, error: 'El formato del email es inválido.' };
  }
  return { valid: true };
}

function resetContacts() {
  contacts = [
    { id: 1, name: 'Ana', email: 'ana@example.com', phone: '123456', favorite: false, createdAt: new Date().toISOString() },
    { id: 2, name: 'Luis', email: 'luis@example.com', phone: '654321', favorite: true, createdAt: new Date().toISOString() },
    { id: 3, name: 'Carlos Mario Acosta Rodriguez', email: 'carlos@example.com', phone: '3153016026', favorite: false, createdAt: new Date().toISOString() }
  ];
  nextId = 4;
}

resetContacts();

app.get('/api/contacts', (req, res) => {
  const { search, favorite } = req.query;
  let result = [...contacts];

  if (search && search.trim() !== '') {
    const q = search.trim().toLowerCase();
    result = result.filter(
      c => c.name.toLowerCase().includes(q) ||
           c.email.toLowerCase().includes(q)
    );
  }

  if (favorite === 'true') {
    result = result.filter(c => c.favorite === true);
  }

  res.json(result);
});

app.get('/api/contacts/:id', (req, res) => {
  const id = Number(req.params.id);
  const contact = contacts.find(c => c.id === id);

  if (!contact) {
    return res.status(404).json({ status: 404, error: 'Contacto no encontrado.' });
  }

  res.status(200).json(contact);
});

app.post('/api/contacts', (req, res) => {
  const { name, email, phone } = req.body;

  const validation = validateContact({ name, email });
  if (!validation.valid) {
    return res.status(400).json({ status: 400, error: validation.error });
  }

  const duplicate = contacts.find(
    c => c.email.toLowerCase() === email.toLowerCase()
  );
  if (duplicate) {
    return res.status(409).json({ status: 409, error: 'Ya existe un contacto con ese email.' });
  }

  const newContact = {
    id: nextId++,
    name: name.trim(),
    email: email.toLowerCase(),
    phone: phone?.trim() || null,
    favorite: false,
    createdAt: new Date().toISOString(),
  };
  contacts.push(newContact);
  res.status(201).json(newContact);
});

app.put('/api/contacts/:id', (req, res) => {
  const id = Number(req.params.id);
  const contact = contacts.find(c => c.id === id);

  if (!contact) {
    return res.status(404).json({ status: 404, error: 'Contacto no encontrado.' });
  }

  const updatedName = req.body.name !== undefined ? req.body.name : contact.name;
  const updatedEmail = req.body.email !== undefined ? req.body.email : contact.email;

  const validation = validateContact({ name: updatedName, email: updatedEmail });
  if (!validation.valid) {
    return res.status(400).json({ status: 400, error: validation.error });
  }

  if (req.body.email) {
    const duplicate = contacts.find(
      c => c.email.toLowerCase() === req.body.email.toLowerCase() && c.id !== id
    );
    if (duplicate) {
      return res.status(409).json({ status: 409, error: 'Ya existe un contacto con ese email.' });
    }
  }

  if (req.body.name !== undefined) contact.name = req.body.name.trim();
  if (req.body.email !== undefined) contact.email = req.body.email.toLowerCase();
  if (req.body.phone !== undefined) contact.phone = req.body.phone?.trim() || null;

  res.status(200).json(contact);
});

app.patch('/api/contacts/:id/favorite', (req, res) => {
  const contact = contacts.find(c => c.id === Number(req.params.id));
  if (!contact) {
    return res.status(404).json({ status: 404, error: 'Contacto no encontrado.' });
  }
  contact.favorite = !contact.favorite;
  res.json(contact);
});

app.delete('/api/contacts/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = contacts.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ status: 404, error: 'Contacto no encontrado.' });
  }

  contacts.splice(index, 1);
  res.status(200).json({ status: 200, message: 'Contacto eliminado.' });
});

app.use((req, res) => {
  res.status(404).json({ status: 404, error: 'Ruta no encontrada.' });
});

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ status: 500, error: 'Error interno del servidor.' });
});

module.exports = { app, resetContacts };