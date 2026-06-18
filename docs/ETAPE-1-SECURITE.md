# Étape 1 — Sécurité Keycloak avec rôles

## Ce qui a été ajouté

### Rôles Keycloak
| Rôle | Permissions |
|------|-------------|
| **USER** | Voir les livres, emprunter, retourner |
| **ADMIN** | Tout ce que USER fait + ajouter et supprimer des livres |

### Comptes de test
| Login | Mot de passe | Rôle |
|-------|--------------|------|
| `user` | `password` | USER |
| `admin` | `admin` | ADMIN + USER |

### Architecture sécurité
```
Frontend → JWT Keycloak → API Gateway (valide JWT)
                              ↓
                         book-service (@PreAuthorize par rôle)
```

### Fichiers modifiés
- `book-service/.../SecurityConfig.java` — OAuth2 + extraction rôles Keycloak
- `book-service/.../BookController.java` — `@PreAuthorize` sur chaque endpoint
- `frontend` — formulaire admin visible seulement pour ADMIN

## Comment tester

1. Rebuild : `docker compose up --build -d`
2. Connectez-vous avec **user/password** → pas de bouton "Supprimer", pas de formulaire d'ajout
3. Déconnectez-vous, connectez-vous avec **admin/admin** → formulaire "Ajouter un livre" + bouton "Supprimer"

## À dire au professeur
> « La sécurité est assurée à deux niveaux : le Gateway valide le JWT Keycloak, puis le microservice book-service vérifie les rôles ADMIN/USER avec @PreAuthorize. »
