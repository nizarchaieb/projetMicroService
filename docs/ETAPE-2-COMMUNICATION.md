# Étape 2 — Communication synchrone (Feign) et asynchrone (RabbitMQ)

## Exigence professeur
> Plus de **2 scénarios** pour chaque type de communication.

---

## Communication SYNCHRONE (Feign Client)

| # | Scénario | Déclencheur | Appel Feign |
|---|----------|-------------|-------------|
| 1 | **Emprunt** | Utilisateur emprunte un livre | `POST /api/notifications/sync` → `BORROW_SYNC` |
| 2 | **Vérification utilisateur** | Avant chaque emprunt | `GET /api/notifications/user/{id}/stats` |
| 3 | **Création livre** | Admin ajoute un livre | `POST /api/notifications/sync` → `BOOK_CREATED_SYNC` |
| 4 | **Retour livre** | Utilisateur retourne un livre | `POST /api/notifications/sync` → `RETURN_SYNC` |
| 5 | **Suppression livre** | Admin supprime un livre | `POST /api/notifications/sync` → `BOOK_DELETED_SYNC` |

### À montrer à l'oral
> « Feign permet une communication **synchrone** : book-service appelle notification-service et **attend** la réponse avant de continuer. »

---

## Communication ASYNCHRONE (RabbitMQ)

| # | Scénario | Événement | Queue |
|---|----------|-----------|-------|
| 1 | Création livre | `BOOK_CREATED` | `book.events` |
| 2 | Emprunt | `BOOK_BORROWED` | `book.events` |
| 3 | Retour | `BOOK_RETURNED` | `book.events` |
| 4 | Suppression | `BOOK_DELETED` | `book.events` |

### À montrer à l'oral
> « RabbitMQ découple les services : book-service **publie** un événement sans attendre. notification-service **consomme** en arrière-plan. »

---

## Démonstration (jour J)

1. **Emprunter** un livre → 2 notifications :
   - `BORROW_SYNC` (vert — Feign)
   - `BOOK_BORROWED` (orange — RabbitMQ)

2. **Retourner** → `RETURN_SYNC` + `BOOK_RETURNED`

3. **Ajouter** (admin) → `BOOK_CREATED_SYNC` + `BOOK_CREATED`

4. **Supprimer** (admin) → `BOOK_DELETED_SYNC` + `BOOK_DELETED`

5. Ouvrir **RabbitMQ** : http://localhost:15672 → queue `book.events`

---

## Fichiers modifiés
- `book-service/.../NotificationClient.java` — Feign GET + POST
- `book-service/.../BookService.java` — 5 scénarios sync + 4 async
- `notification-service/src/index.js` — endpoint stats utilisateur

> Voir aussi [Étape 4 — notification-service](ETAPE-4-NOTIFICATION-SERVICE.md) pour le détail du microservice Node.js.
