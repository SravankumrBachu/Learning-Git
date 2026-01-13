# React Resume App

Scaffolded with Vite + React.

Quick start:

1. Install dependencies

```bash
npm install
```

2. Start dev server

```bash
npm run dev
```

3. (Optional) Start local JSON API for Signup form

```bash
npm run serve-db
```

This runs json-server and watches `src/data/data.json`. Signup posts to `http://localhost:4000/users`.

Alternative: run the bundled Express API (reads/writes the same `src/data/data.json`):

```bash
npm run serve-api
```

This starts `server/index.js` on port 4000 and provides the same `/users` CRUD endpoints.

This project includes a `Signup` page. Replace the placeholder API endpoints and resume data with your backend when ready.
