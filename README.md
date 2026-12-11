# To-Do Manager

A responsive to-do application with a React frontend, Django REST API, JWT
authentication, and PostgreSQL storage. Each account can only access its own
lists and items.

## Requirements

- Python 3.12+
- Node.js and npm
- PostgreSQL (Neon is supported)

## Local setup

Copy `backend/.env.example` to `backend/.env`, then set `DJANGO_SECRET_KEY` and
`DATABASE_URL`. Neon connection strings should include `sslmode=require`.
Keep `.env` files and all provider credentials out of source control.

Install backend dependencies, migrate the database, and start Django:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

In another terminal, start the frontend:

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` requests to Django at
`http://127.0.0.1:8000`.

## GitHub sign-in setup

1. Create a GitHub OAuth App in GitHub **Settings → Developer settings →
   OAuth Apps**.
2. Set its **Authorization callback URL** to the exact value of
   `GITHUB_REDIRECT_URI` (locally:
   `http://localhost:8000/api/auth/github/callback/`).
3. Add the OAuth App's client ID and secret to `backend/.env` as
   `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET`.
4. For production, set `GITHUB_REDIRECT_URI` to the public HTTPS backend
   callback URL and `FRONTEND_URL` to the public HTTPS frontend origin.

GitHub sign-in requests `read:user` and `user:email` permissions. The app
requires a verified email on the GitHub account. OAuth state is validated by
the backend; the frontend receives only a short-lived, single-use exchange
code, then exchanges it for the app's JWT tokens. The GitHub client secret
must remain on the backend.

## Email password reset

On the sign-in screen, choose **Forgot password?**, enter your account email,
and follow the emailed reset link. Reset links are single-use and expire when
the password changes. The request response does not reveal whether an email
address has an account.

In local development, the default email backend prints reset messages in the
Django terminal. For real delivery, configure `EMAIL_BACKEND` as
`django.core.mail.backends.smtp.EmailBackend`, then set `EMAIL_HOST`,
`EMAIL_PORT`, `EMAIL_HOST_USER`, `EMAIL_HOST_PASSWORD`,
`EMAIL_USE_TLS`/`EMAIL_USE_SSL`, and `DEFAULT_FROM_EMAIL` in `backend/.env`.
Use an SMTP provider's app password or API credential; never commit it.
For Gmail, use the same address for `EMAIL_HOST_USER` and `DEFAULT_FROM_EMAIL`;
when the latter is blank, the app uses the authenticated Gmail address.
`FRONTEND_URL` must be the public frontend origin so reset links return to the
right application.

## API

Protected API requests use
`Authorization: Bearer <access-token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/auth/github/` | Start GitHub OAuth |
| GET | `/api/auth/github/callback/` | Handle GitHub's callback |
| POST | `/api/auth/github/exchange/` | Exchange the one-time callback code for JWTs |
| POST | `/api/auth/register/` | Register with email and password |
| POST | `/api/auth/login/` | Sign in with email and password |
| POST | `/api/auth/password-reset/` | Send a password reset email when the account exists |
| POST | `/api/auth/password-reset/confirm/` | Set a new password with the emailed UID and token |
| POST | `/api/auth/refresh/` | Refresh access and refresh tokens |
| POST | `/api/auth/logout/` | Revoke the authenticated user's refresh token |
| GET | `/api/auth/me/` | Get the current user |
| GET, POST | `/api/lists/` | List or create the current user's lists |
| GET, PUT, PATCH, DELETE | `/api/lists/{id}/` | Read or modify an owned list |
| GET, POST | `/api/lists/{id}/items/` | List or add items in an owned list |
| GET, PUT, PATCH, DELETE | `/api/lists/{id}/items/{item_id}/` | Read or modify an item in an owned list |

List and item data are stored in PostgreSQL. List responses include an
`open_items_count`; items support completion, due dates, and ordering.

## Production configuration

Set `DJANGO_DEBUG=false`, a strong `DJANGO_SECRET_KEY`, the production
`DATABASE_URL`, and appropriate comma-separated `ALLOWED_HOSTS` and
`CORS_ALLOWED_ORIGINS`. Also configure `GITHUB_CLIENT_ID`,
`GITHUB_CLIENT_SECRET`, `GITHUB_REDIRECT_URI`, and `FRONTEND_URL` for the
production domains. Configure SMTP email settings for password resets. Serve
the frontend and backend over HTTPS.

For a frontend hosted separately from Django, set the frontend build variable
`VITE_API_BASE_URL` to the backend API base URL, such as
`https://api.example.com/api`.

## Tests and checks

From `backend`, run:

```powershell
python manage.py test
python manage.py check
```

From `frontend`, run:

```powershell
npm run build
```
