# NoteSpace — Notes Management System

A full-stack notes app with authentication, MongoDB storage, search, and a responsive masonry-style dashboard. Built with Node/Express + Mongoose on the backend and React on the frontend.

## Features

- **Authentication** — Register/login with JWT, passwords hashed with bcrypt
- **Notes CRUD** — Create, edit, delete, and pin notes
- **Search** — Live search across title, content, and tags (debounced)
- **Tags & filtering** — Tag-based filtering, sort by newest/oldest/title
- **Responsive dashboard** — Masonry note grid that adapts from 4 columns down to 1 on mobile, collapsible sidebar on small screens
- **Per-user data isolation** — Every note is scoped to its owner; all note routes are protected

## Project structure

```
notes-app/
├── server/                 Express + MongoDB API
│   ├── config/db.js        MongoDB connection
│   ├── models/              User.js, Note.js  (Mongoose schemas)
│   ├── middleware/          auth.js (JWT guard), errorHandler.js
│   ├── routes/               auth.js, notes.js
│   ├── .env.example
│   └── server.js
└── client/                 React frontend
    └── src/
        ├── context/AuthContext.js   global auth state
        ├── services/                 api.js, notesService.js (axios)
        ├── components/               NoteCard, NoteEditor, ConfirmDialog, ProtectedRoute
        ├── pages/                     Login, Register, Dashboard
        └── styles/global.css         design tokens
```

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:
```
MONGO_URI=mongodb://127.0.0.1:27017/notesapp   # or your MongoDB Atlas URI
JWT_SECRET=<a long random string>
PORT=5000
JWT_EXPIRES_IN=7d
```

If you don't have MongoDB running locally, create a free cluster at https://www.mongodb.com/cloud/atlas and paste the connection string into `MONGO_URI`.

Start the API:
```bash
npm run dev      # with nodemon, auto-restarts on changes
# or
npm start
```

The API runs on `http://localhost:5000` by default. Visiting `http://localhost:5000/api/health` should return `{"status":"ok"}`.

### 2. Frontend

```bash
cd client
npm install
npm start
```

This runs on `http://localhost:3000` and talks to the API at `http://localhost:5000/api` by default.

To point at a different API URL (e.g. once deployed), create `client/.env`:
```
REACT_APP_API_URL=https://your-api-domain.com/api
```

## API reference

| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Register: `{ name, email, password }` |
| POST | `/api/auth/login` | – | Login: `{ email, password }` |
| GET  | `/api/auth/me` | ✓ | Get current user |
| GET  | `/api/notes?search=&tag=&sort=` | ✓ | List notes (search/filter/sort) |
| GET  | `/api/notes/:id` | ✓ | Get one note |
| POST | `/api/notes` | ✓ | Create: `{ title, content, tags, color }` |
| PUT  | `/api/notes/:id` | ✓ | Update any subset of fields, incl. `pinned` |
| DELETE | `/api/notes/:id` | ✓ | Delete a note |

All protected routes require an `Authorization: Bearer <token>` header. The frontend handles this automatically once you're logged in.

## Notes on the design

The visual direction leans into a "paper and ink" metaphor rather than a generic SaaS dashboard look: warm paper background, a lavender/terracotta/sage palette, Fraunces for display type paired with Inter for UI text, and a small "folded corner" detail on each note card that deepens on hover.

## Deployment notes

- **Backend**: deployable to Render, Railway, Fly.io, or a VPS. Just set the env vars from `.env.example`.
- **Frontend**: deployable to Vercel, Netlify, or any static host after `npm run build`. Set `REACT_APP_API_URL` to your deployed backend URL.
- **Database**: MongoDB Atlas free tier works well for this scale.
