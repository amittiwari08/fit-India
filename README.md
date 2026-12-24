# 🏃 Fit India (FitTrack)

A wellness app to log meals and workouts, follow yoga sessions and keep a weekly food budget, with a friendly in-app buddy called Oye.

> **Status:** working prototype. Data and sign-in are simulated in the browser with local storage, so use sample details only.

## ✨ Features

- 🍽️ **Food log:** record what you eat and see the day's calories
- 🏋️ **Activity log:** track workouts
- 🥗 **Meal ideas:** suggestions based on your goal and diet (vegetarian, vegan, eggetarian or non-veg)
- 🧘 **Yoga:** sessions picked for the time of day
- 💰 **Food budget:** set a weekly budget and track meal spending
- 📊 **Dashboard:** calorie charts, streaks and simple insights
- 💬 **Oye:** rule-based greetings and reminders that use your name

## 🛠️ Tech stack

| Part | Built with |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| Styling | Tailwind CSS, shadcn/ui |
| Charts | Recharts |
| Backend starter | Node.js, Express |

## 🚀 Run it

```bash
git clone https://github.com/amittiwari08/fit-India.git
cd fit-India/pretty-face-transplant-main
npm install
npm run dev
```

Open http://localhost:8080.

The frontend does not need the `backend` folder. It holds an early Express demo that keeps users and plain-text passwords in memory, so don't deploy it as it is.

## 🗺️ Next steps

- Connect the frontend to a real API and database
- Add secure sign-in with hashed passwords
