const express = require('express');
const app = express();

app.use(express.json());

let contacts = [];
let nextId = 1;

function resetContacts() {
  contacts = [
    { id: 1, name: 'Carlos Acosta', email: 'carlos@gmail.com', phone: '123456' },
    { id: 2, name: 'Nicolas Castro', email: 'nicolas@gmail.com' }
  ];
  nextId = 3;
}

resetContacts();

app.get('/api/contacts', (req, res) => {
  res.status(200).json(contacts);
});

app.get('/api/contacts/:id', (req, res) => {
  const id = Number(req.params.id);
  const contact = contacts.find(c => c.id === id);

  if (!contact) {
    return res.status(404).json({ error: 'Contacto no encontrado' });
  }

  res.status(200).json(contact);
});

app.post('/api/contacts', (req, res) => {
  const { name, email, phone } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Name y email son requeridos' });
  }

  if (!email.includes('@')) {
    return res.status(400).json({ error: 'El email debe contener @' });
  }

  const newContact = {
    id: nextId++,
    name,
    email,
    phone: phone || undefined
  };

  contacts.push(newContact);
  res.status(201).json(newContact);
});

app.put('/api/contacts/:id', (req, res) => {
  const id = Number(req.params.id);
  const contact = contacts.find(c => c.id === id);

  if (!contact) {
    return res.status(404).json({ error: 'Contacto no encontrado' });
  }

  Object.assign(contact, req.body);
  res.status(200).json(contact);
});

app.delete('/api/contacts/:id', (req, res) => {
  const id = Number(req.params.id);
  const index = contacts.findIndex(c => c.id === id);

  if (index === -1) {
    return res.status(404).json({ error: 'Contacto no encontrado' });
  }

  contacts.splice(index, 1);
  res.status(200).json({ message: 'Contacto eliminado.' });
});

module.exports = { app, resetContacts };