# crud_mef_vue_client

Client Vue 3 de l’annuaire des utilisateurs du MEF.

## API

L’URL de base est définie par `VITE_API_BASE_URL` (valeur par défaut :
`http://localhost:3000`). Copiez `.env.example` vers `.env` puis adaptez-la.
Le backend doit autoriser l’origine du front avec `credentials: true`.

Contrat utilisé :

- `POST /auth/login` — `{ email, password }`, cookie de session conservé par le navigateur
- `POST /auth/logout` — `204`, révoque la session côté serveur
- `GET /auth/me` — `{ id, email, role }`
- `GET /users?page=1&limit=10` — `{ data: User[], total, page, limit }`
- `GET /users/:npi` — un `User`, sert de recherche
- `POST /users` — création, admin uniquement
- `PATCH /users/:npi` — modification partielle, retourne l’utilisateur complet
- `DELETE /users/:npi` — `204`, sans corps

Les requêtes sont envoyées avec `credentials: 'include'` afin de conserver le cookie de session.

La liste est paginée côté serveur avec `page` et `limit` ; `total` renvoie le nombre
total d’utilisateurs. La recherche n’est déclenchée qu’à la validation du formulaire
(touche Entrée ou bouton « Rechercher ») et interroge `GET /users/:npi` : elle affiche
l’utilisateur trouvé, ou un état vide si le NPI est inconnu (`404`).

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
pnpm install
```

### Compile and Hot-Reload for Development

```sh
pnpm dev
```

### Type-Check, Compile and Minify for Production

```sh
pnpm build
```

### Run Unit Tests with [Vitest](https://vitest.dev/)

```sh
pnpm test:unit
```

### Run End-to-End Tests with [Playwright](https://playwright.dev)

```sh
# Install browsers for the first run
npx playwright install

# When testing on CI, must build the project first
pnpm build

# Runs the end-to-end tests
pnpm test:e2e
# Runs the tests only on Chromium
pnpm test:e2e --project=chromium
# Runs the tests of a specific file
pnpm test:e2e tests/example.spec.ts
# Runs the tests in debug mode
pnpm test:e2e --debug
```

### Lint with [ESLint](https://eslint.org/)

```sh
pnpm lint
```
