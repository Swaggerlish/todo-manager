# To-Do Manager

A to-do list application with a Django REST Framework API, JWT authentication,
and PostgreSQL storage. The frontend folder is currently a placeholder.

## Backend setup

Requirements: Python 3.12+ and a PostgreSQL database. Neon connection strings
should include `sslmode=require`.

From the repository root, copy `.env.example` to `backend/.env`, then set:

- `DJANGO_SECRET_KEY` to a long, random value.
- `DATABASE_URL` to your PostgreSQL/Neon connection string.
- `ALLOWED_HOSTS` to the backend hostnames, separated by commas.
- `CORS_ALLOWED_ORIGINS` to the frontend origins, separated by commas.
- Set `DJANGO_DEBUG=false` outside local development.

Then run:

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

The backend defaults to a local PostgreSQL URL when `DATABASE_URL` is unset; it
does not fall back to SQLite. The environment file is loaded from `backend/.env`.

## API

All endpoints are under `/api/`. Send the JWT access token in
`Authorization: Bearer <access-token>` for protected endpoints.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/auth/register/` | Create an email account and return access/refresh tokens |
| POST | `/api/auth/login/` | Log in with email and password |
| POST | `/api/auth/refresh/` | Refresh an access token |
| POST | `/api/auth/logout/` | Blacklist the authenticated user's refresh token |
| GET | `/api/auth/me/` | Get the signed-in user |
| GET, POST | `/api/lists/` | List or create the signed-in user's lists |
| GET, PUT, PATCH, DELETE | `/api/lists/{id}/` | Read or modify an owned list |
| GET, POST | `/api/lists/{id}/items/` | List or add items in an owned list |
| GET, PUT, PATCH, DELETE | `/api/lists/{id}/items/{item_id}/` | Read or modify an item in an owned list |

List responses include `open_items_count`. API requests require authentication
except registration and login; list and item querysets are always scoped to the
authenticated user.

## Tests and checks

Run the backend tests and Django checks from `backend`:

```powershell
python manage.py test
python manage.py check
```