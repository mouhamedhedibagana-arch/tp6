const dbPromise = require('./db');

function toJson(doc) {
  return doc ? doc.toJSON() : null;
}

async function ensureUniqueEmail(usersCollection, email, excludedId = null) {
  const existing = await usersCollection.findOne({ selector: { email } }).exec();
  if (existing && existing.primary !== excludedId) {
    throw new Error('Adresse e-mail déjà utilisée');
  }
}

// ---- USER business logic (partagé REST + GraphQL) ----
async function getAllUsers() {
  const { users } = await dbPromise;
  const docs = await users.find().exec();
  return docs.map((d) => d.toJSON());
}

async function getUserById(id) {
  const { users } = await dbPromise;
  const doc = await users.findOne(id).exec();
  return toJson(doc);
}

async function createUser({ name, email, password }) {
  const { users, persistUsers, createId } = await dbPromise;
  await ensureUniqueEmail(users, email);
  const inserted = await users.insert({ id: createId(), name, email, password });
  await persistUsers();
  return inserted.toJSON();
}

async function updateUser({ id, name, email, password }) {
  const { users, persistUsers } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return null;
  await ensureUniqueEmail(users, email, id);
  const updated = await doc.incrementalPatch({ name, email, password });
  await persistUsers();
  return updated.toJSON();
}

async function deleteUser({ id }) {
  const { users, devices, persistUsers, persistDevices } = await dbPromise;
  const doc = await users.findOne(id).exec();
  if (!doc) return false;
  // Suppression en cascade des devices
  const userDevices = await devices.find({ selector: { userId: id } }).exec();
  await Promise.all(userDevices.map((d) => d.remove()));
  await doc.remove();
  await persistUsers();
  await persistDevices();
  return true;
}

// ---- DEVICE business logic ----
async function getAllDevices() {
  const { devices } = await dbPromise;
  const docs = await devices.find().exec();
  return docs.map((d) => d.toJSON());
}

async function getDeviceById(id) {
  const { devices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  return toJson(doc);
}

async function getDevicesByUser(userId) {
  const { devices } = await dbPromise;
  const docs = await devices.find({ selector: { userId } }).exec();
  return docs.map((d) => d.toJSON());
}

async function createDevice({ userId, name, type, serialNumber, status }) {
  const { users, devices, persistDevices, createId } = await dbPromise;
  // Garantir que l'utilisateur existe
  const userDoc = await users.findOne(userId).exec();
  if (!userDoc) throw new Error(`Utilisateur ${userId} introuvable`);
  const inserted = await devices.insert({ id: createId(), userId, name, type, serialNumber, status });
  await persistDevices();
  return inserted.toJSON();
}

async function updateDevice({ id, name, type, serialNumber, status }) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return null;
  const patch = {};
  if (name !== undefined) patch.name = name;
  if (type !== undefined) patch.type = type;
  if (serialNumber !== undefined) patch.serialNumber = serialNumber;
  if (status !== undefined) patch.status = status;
  const updated = await doc.incrementalPatch(patch);
  await persistDevices();
  return updated.toJSON();
}

async function deleteDevice({ id }) {
  const { devices, persistDevices } = await dbPromise;
  const doc = await devices.findOne(id).exec();
  if (!doc) return false;
  await doc.remove();
  await persistDevices();
  return true;
}

// GraphQL resolvers
module.exports = {
  // queries
  user: ({ id }) => getUserById(id),
  users: getAllUsers,
  device: ({ id }) => getDeviceById(id),
  devices: getAllDevices,
  devicesByUser: ({ userId }) => getDevicesByUser(userId),
  // mutations
  addUser: createUser,
  updateUser,
  deleteUser,
  addDevice: createDevice,
  updateDevice,
  deleteDevice,
  // exported for REST routes
  _business: { getAllUsers, getUserById, createUser, updateUser, deleteUser, getAllDevices, getDeviceById, getDevicesByUser, createDevice, updateDevice, deleteDevice },
};
