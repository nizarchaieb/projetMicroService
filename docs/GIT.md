# Guide de contribution Git

## Historique des commits (recommandé pour la soutenance)

| Commit | Description |
|--------|-------------|
| `feat: infrastructure microservices` | Eureka, Config Server, Gateway, Docker |
| `feat: microservices metier` | book-service, notification-service |
| `feat: frontend react keycloak` | Interface + authentification |
| `feat: securite keycloak roles` | ADMIN/USER, @PreAuthorize |
| `feat: communication feign rabbitmq` | 5 scénarios sync + 4 async |
| `docs: documentation complete` | README, guides |

## Commandes utiles

```bash
# Voir l'historique
git log --oneline

# Statut
git status

# Nouveau commit après modification
git add .
git commit -m "feat: description du changement"
```

## Bonnes pratiques (grille d'évaluation)

- Commits **réguliers** et **descriptifs**
- Un commit = une fonctionnalité logique
- Messages en français ou anglais, style impératif : `feat:`, `fix:`, `docs:`
