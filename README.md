# Node.js Mentoring

Seven weeks, seven modules, and one teapot that answers 418.

My homework from the **EPAM Node.js Global Mentoring Program**, autumn 2023, when I was a junior
developer: seven home tasks, from a REPL to a database. Every week brought a new part of Node, and
every task was reviewed in a merge request. A project page shows the tasks, and most of the code
runs right on it, in the browser.

**Live:** https://mazsola739.github.io/rika-nodejs/

## The tasks

| Module                             | What I built                                                                                                       | Run it                                         |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------- |
| 1 · Node.js introduction           | A REPL with a `.random` command                                                                                    | `npm run module-1`                             |
| 2 · The standard library           | An activity monitor: the most CPU-hungry process (PowerShell / `ps`), refreshed every second, logged every minute  | `npm run module-2`                             |
| 3 · EventEmitter, Buffer & Streams | My own typed EventEmitter, a `WithTime` class that times async calls with events, a streaming CSV → JSON converter | `npm run module-3:events` / `:time` / `:csv`   |
| 4 · Testing                        | A service for the [Nager.Date](https://date.nager.at) holidays API, with unit tests and live end-to-end tests      | `npm run module-4 NL`, `npm run test:e2e`      |
| 5 · Network                        | A REST API for users and hobbies on plain `node:http`: routing, status codes, `OPTIONS` / 405, caching, links      | `npm run module-5` → `localhost:3000/users`    |
| 6 · Express & layered architecture | A checkout API: router → middleware (auth, Joi) → controller → service → store, with an OpenAPI description        | `npm run module-6` → `localhost:3030`          |
| 7 · Databases                      | The checkout API of module 6 on PostgreSQL with MikroORM: entities, a migration and seed data                      | `npm run module-7:db`, then `npm run module-7` |

The checkout API needs an `x-user-id` header with one of the users in
[`module-6/data/users.json`](module-6/data/users.json), for example:

```bash
curl -H "x-user-id: 1ec6b2b6-38f6-493f-ac50-405c71e883ac" http://localhost:3030/api/profile/cart
```

### One API, three ways to run it

The handlers of modules 5 and 6 are plain functions: a request object in, a response object out
([`shared/http.ts`](shared/http.ts)). The endpoints of the checkout API are described once, as data
([`module-6/routes.ts`](module-6/routes.ts)):

- [`module-6/app.ts`](module-6/app.ts) turns them into Express routes with real middleware.
- [`module-7/server.ts`](module-7/server.ts) runs the same app on PostgreSQL: only the store changes,
  to [`module-7/orm-store.ts`](module-7/orm-store.ts) with the MikroORM entities in
  [`module-7/entities`](module-7/entities).
- [`module-6/dispatch.ts`](module-6/dispatch.ts) runs them without Express, in the browser, on the
  project page; a test checks that it answers exactly like the Express app.

The checkout tests run on both stores, in memory and on PostgreSQL.

## The project page

The REPL command, the process parser of the monitor, the EventEmitter, `WithTime`, the CSV
conversion, the holidays service, the users API and the checkout API run on the page, from the same
files as in Node. Module 7 shows its entities and how to run it, because a browser has no
PostgreSQL. The page has a light and a dark theme, the **footer** of my other project pages and a
**Contact me** window (the message reaches me through [Web3Forms](https://web3forms.com)); every
link to another site opens in a new tab.

## Built with

[Node.js](https://nodejs.org) · npm · TypeScript · nodemon + ts-node ·
[Express 4](https://expressjs.com) · [Joi](https://joi.dev) · [Axios](https://axios-http.com) ·
[csvtojson](https://github.com/Keyang/node-csvtojson) · [MikroORM](https://mikro-orm.io) +
[PostgreSQL](https://www.postgresql.org) · [Jest](https://jestjs.io) +
[supertest](https://github.com/ladjs/supertest) · ESLint + Prettier

The project page is plain HTML, CSS and TypeScript; [Vite](https://vite.dev) only bundles it with
the module files it uses.

These are the tools of the program from 2023. Two are newer, because the old ones no longer work
safely: Node.js 24 instead of 20, and MikroORM 6 instead of 5.

## History

- Autumn 2023 – the seven home tasks, one merge request each. The original state is tagged
  [`v2023`](../../tree/v2023).
- 2026 – tests for every module, module 7 finished on PostgreSQL, and the project page with the
  footer and the Contact me window of my other project pages.

## Run it

You need [Node.js](https://nodejs.org) 24, and for module 7 [Docker](https://www.docker.com) (or
any PostgreSQL, given in `DATABASE_URL`).

```bash
npm install
npm test
```

| Script                     | What it does                                                                      |
| -------------------------- | --------------------------------------------------------------------------------- |
| `npm run module-…`         | runs a module (see the table above)                                               |
| `npm run module-7:db`      | starts PostgreSQL in Docker ([`docker-compose.yml`](module-7/docker-compose.yml)) |
| `npm run module-7:migrate` | runs the migrations with the MikroORM CLI (the server does it too)                |
| `npm test`                 | every test; the PostgreSQL ones only with `DATABASE_URL` set                      |
| `npm run test:e2e`         | the end-to-end tests against the live Nager.Date API                              |
| `npm run dev`              | the project page with hot reload                                                  |
| `npm run build`            | type check + production build of the page into `dist/`                            |
| `npm run typecheck`        | TypeScript check only                                                             |
| `npm run lint`             | ESLint, and a Prettier formatting check                                           |
| `npm run format`           | apply ESLint fixes and format the code                                            |

To run the tests on PostgreSQL too:

```bash
npm run module-7:db
DATABASE_URL=postgres://node_gmp:password123@localhost:5432/node_gmp npm test
```

## Project structure

```
module-1 … module-7   the home tasks, each with its tests next to the code
module-7/entities     the MikroORM entities; module-7/migrations the tables
shared/http.ts        request / response types and path matching for modules 5 and 6
site/                 the project page (plain TypeScript + CSS), importing the modules
index.html            the entry of the page
```

Every push to `main` is linted, type checked, tested (with a PostgreSQL service), built and
published to GitHub Pages by [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml).

## License

The code is under the [MIT License](LICENSE).
