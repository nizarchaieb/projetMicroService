# Étape 4 — Microservice notification-service

## Objectif

Deuxième microservice métier : stocker et afficher les notifications générées par `book-service`, via **REST synchrone** (Feign) et **RabbitMQ asynchrone**.

---

## Stack technique

| Élément | Détail |
|---------|--------|
| Technologie | Node.js 20 + Express |
| Base de données | MongoDB |
| Port | 3000 |
| Découverte | Eureka (`NOTIFICATION-SERVICE`) |
| Messaging | RabbitMQ — queue `book.events` |

---

## Architecture

```
book-service
    │
    ├── Feign POST/GET ──► notification-service (SYNC, réponse immédiate)
    │
    └── RabbitMQ publish ──► queue book.events ──► consumer (ASYNC)
                                    │
                                    ▼
                              MongoDB (notifications)
```

---

## Endpoints REST

| Méthode | Route | Rôle | Appelé par |
|---------|-------|------|------------|
| `POST` | `/api/notifications/sync` | Créer une notification synchrone | Feign (`NotificationClient`) |
| `GET` | `/api/notifications/user/{userId}/stats` | Compter les notifications d'un utilisateur | Feign (avant emprunt) |
| `GET` | `/api/notifications` | Lister les 50 dernières notifications | Frontend via Gateway |
| `GET` | `/api/notifications/health` | Health check | Docker / monitoring |

### Exemple — notification synchrone

```bash
curl -X POST http://localhost:3000/api/notifications/sync \
  -H "Content-Type: application/json" \
  -d '{"type":"BORROW_SYNC","message":"Emprunt confirmé","userId":"user","bookId":1}'
```

Réponse (201) :
```json
{
  "_id": "...",
  "type": "BORROW_SYNC",
  "message": "Emprunt confirmé",
  "userId": "user",
  "bookId": 1,
  "source": "SYNC",
  "createdAt": "2026-06-18T..."
}
```

---

## Consommation RabbitMQ (ASYNC)

- **Queue** : `book.events` (durable)
- **Format** : JSON publié par `book-service`
- **Champs** : `eventType`, `message`, `userId`, `bookId`
- **Source enregistrée** : `ASYNC`

Fichier : `notification-service/src/messaging/consumer.js`

---

## Modèle MongoDB

```javascript
{
  type: String,       // ex. BOOK_BORROWED, BORROW_SYNC
  message: String,
  userId: String,
  bookId: Number,
  source: 'SYNC' | 'ASYNC',
  createdAt: Date
}
```

Fichier : `notification-service/src/models/Notification.js`

---

## Fichiers du microservice

```
notification-service/
├── Dockerfile
├── package.json
└── src/
    ├── index.js              # Express + routes REST
    ├── eureka.js             # Enregistrement Eureka
    ├── models/
    │   └── Notification.js   # Schéma Mongoose
    └── messaging/
        └── consumer.js       # Consumer RabbitMQ
```

---

## Démarrage

### Avec Docker (recommandé)

Le service est défini dans `docker-compose.yml` :

```yaml
notification-service:
  build: ./notification-service
  ports:
    - "3000:3000"
  environment:
    MONGODB_URI: mongodb://mongodb:27017/notifications
    RABBITMQ_URL: amqp://guest:guest@rabbitmq:5672
    EUREKA_URL: http://eureka-server:8761/eureka/
```

```bash
docker compose up --build notification-service
```

### En local (sans Docker)

Prérequis : MongoDB (27017) et RabbitMQ (5672) en cours d'exécution.

```bash
cd notification-service
npm install
npm start
```

---

## Comment tester

1. **Health check** : http://localhost:3000/api/notifications/health → `{"status":"UP"}`
2. **Eureka** : http://localhost:8761 → `NOTIFICATION-SERVICE` enregistré
3. **Emprunter un livre** (frontend) → 2 notifications :
   - `BORROW_SYNC` — badge vert « Sync (Feign) »
   - `BOOK_BORROWED` — badge orange « Async (RabbitMQ) »
4. **RabbitMQ** : http://localhost:15672 (guest/guest) → queue `book.events`

---

## À dire au professeur

> « Le notification-service est un microservice **Node.js** avec **MongoDB**. Il reçoit les appels **synchrones** de book-service via Feign (POST/GET REST), et consomme les **événements asynchrones** publiés sur RabbitMQ. Chaque notification est taguée SYNC ou ASYNC pour distinguer les deux modes de communication. »

---

## Lien avec l'étape suivante

- **Étape 5** : l'API Gateway expose `/api/notifications/**` vers ce service, avec validation JWT Keycloak.
