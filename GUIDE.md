# Guide étape par étape - Projet Applications Web Distribuées

## Vue d'ensemble du projet

**Thème** : Gestion de Bibliothèque  
**Objectif** : Application microservices complète, dockerisée, avec sécurité Keycloak.

---

## Étape 1 — Comprendre l'architecture

```
Frontend (React)
    ↓ JWT Token
API Gateway (Spring Cloud Gateway + OAuth2)
    ↓ routes Eureka
    ├── book-service (Spring Boot + MySQL)
    └── notification-service (Node.js + MongoDB)

Communication :
  SYNC  → book-service --Feign REST--> notification-service
  ASYNC → book-service --RabbitMQ--> notification-service
```

---

## Étape 2 — Infrastructure (Eureka + Config Server)

### Eureka Server (port 8761)
- Registre de découverte des microservices
- Dashboard : http://localhost:8761

### Config Server (port 8888)
- Centralise la configuration des microservices
- Fichiers dans `config-server/src/main/resources/config/`

**À montrer à l'évaluation** : Ouvrir Eureka et montrer les services enregistrés.

---

## Étape 3 — Microservice 1 : book-service

| Élément | Détail |
|---------|--------|
| Technologie | Spring Boot 3.2 |
| Base de données | MySQL |
| Port | 8081 |
| Rôle | CRUD livres, emprunt/retour |

**Endpoints** :
- `GET /api/books` — Liste des livres
- `POST /api/books/{id}/borrow` — Emprunter (déclenche sync + async)
- `POST /api/books/{id}/return` — Retourner

---

## Étape 4 — Microservice 2 : notification-service ✅

| Élément | Détail |
|---------|--------|
| Technologie | Node.js + Express |
| Base de données | MongoDB |
| Port | 3000 |
| Rôle | Stocker et afficher les notifications |

**Communication** :
1. **Synchrone** : `POST /api/notifications/sync` (appelé par Feign)
2. **Asynchrone** : Consomme la queue RabbitMQ `book.events`

> Documentation détaillée : [docs/ETAPE-4-NOTIFICATION-SERVICE.md](docs/ETAPE-4-NOTIFICATION-SERVICE.md)

**Vérification rapide** :
- Health : http://localhost:3000/api/notifications/health
- Eureka : `NOTIFICATION-SERVICE` visible sur http://localhost:8761

---

## Étape 5 — API Gateway + Keycloak

### Gateway (port 8080)
Routes configurées :
- `/api/books/**` → `lb://book-service`
- `/api/notifications/**` → `lb://notification-service`

### Keycloak (port 8180)
- Realm : `library`
- Client frontend : `library-frontend`
- Utilisateur test : `user` / `password`
- Admin : `admin` / `admin`

**Relation Gateway ↔ Keycloak** :
- Le frontend obtient un JWT via Keycloak
- Le Gateway valide le JWT (issuer + signature)
- Seules les requêtes authentifiées passent vers les microservices

---

## Étape 6 — Frontend React

- Connexion automatique via Keycloak
- Affichage des livres (emprunt/retour)
- Affichage des notifications (sync vs async)

---

## Étape 7 — Lancer avec Docker

### Prérequis
- Docker Desktop installé et démarré
- Au moins 8 Go RAM disponibles

### Commande

```bash
cd projetApplicationWebDest
docker-compose up --build
```

**Premier démarrage** : 5 à 10 minutes (téléchargement images + build Maven).

### Vérification

1. Eureka : http://localhost:8761 → 4 services enregistrés
2. Frontend : http://localhost:5173 → login Keycloak
3. Emprunter un livre → 2 notifications (1 SYNC + 1 ASYNC)
4. RabbitMQ : http://localhost:15672 (guest/guest)

---

## Scénario de démonstration pour l'évaluation

1. **Montrer docker-compose.yml** — tous les services
2. **Eureka Dashboard** — services enregistrés
3. **Keycloak** — realm, utilisateurs, clients
4. **Frontend** — connexion, liste livres
5. **Emprunter un livre** — expliquer :
   - Appel REST synchrone (Feign) → notification SYNC
   - Message RabbitMQ asynchrone → notification ASYNC
6. **Config Server** — configuration centralisée
7. **Gateway** — routes et sécurité JWT

---

## Structure des dossiers

```
projetApplicationWebDest/
├── docker-compose.yml
├── eureka-server/
├── config-server/
├── api-gateway/
├── book-service/
├── notification-service/
├── frontend/
└── keycloak/
```

---

## Prochaines étapes possibles

- [ ] Tester le build Docker
- [ ] Personnaliser le thème (votre nom, logo)
- [ ] Ajouter un 3ème scénario async (ex: email)
- [ ] Préparer un diaporama de présentation
