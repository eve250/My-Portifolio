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

## Deployment (Netlify — everything in one deploy)

The whole site lives on Netlify:

- **Frontend**: Vite build published from `dist/`.
- **API**: `netlify/functions/api.mjs`, a single Netlify Function routed at `/api/*`
  (configured in `netlify.toml`). It mirrors the Django REST API shape, so
  `src/lib/api.js` and the `/admin` screens work unchanged.
- **Storage**: Netlify Blobs — content JSON in the `portfolio-content` store,
  uploaded images in the `portfolio-media` store (served via `/api/media/...`).
  No database or separate server to deploy. `backend/` (Django) is local-dev only.

### Steps

1. Connect the repo to Netlify (Add new site → Import from Git).
   Build command and publish directory come from `netlify.toml`
   (`npm run build`, `dist`), Node 22, and the Functions directory `netlify/functions`.
2. Site configuration → Environment variables (scope: **Functions**):
   - `ADMIN_USERNAME` — your admin login name
   - `ADMIN_PASSWORD` — your admin password (or `ADMIN_PASSWORD_HASH`, the sha256 hex
     of it, if you do not want the plain value stored)
   - `TOKEN_SECRET` — any long random string (signs login tokens)
   - optional `AWS_LAMBDA_JS_RUNTIME=nodejs22.x` to pin the Function runtime
3. Redeploy after changing env vars (values are read per deploy).
4. Check `https://<your-site>.netlify.app/api/content/` returns JSON — that confirms
   the Function is routed correctly (it must come before the SPA rewrite in `netlify.toml`).
5. Visit `/admin` and sign in; edits and image uploads persist in Netlify Blobs.

---

## Pages

- `/` — Home (hero, services, selected work, review button, contact CTA)
- `/portfolio` — All projects with category filters + detail popup
- `/history` — Experience & education timeline
- `/contact` — Contact details + message form (opens your email app)
- `/admin` — Owner sign-in + content manager
