# Zziwa Eve Kobusingye — Portfolio

Personal portfolio built with **React + Vite + Tailwind CSS v4** on the front end and a
**Django REST Framework** API on the back end.

- Guests browse the site read-only — no account, no sign-up.
- Only the owner (a Django **staff** user) signs in at `/admin` to edit everything:
  profile + photo, projects (with images), services, experience, education.
- If the API is unreachable, the site falls back to the content in `src/data/profile.js`
  so it never renders blank.

Arter-style layout, three-colour palette — soft coral `#DE6449`, dusty plum `#7C3550` and muted orange `#EE9663` used evenly (warm burgundy sidebar).

---

## Project layout

```
.
├── src/                 React front end (pages, components, context, api client)
├── public/              Static assets (avatar fallback, cv.pdf …)
├── backend/             Django + DRF API
│   ├── config/          settings, urls
│   ├── portfolio/       models, serializers, views, permissions, seed command
│   ├── media/           uploaded images (git-ignored)
│   ├── db.sqlite3       SQLite database (git-ignored)
│   └── requirements.txt
└── .env.example         VITE_API_URL
```

---

## Local development

Two servers run at once: Django on **:8000** and Vite on **:5173**.

### 1. Backend

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\pip install -r requirements.txt
.\.venv\Scripts\python manage.py migrate
.\.venv\Scripts\python manage.py seed_content      # loads your real content + photo
.\.venv\Scripts\python manage.py createsuperuser   # your admin login
.\.venv\Scripts\python manage.py runserver 8000
```

`seed_content --reset` wipes and re-seeds the content. Drop the flag if you just want to seed
an empty database.

Copy `backend/.env.example` to `backend/.env` if you want to override settings
(`DJANGO_SECRET_KEY`, `DJANGO_DEBUG`, `DJANGO_ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`).

### 2. Front end

```powershell
npm install
npm run dev
```

Open http://localhost:5173. Optional: copy `.env.example` to `.env` to point at a different API
(`VITE_API_URL`).

### 3. Sign in as owner

Visit http://localhost:5173/admin (also linked from the padlock icon in the footer)
and sign in with the superuser you created above.

Django's own admin is still available at http://localhost:8000/django-admin/.

---

## Where content lives

| Content | Edited at | Model |
| --- | --- | --- |
| Name, roles, age, city, avatar, hero text, skills, languages, tools, socials, email/phone, CV URL | `/admin` → **Profile** | `Profile` (singleton) |
| Projects (title, category, stack, icon, colours, description, live/repo links, image, order) | `/admin` → **Projects** | `Project` |
| Services (title, icon, colour, text, order) | `/admin` → **Services** | `Service` |
| Experience | `/admin` → **Experience** | `Experience` |
| Education | `/admin` → **Education** | `Education` |

Changes go live on the public site as soon as you save — no rebuild needed.
`src/data/profile.js` is only the offline fallback, so you normally never touch it.

The "order" field sorts items on the page (0 first). Uploaded images are stored in `backend/media/`.

### Things you may still want to fill in

- Social links currently point to `#` — set the real URLs under **Profile → Social links**.
- `CV URL` is `#` — drop `cv.pdf` into `public/` and set it to `cv.pdf`.

---

## API reference

Base URL: `http://localhost:8000/api`

| Method | Path | Access |
| --- | --- | --- |
| `GET` | `/content/` | public — full site payload `{profile, services, projects, experience, education}` |
| `GET` | `/profile/` | public |
| `PATCH` | `/profile/` | staff (JSON or multipart for the avatar) |
| `GET` | `/projects/`, `/services/`, `/experience/`, `/education/` | public |
| `POST` `PATCH` `PUT` `DELETE` | `/projects/{id}/` … | staff |
| `GET` | `/me/` | authenticated — `{id, username, is_staff}` |
| `POST` | `/auth/token/` | anonymous login → `{access, refresh}` |
| `POST` | `/auth/token/refresh/` | rotate access token |

There is **no registration endpoint** by design: guests cannot create accounts.
Tokens: access 2 hours, refresh 7 days; the client refreshes automatically on a 401.

---

## Deployment

Everything runs on Render: one web service for the Django API, one free static
site for the React build. `render.yaml` describes both.

### Backend (Render web service)

1. `gunicorn` + `whitenoise` are already installed and configured; allow your
   Render hostname via `DJANGO_ALLOWED_HOSTS` (it is also added automatically
   from `RENDER_EXTERNAL_HOSTNAME`).
2. Environment variables:
   - `DJANGO_SECRET_KEY` — long random string
   - `DJANGO_DEBUG=false`
   - `DJANGO_ALLOWED_HOSTS=my-portifolio-28ji.onrender.com`
   - `CORS_ALLOWED_ORIGINS=https://my-portifolio-web.onrender.com`
   - `DATABASE_URL` — from a Render Postgres instance (Internal Connection String)
   - `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_HOST` / `POSTGRES_PORT`
     — used when `DATABASE_URL` is absent; `settings.py` falls back to SQLite if neither is set.
3. Build/start: `pip install -r requirements.txt`, `python manage.py migrate`,
   `gunicorn config.wsgi:application`.
4. Create your admin there once: `python manage.py createsuperuser` (or `seed_content`).
5. **Uploaded images** need persistent storage in production (container disks are ephemeral).
   Either mount a persistent volume at `media/`, serve it via whitenoise/S3, or later swap
   `DEFAULT_FILE_STORAGE` for S3 / Cloudinary.

### Front end (Render static site)

- New + → Static Site → connect the repo.
- Build command: `npm ci && npm run build`, publish directory: `dist`
- Build-time env var: `VITE_API_URL=https://my-portifolio-28ji.onrender.com/api`
- SPA routing: `render.yaml` adds a rewrite `/*` → `/index.html` (status 200) so
  refreshing `/admin` or `/portfolio` does not 404.
- Add the static site URL to the backend's `CORS_ALLOWED_ORIGINS`.

---

## Pages

- `/` — Home (hero, services, selected work, review button, contact CTA)
- `/portfolio` — All projects with category filters + detail popup
- `/history` — Experience & education timeline
- `/contact` — Contact details + message form (opens your email app)
- `/admin` — Owner sign-in + content manager
