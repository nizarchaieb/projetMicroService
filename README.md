# Gestion de Bibliothèque — Applications Web Distribuées

Application microservices dockerisée pour l'évaluation du module **Applications Web Distribuées**.

**Auteur :** [Votre nom]  
**Classe :** [Votre classe]  
**Date :** Semaine du 22-06-2026

---

## Sommaire

1. [Architecture](#architecture)
2. [Composants](#composants)
3. [Sécurité Keycloak](#sécurité-keycloak)
4. [Communication inter-microservices](#communication-inter-microservices)
5. [Installation et démarrage](#installation-et-démarrage)
6. [Comptes de test](#comptes-de-test)
7. [Démonstration (jour J)](#démonstration-jour-j)
8. [Structure du projet](#structure-du-projet)

---

## Architecture

```
┌─────────────┐     ┌──────────────┐     ┌─────────────┐
│  Frontend   │────▶│ API Gateway  │────▶│  Keycloak   │
│  (React)    │     │ (Spring)     │     │  (OAuth2)   │
└─────────────┘     └──────┬───────┘     └─────────────┘
                           │
              ┌────────────┼────────────┐
              ▼            ▼            ▼
        ┌──────────┐ ┌──────────┐ ┌──────────────┐
        │  Eureka  │ │  Config  │ │  RabbitMQ    │
        │  Server  │ │  Server  │ │  (async)     │
        └──────────┘ └──────────┘ └──────────────┘
              │
    ┌─────────┴─────────┐
    ▼                   ▼
┌─────────────┐   ┌──────────────────┐
│ book-service│   │notification-svc  │
│ Spring Boot │   │ Node.js          │
│ + MySQL     │   │ + MongoDB        │
└─────────────┘   └──────────────────┘
```

### Flux d'une requête

1. L'utilisateur se connecte via **Keycloak** (frontend)
2. Le **JWT** est envoyé à chaque appel API
3. L'**API Gateway** valide le token et route vers le bon microservice (via **Eureka**)
4. Le microservice applique les **rôles** (`@PreAuthorize`)

---

## Composants

| Composant | Technologie | Port | Rôle |
|-----------|-------------|------|------|
| Eureka Server | Spring Cloud Netflix | 8761 | Découverte des services |
| Config Server | Spring Cloud Config | 8888 | Configuration centralisée |
| API Gateway | Spring Cloud Gateway | 8080 | Routage + sécurité JWT |
| book-service | Spring Boot 3 + MySQL | 8081 | CRUD livres, emprunts |
| notification-service | Node.js + MongoDB | 3000 | Notifications sync/async |
| Frontend | React + Vite + Nginx | 5173 | Interface utilisateur |
| Keycloak | Keycloak 24 | 8180 | Authentification OAuth2 |
| RabbitMQ | Message Broker | 5672 / 15672 | Communication asynchrone |
| MySQL | Base relationnelle | 3307 (hôte) | Données livres |
| MongoDB | Base NoSQL | 27017 | Données notifications |

---

## Sécurité Keycloak

### Relation Gateway ↔ Keycloak

- Realm : `library`
- Client frontend : `library-frontend`
- Le **Gateway** valide le JWT (issuer + signature JWK)
- Le **book-service** vérifie les rôles avec `@PreAuthorize`

### Rôles

| Rôle | Permissions |
|------|-------------|
| `USER` | Voir, emprunter, retourner des livres |
| `ADMIN` | Tout + ajouter et supprimer des livres |

---

## Communication inter-microservices

### Synchrone — Feign Client (5 scénarios)

| Scénario | Déclencheur | Appel |
|----------|-------------|-------|
| Vérification utilisateur | Avant emprunt | `GET /api/notifications/user/{id}/stats` |
| Emprunt | Emprunt livre | `POST /api/notifications/sync` → `BORROW_SYNC` |
| Création | Admin ajoute livre | `POST` → `BOOK_CREATED_SYNC` |
| Retour | Retour livre | `POST` → `RETURN_SYNC` |
| Suppression | Admin supprime | `POST` → `BOOK_DELETED_SYNC` |

### Asynchrone — RabbitMQ (4 scénarios)

| Événement | Queue |
|-----------|-------|
| `BOOK_CREATED` | `book.events` |
| `BOOK_BORROWED` | `book.events` |
| `BOOK_RETURNED` | `book.events` |
| `BOOK_DELETED` | `book.events` |

> Détails : voir [docs/ETAPE-2-COMMUNICATION.md](docs/ETAPE-2-COMMUNICATION.md)

---

## Installation et démarrage

### Prérequis

- Docker Desktop (démarré)
- 8 Go RAM minimum
- Ports libres : 5173, 8080, 8761, 8180, 3307, 27017

### Lancer l'application

```bash
git clone <votre-repo>
cd projetApplicationWebDest
docker compose up --build -d
```

Premier démarrage : **5 à 10 minutes**.

### Arrêter

```bash
docker compose down
```

### Vérifier l'état

```bash
docker compose ps
```

Tous les services doivent être `Up`.

---

## Comptes de test

| Service | Login | Mot de passe | Rôle |
|---------|-------|--------------|------|
| Application | `user` | `password` | USER |
| Application | `admin` | `admin` | ADMIN |
| Keycloak Admin | `admin` | `admin` | — |
| RabbitMQ | `guest` | `guest` | — |
| MySQL | `library` | `library` | — |

### URLs

| URL | Description |
|-----|-------------|
| http://localhost:5173 | Frontend |
| http://localhost:8761 | Eureka Dashboard |
| http://localhost:8080 | API Gateway |
| http://localhost:8180 | Keycloak |
| http://localhost:15672 | RabbitMQ Management |

---

## Démonstration (jour J)

1. `docker compose up -d` — démarrer tous les services
2. **Eureka** (8761) — montrer les services enregistrés
3. **Frontend** (5173) — connexion Keycloak
4. **Emprunter** un livre — 2 notifications (SYNC + ASYNC)
5. **Retourner** — 2 notifications supplémentaires
6. **Admin** — ajouter/supprimer un livre
7. **RabbitMQ** (15672) — queue `book.events`
8. **Keycloak** (8180) — realm, rôles, utilisateurs

---

## Structure du projet

```
projetApplicationWebDest/
├── docker-compose.yml          # Orchestration Docker
├── README.md                   # Ce fichier
├── docs/
│   ├── ETAPE-1-SECURITE.md
│   ├── ETAPE-2-COMMUNICATION.md
│   └── ETAPE-4-NOTIFICATION-SERVICE.md
├── eureka-server/              # Découverte de services
├── config-server/              # Configuration centralisée
├── api-gateway/                # Gateway + JWT
├── book-service/               # MS Spring Boot + MySQL
├── notification-service/       # MS Node.js + MongoDB
├── frontend/                   # React
└── keycloak/                   # Realm Keycloak
```

---

## Documentation complémentaire

- [Étape 1 — Sécurité](docs/ETAPE-1-SECURITE.md)
- [Étape 2 — Communication](docs/ETAPE-2-COMMUNICATION.md)
- [Étape 4 — Notification-service](docs/ETAPE-4-NOTIFICATION-SERVICE.md)
- [Guide développement](GUIDE.md)
