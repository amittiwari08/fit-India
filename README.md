# 🏃 Fit India (FitTrack)

A wellness app to log meals and workouts, follow yoga sessions and keep a weekly food budget, with a friendly in-app buddy called Oye.

Each person has their own account, and everything they log is saved in a database.

## ✨ Features

- 🍽️ **Food log:** record what you eat and see the day's calories
- 🏋️ **Activity log:** track workouts
- 🥗 **Meal ideas:** suggestions based on your goal and diet (vegetarian, vegan, eggetarian or non-veg)
- 🧘 **Yoga:** guided sessions with a pose timer, added to your activity log when you finish
- 💰 **Food budget:** set a weekly budget and track meal spending
- 📊 **Dashboard:** calorie charts, streaks and simple insights
- 💬 **Oye:** rule-based greetings and reminders that use your name

## 🛠️ Tech stack

| Part | Built with |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Charts | Recharts |
| Backend | Node.js, Express 5, Zod |
| Database | SQLite (built into Node.js) |
| Sign-in | scrypt password hashes, HTTP-only session cookies |

## 🚀 Run it

You need Node.js 22.13 or newer. There is no database to install.

```bash
git clone https://github.com/amittiwari08/fit-India.git
cd fit-India
npm run setup
npm run dev
```

Open http://localhost:8080. The API runs on port 5000, and the database file is created at `backend/data/fit-india.db`.

| Command | What it does |
|---|---|
| `npm run setup` | Installs everything |
| `npm run dev` | Runs the API and the frontend, reloading on changes |
| `npm test` | Runs the backend and frontend tests |
| `npm run build` | Builds the frontend |
| `npm start` | Serves the built app and the API together on port 5000 |

## 🌍 Deploy

Run it as one Node.js service, on a host with a persistent disk:

- Build: `npm run setup && npm run build`
- Start: `npm start`
- Set `COOKIE_SECURE=true`, and `TRUST_PROXY=1` if the host puts a proxy in front
- Point `DATABASE_PATH` at the persistent disk

All settings are listed in `backend/.env.example`.

## 🔌 API

Every route starts with `/api`. All except sign-up, sign-in, sign-out and health need a session.

| Route | Methods |
|---|---|
| `/auth/register`, `/auth/login`, `/auth/logout` | POST |
| `/me` | GET, PATCH |
| `/foods`, `/activities`, `/expenses` | GET, POST |
| `/foods/:id`, `/activities/:id`, `/expenses/:id` | DELETE |
| `/health` | GET |
