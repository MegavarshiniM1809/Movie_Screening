# Movie Screening Submission & Scheduling

A full-stack app for managing movie submissions and screening schedules.

## Stack
- Frontend: React (Vite), React Router, Axios, Bootstrap (CDN)
- Backend: Node.js, Express, Mongoose (MongoDB)

## Quick Start

### Prereqs
- Node.js 18+
- MongoDB (Atlas or local)

### Backend
1. Copy `server/.env.example` to `server/.env` and set values.
2. Install deps and start server:
```
cd server
npm install
npm run dev
```
Server runs at http://localhost:5000

### Frontend
1. Copy `client/.env.example` to `client/.env` (adjust `VITE_API_URL` if needed).
2. Install deps and start client:
```
cd client
npm install
npm run dev
```
Vite dev server will print a local URL, typically http://localhost:5173

## Env
- `server/.env`
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/movie_screening
CORS_ORIGIN=http://localhost:5173
```
- `client/.env`
```
VITE_API_URL=http://localhost:5000
```

## Scripts
- `server`: `npm run dev` starts nodemon with hot reload.
- `client`: `npm run dev` starts Vite.

## Features
- Movie submission
- Admin scheduling (CRUD screenings)
- Public schedule with filters
- Optional bookings and auth (scaffolding ready)

## Project Structure
```
server/
  src/
    controllers/
    models/
    routes/
    middleware/
    server.js
    db.js
client/
  src/
    pages/
    components/
    App.jsx
    main.jsx
```
