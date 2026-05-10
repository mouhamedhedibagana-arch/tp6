const fs = require('fs');
const path = require('path');
const express = require('express');
const { buildSchema } = require('graphql');
const { createHandler } = require('graphql-http/lib/use/express');
const resolver = require('./userResolver');
const { _business: biz } = resolver;

const app = express();
const port = 5000;

const schema = buildSchema(fs.readFileSync(path.join(__dirname, 'schema.gql'), 'utf8'));

app.get('/', (req, res) => {
  res.json({
    message: 'TP6 REST/GraphQL avec RxDB',
    rest: {
      users: 'GET /users | POST /users | GET /users/:id | PUT /users/:id | DELETE /users/:id',
      devices: 'GET /devices | POST /devices | GET /devices/:id | PUT /devices/:id | DELETE /devices/:id | GET /users/:userId/devices',
    },
    graphql: 'POST /graphql',
  });
});

// GraphQL endpoint
app.all('/graphql', createHandler({ schema, rootValue: resolver }));

app.use(express.json());

// ===== USER ROUTES =====
app.get('/users', async (req, res) => {
  res.json(await biz.getAllUsers());
});

app.get('/users/:id', async (req, res) => {
  const user = await biz.getUserById(req.params.id);
  if (!user) return res.status(404).json({ error: 'Utilisateur non trouvé' });
  res.json(user);
});

app.post('/users', async (req, res) => {
  try {
    res.status(201).json(await biz.createUser(req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/users/:id', async (req, res) => {
  try {
    const updated = await biz.updateUser({ id: req.params.id, ...req.body });
    if (!updated) return res.status(404).json({ error: 'Utilisateur non trouvé' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/users/:id', async (req, res) => {
  const deleted = await biz.deleteUser({ id: req.params.id });
  if (!deleted) return res.status(404).json({ error: 'Utilisateur non trouvé' });
  res.json({ message: 'success' });
});

// ===== DEVICE ROUTES =====
app.get('/devices', async (req, res) => {
  res.json(await biz.getAllDevices());
});

app.get('/users/:userId/devices', async (req, res) => {
  res.json(await biz.getDevicesByUser(req.params.userId));
});

app.get('/devices/:id', async (req, res) => {
  const device = await biz.getDeviceById(req.params.id);
  if (!device) return res.status(404).json({ error: 'Device non trouvé' });
  res.json(device);
});

app.post('/devices', async (req, res) => {
  try {
    res.status(201).json(await biz.createDevice(req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put('/devices/:id', async (req, res) => {
  try {
    const updated = await biz.updateDevice({ id: req.params.id, ...req.body });
    if (!updated) return res.status(404).json({ error: 'Device non trouvé' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete('/devices/:id', async (req, res) => {
  const deleted = await biz.deleteDevice({ id: req.params.id });
  if (!deleted) return res.status(404).json({ error: 'Device non trouvé' });
  res.json({ message: 'success' });
});

app.listen(port, () => {
  console.log(`Serveur démarré sur http://localhost:${port}`);
  console.log(`GraphQL disponible sur http://localhost:${port}/graphql`);
});
