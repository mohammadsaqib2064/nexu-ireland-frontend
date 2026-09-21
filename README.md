# Nexus Ireland

React frontend for the Nexus Ireland property site: public listings, property detail, viewing requests, and an admin dashboard.

## Overview

The app is a Vite + React SPA. Visitors browse listings and submit a viewing form. Staff (or a read-only demo user) sign in at `/login` and manage listings and inquiries on `/admin-dashboard`.

## Problem

A brochure site cannot stay in sync with real listings or capture leads. This UI talks to the Nexus Ireland API for those operations.

## Solution

Client-side routing, Axios calls to `/api`, JWT stored in `localStorage` for the admin session, and `vercel.json` rewrites so deep links work on Vercel.

## Features

- Home: hero filters (type, price band), featured grid, about, footer
- Property detail with image gallery and “schedule a viewing” modal
- Public inquiry submit (`POST /inquiry`)
- Admin login with demo vs admin roles
- Dashboard: list/search/filter properties, create/edit/delete (multipart image upload), inquiry list/delete
- Demo users see the dashboard but mutations are blocked in the UI and by the API

## Tech stack

- React 19, React Router 7
- Vite 7
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Axios, Framer Motion, Lucide React
- ESLint 9

## Architecture / flow

```
Browser
  Home / PropertyDetails  --public-->  GET /api/properties, GET /api/properties/:id, POST /api/inquiry
  /login                  ---------->  POST /api/auth/login
  App boot + dashboard    --Bearer-->  GET /api/auth/me, GET /api/inquiry, property CRUD
```

API base URL (`src/utils/api.js`):

1. `VITE_API_URL` + `/api` when that env var is set
2. `/api` in production builds if it is not set
3. `http://localhost:5000/api` in local `vite` dev if it is not set

On HTTP 401 the Axios interceptor clears `localStorage` and sends the browser to `/login`.

Routes:

| Path | Screen |
| --- | --- |
| `/` | Home |
| `/property/:id` | Property details |
| `/login` | Admin login |
| `/admin` | Redirects to `/login` |
| `/admin-dashboard` | Dashboard (JWT + role `admin` or `demo`, verified via `/auth/me`) |
| `/admin/dashboard` | Redirects to `/admin-dashboard` |

## Project structure

```
.
├── index.html
├── vite.config.js
├── vercel.json          # SPA fallback to index.html
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── components/      # Navbar, Hero, FeaturedGrid, PropertyCard, About, Footer, ScheduleViewingModal, ScrollToTop
│   ├── pages/           # Home, PropertyDetails, AdminLogin, AdminDashboard
│   └── utils/api.js
└── package.json
```

## Environment variables

Copy `.env.example` to `.env`. Vite only inlines variables prefixed with `VITE_`.

| Variable | Placeholder | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | `http://localhost:5000` | Backend origin **without** `/api`. The client appends `/api`. |

Do not put secrets in frontend env vars; they are visible in the built JS.

## Local development

```bash
npm install
cp .env.example .env
npm run dev
```

Scripts in `package.json`: `dev` (Vite), `build`, `lint`, `preview`.

The API must be running separately (default `http://localhost:5000`).

## Build

```bash
npm run build
npm run preview
```

Output directory: `dist/`.

## Deployment

`vercel.json` rewrites all paths to `index.html`. The GitHub repo homepage is https://nexu-ireland-frontend.vercel.app (verified). Set `VITE_API_URL` in the Vercel project to the backend origin.

## Backend

Separate repo: [nexu-ireland-backend](https://github.com/mohammadsaqib2064/nexu-ireland-backend)

## Live demo

https://nexu-ireland-frontend.vercel.app

The login page shows a disposable demo account (`demo@nexusireland.com` / `demo123`). That user is read-only and is intended for browsing the dashboard. It should not hold production data. Do not use it as a staff account.
