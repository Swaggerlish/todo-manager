# To-Do Manager

A responsive to-do list application where users can sign up, manage personal
lists and items, and access their data across devices.

## Test Account Details
email: abbey@gmail.com
password: test12345

## Demo

[Watch the project demo](https://drive.google.com/file/d/1wQ_KbufKAMV4PO6WV-3nSE1YOp7N4zba/view?usp=sharing).

## What is included

- Email and password registration, sign-in, and sign-out.
- JWT-based API authentication and persistent sessions.
- GitHub OAuth sign-in.
- Password reset by email.
- User-owned lists with create, rename, and delete operations.
- List items with create, edit, delete, completion toggles, due dates, and
  ordering.
- Open-item counts and user-scoped API access to prevent cross-account data
  access.

## Implementation reference map

| Area | Relevant implementation |
| --- | --- |
| Frontend routing and protected pages | [frontend/src/App.jsx](frontend/src/App.jsx), [frontend/src/pages/AuthPage.jsx](frontend/src/pages/AuthPage.jsx), [frontend/src/pages/WorkspacePage.jsx](frontend/src/pages/WorkspacePage.jsx) |
| Frontend authentication state | [frontend/src/context/AuthContext.jsx](frontend/src/context/AuthContext.jsx), [frontend/src/services/authService.js](frontend/src/services/authService.js), [frontend/src/services/storage.js](frontend/src/services/storage.js) |
| Frontend list and item state | [frontend/src/context/ListsContext.jsx](frontend/src/context/ListsContext.jsx), [frontend/src/services/listsService.js](frontend/src/services/listsService.js) |
| API client and JWT refresh | [frontend/src/services/apiClient.js](frontend/src/services/apiClient.js) |
| Backend route registration | [backend/config/urls.py](backend/config/urls.py), [backend/accounts/urls.py](backend/accounts/urls.py), [backend/todos/urls.py](backend/todos/urls.py) |
| Authentication and password reset | [backend/accounts/views.py](backend/accounts/views.py), [backend/accounts/serializers.py](backend/accounts/serializers.py), [backend/accounts/models.py](backend/accounts/models.py) |
| Lists and items | [backend/todos/views.py](backend/todos/views.py), [backend/todos/serializers.py](backend/todos/serializers.py), [backend/todos/models.py](backend/todos/models.py) |
| Django, database, CORS, JWT, OAuth, and email configuration | [backend/config/settings.py](backend/config/settings.py), [backend/.env.example](backend/.env.example) |
| Backend tests | [backend/accounts/tests.py](backend/accounts/tests.py), [backend/todos/tests.py](backend/todos/tests.py) |
| Frontend build and Vercel configuration | [frontend/package.json](frontend/package.json), [frontend/vite.config.js](frontend/vite.config.js), [frontend/vercel.json](frontend/vercel.json) |

## Stack and hosting

| Area | Technology |
| --- | --- |
| Frontend | React, Vite, React Router, Bootstrap |
| Backend API | Python, Django, Django REST Framework |
| Authentication | Simple JWT; GitHub OAuth; Django password-reset tokens |
| Database | PostgreSQL hosted by Neon |
| Backend hosting | Render |
| Frontend hosting | Vercel |

The frontend is a separate Vercel deployment and calls the Django API hosted
on Render. Neon stores the persistent user, list, and item data. The frontend
API entry points are in [frontend/src/services/apiClient.js](frontend/src/services/apiClient.js),
and backend settings are in [backend/config/settings.py](backend/config/settings.py).

## Run locally

### Prerequisites

- Python 3.12 or later
- Node.js and npm
- A PostgreSQL database (the Neon database can be used)

### Backend

From the repository root, create a local environment file from the safe
template:

```powershell
Copy-Item backend\.env.example backend\.env
```

Set the required values in `backend/.env`. At minimum, configure
`DJANGO_SECRET_KEY` and `DATABASE_URL`. For Neon, use the connection string
with `sslmode=require`. Keep the real `.env` file and credentials out of Git.

Install dependencies, apply migrations, and start Django:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

### Frontend

In a second terminal, from the repository root:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. During local development, Vite proxies `/api`
requests to Django at `http://127.0.0.1:8000`.

## Deployment

### Render backend

Configure the Render web service to use `backend` as its root directory:

- Build command: `pip install -r requirements.txt`
- Start command: `gunicorn config.wsgi:application --bind 0.0.0.0:$PORT`

Add the backend settings as Render environment variables; do not put production
secrets in the repository. Set `DJANGO_DEBUG=false`, a strong
`DJANGO_SECRET_KEY`, the Neon `DATABASE_URL`, `ALLOWED_HOSTS` to the Render
hostname, and `CORS_ALLOWED_ORIGINS` and `FRONTEND_URL` to the Vercel site
origin. Also configure GitHub OAuth and SMTP values if those features are
enabled. Apply database migrations during deployment before relying on the
service.

### Vercel frontend

Configure the Vercel project to use `frontend` as its root directory:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `VITE_API_BASE_URL`, set to the Render API base URL,
  for example `https://your-service.onrender.com/api`

The Vercel rewrite configuration serves the React application for client-side
routes. Use HTTPS for the public frontend and backend URLs.

### Neon database

Set `DATABASE_URL` in Render to the Neon PostgreSQL connection string and keep
`sslmode=require`. Never expose this connection string in frontend variables;
the browser must communicate with the backend, not directly with the database.

## Authentication configuration

### GitHub sign-in

1. Create a GitHub OAuth App in GitHub **Settings → Developer settings →
   OAuth Apps**.
2. Set the authorization callback URL to the backend callback endpoint:
   `/api/auth/github/callback/`.
3. Configure `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and
   `GITHUB_REDIRECT_URI` in the backend environment.
4. Configure `FRONTEND_URL` to the frontend origin.

The app requests `read:user` and `user:email` permissions and requires a
verified GitHub email. OAuth state is validated by the backend. The frontend
receives a short-lived, single-use exchange code; the GitHub client secret
remains on the backend.

The OAuth flow is implemented in
[backend/accounts/views.py](backend/accounts/views.py), with endpoint
registration in [backend/accounts/urls.py](backend/accounts/urls.py) and
frontend exchange handling in
[frontend/src/services/authService.js](frontend/src/services/authService.js).

### Email password reset

Choose **Forgot password?** on the sign-in page and enter the registered email
address. Reset links are single-use and expire when the password changes. The
request response intentionally does not reveal whether an address has an
account.

In local development, reset emails are printed in the Django terminal by
default. For real delivery, configure `EMAIL_BACKEND` as
`django.core.mail.backends.smtp.EmailBackend`, plus `EMAIL_HOST`, `EMAIL_PORT`,
`EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`, and the TLS/SSL options. For Gmail,
use an app password and make `DEFAULT_FROM_EMAIL` match the authenticated
account (or leave it blank to use that account automatically). Set
`FRONTEND_URL` to the public frontend origin so reset links point to the
correct application.

Password reset request and confirmation behavior is implemented in
[backend/accounts/views.py](backend/accounts/views.py), backed by
[backend/accounts/serializers.py](backend/accounts/serializers.py). The
frontend reset flow is in
[frontend/src/pages/AuthPage.jsx](frontend/src/pages/AuthPage.jsx).

## API overview

Protected API requests use `Authorization: Bearer <access-token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/auth/github/` | Start GitHub OAuth |
| GET | `/api/auth/github/callback/` | Handle GitHub's callback |
| POST | `/api/auth/github/exchange/` | Exchange the one-time callback code for JWTs |
| POST | `/api/auth/register/` | Register with email and password |
| POST | `/api/auth/login/` | Sign in with email and password |
| POST | `/api/auth/password-reset/` | Request a password reset email |
| POST | `/api/auth/password-reset/confirm/` | Set a new password using the emailed token |
| POST | `/api/auth/refresh/` | Refresh access and refresh tokens |
| POST | `/api/auth/logout/` | Revoke the authenticated user's refresh token |
| GET | `/api/auth/me/` | Get the current user |
| GET, POST | `/api/lists/` | List or create the current user's lists |
| GET, PUT, PATCH, DELETE | `/api/lists/{id}/` | Read or modify an owned list |
| GET, POST | `/api/lists/{id}/items/` | List or add items in an owned list |
| GET, PUT, PATCH, DELETE | `/api/lists/{id}/items/{item_id}/` | Read or modify an item in an owned list |

List responses include an `open_items_count`. Items support completion, due
dates, and ordering. The backend scopes list and item access to the
authenticated user. Authentication routes are registered in
[backend/accounts/urls.py](backend/accounts/urls.py) and handled in
[backend/accounts/views.py](backend/accounts/views.py); list and item routes
are registered in [backend/todos/urls.py](backend/todos/urls.py) and implemented
in [backend/todos/views.py](backend/todos/views.py).

## Security and credentials

An environment file was accidentally added to Git during development. Adding
`.env` to `.gitignore` later did not automatically stop Git from tracking an
already tracked file. The affected credentials have since been rotated, so
the exposed values should no longer grant access.

The `.env` file has been removed from the current local Git index and is
covered by [`.gitignore`](.gitignore); [backend/.env.example](backend/.env.example)
is the safe, credential-free template. The removal is staged locally and must be committed and pushed for
the current GitHub branch to reflect it. If an older commit was pushed, it may
still contain the old file in Git history. Credential rotation invalidates
those old values but does not erase historical content; clean the history if
the repository's security policy requires it. Never reuse the old values or
commit real `.env` files.

## Tests and checks

Use a disposable test database; do not run the Django test suite against a
production Neon database.

From `backend`, run:

```powershell
python manage.py check
python manage.py test
```

From `frontend`, run:

```powershell
npm run build
```
