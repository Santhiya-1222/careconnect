# CareConnect

This project contains a small Express backend and a static frontend.

## Run locally (development)

1. Backend

```powershell
cd backend
npm install
# start with nodemon for auto-reloads
npx nodemon server.js
# or
npm start
```

2. Frontend

- The backend serves the frontend from `/frontend` by default; open `http://localhost:5000` in the browser after the backend is running.
- Alternatively, serve the `frontend` folder directly with `npx serve frontend`.

## Environment

Create `backend/.env` with at minimum:

```
PORT=5000
# Use Atlas or local Compass connection
MONGO_URI_COMPASS=mongodb://127.0.0.1:27017/careconnect
# or
# MONGO_URI=mongodb+srv://<user>:<pass>@cluster0.example.mongodb.net/mydb
```

## Notes for production

- Do NOT commit credentials to Git.
- Use a managed MongoDB Atlas user with network and IP whitelisting.
- Serve over HTTPS behind a reverse proxy.
