# Todo Manager

A responsive, authenticated to-do list web application with multi-list organization, due dates, drag-and-drop task ordering, filtering, list sharing, and dark mode.

## What Was Built (Frontend)
- **Landing Page (`/`)**: Full-width responsive overview with an interactive, animated **Sprint 1 Launch** task preview, cross-device showcase section, and light/dark mode toggle.
- **Authentication (`/auth`)**: Sign up and sign in with email or username and password, session persistence across refreshes, route guards redirecting signed-out visitors away from `/workspace`, and inline validation errors for empty fields, wrong credentials, and duplicate accounts.
- **Workspace (`/workspace`)**:
  - Full-width task canvas paired with a persistent desktop sidebar and a Bootstrap `Offcanvas` drawer on mobile.
  - Create, inline-rename, and delete lists (with a Bootstrap confirmation modal showing open/completed item counts).
  - Add, inline-edit, toggle done/open, delete, and reorder tasks via touch/mouse/keyboard drag-and-drop (`@dnd-kit`).
  - Due date badges (`Overdue`, `Due today`, upcoming dates), `All` / `Open` / `Done` filters, `Clear completed`, and collaborator sharing modal (`Can edit` / `Can view`).
  - Accessible keyboard navigation and synchronized Tailwind + Bootstrap dark mode.

## Tech Stack
- **Frontend**: React JS (Vite), React Router DOM, Tailwind CSS, Bootstrap & React Bootstrap, `@dnd-kit`
- **Backend**: Pending integration in `backend/` (frontend services in `frontend/src/services/` currently use `localStorage` persistence for standalone preview).

## Run Locally
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

To create a production build:
```bash
cd frontend
npm run build
```

## Test Account
Use the pre-seeded test account on `/auth` (Sign in):
- **Email**: `sami@university.edu`
- **Password**: `password123`

It includes pre-populated lists (`Sprint 1 Launch`, `Weekend Errands`, `Reading List`) with a mix of open, overdue, due-today, and completed items.

## Known Issues / Current Scope
- **Frontend-only phase**: Server-side authentication, database persistence, OAuth providers, and email password reset are not yet connected (`backend/` is pending implementation). Lists and sessions currently persist in browser `localStorage`.
