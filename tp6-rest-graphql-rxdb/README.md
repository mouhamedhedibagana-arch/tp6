# TP6 - Création d'une API REST/GraphQL avec RxDB

**Matière :** Architecture Orientée Service | **Enseignant :** Salah Gontara | **Classe :** 4Info

## Objectifs
- API REST + GraphQL sur la même base RxDB
- Ressource `User` et `Device` (composition)
- Suppression en cascade User → Devices

## Installation

```bash
npm install
node server.js
# http://localhost:5000
```

## REST - Users

```
GET    /users
POST   /users          { name, email, password }
GET    /users/:id
PUT    /users/:id      { name, email, password }
DELETE /users/:id
```

## REST - Devices

```
GET    /devices
POST   /devices        { userId, name, type, serialNumber, status }
GET    /devices/:id
GET    /users/:userId/devices
PUT    /devices/:id
DELETE /devices/:id
```

## GraphQL

```graphql
# Créer un utilisateur
mutation { addUser(name: "Ali", email: "ali@test.com", password: "123") { id name } }

# Ajouter un device
mutation {
  addDevice(userId: "<id>", name: "ThinkPad", type: "laptop", serialNumber: "SN001", status: "active") { id name }
}

# Lister
{ users { id name email } }
{ devices { id name type status } }
```

## Structure

```
tp6-rest-graphql-rxdb/
├── server.js         # Express + routes REST + GraphQL handler
├── db.js             # RxDB (memory + snapshot JSON)
├── userResolver.js   # Logique métier partagée + resolvers GraphQL
├── schema.gql        # Schéma GraphQL (User + Device)
└── package.json
```
