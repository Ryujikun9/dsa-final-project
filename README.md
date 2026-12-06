# Barangay DRRM Geospatial Platform

A monorepo for the Barangay Disaster Risk Reduction and Management (DRRM) Geospatial Platform, featuring a React + Vite frontend and a Spring Boot backend.

---

## Repository Structure

```text
.
├── backend/    # Spring Boot REST API
└── frontend/   # React + Vite geospatial client
```

---

## Getting Started

### Prerequisites

- **Node.js**: v20.19+ or v22.12+ and `npm` (required by Vite 8)
- **Java (JDK)**: JDK 17 or newer (the backend compiles for Java 17)
- **Database**: Optional for local startup; backend defaults to an H2 file database. Set PostgreSQL credentials to use the team's shared database.

---

### 1. Frontend Setup

1. **Navigate to the frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install the exact locked dependencies:**
   ```bash
   npm ci
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   The Vite development server proxies `/api` requests to the backend at `http://localhost:18081` by default. Set `WEATHER_BACKEND_URL` if the backend uses another address.

---

### 2. Backend Setup

1. **Navigate to the backend directory:**
   ```bash
   cd backend
   ```

2. **Optional local configuration:**
   ```bash
   cp .env.example .env
   ```
   The default configuration uses a local H2 database. Open-Meteo supplies current conditions and a 7-day forecast without an API key. Change `drrm.weather.latitude` and `drrm.weather.longitude` in `application.properties` to use another location.

3. **Run the Spring Boot application:**
   ```bash
   ./mvnw spring-boot:run
   ```
   *(On Windows Command Prompt, use `mvnw.cmd spring-boot:run`)*

### Weather refresh schedule

The backend fetches a weather snapshot when it starts and refreshes it every three hours while the backend process is running. The dashboard and weather report read the same cached snapshot from `GET /api/weather`; open pages check the backend every five minutes. The API includes the current observation time and the time the backend retrieved the forecast. Forecast rain percentages are Open-Meteo's daily peak precipitation probabilities; they are model estimates, not official warnings. Only the backend calls Open-Meteo.

The optional refresh endpoint is `POST /api/weather/refresh`. To use an external scheduler later, set `WEATHER_CRON_SECRET` on the backend and send the same value in the `X-Cron-Secret` header. The endpoint requires a deployed, reachable backend; an external scheduler cannot reach a backend running only on `localhost`.

### Start both services locally on Windows

From the repository root, run the launcher in PowerShell or Command Prompt:

```powershell
.\start-local-weather.cmd
```

The launcher opens separate backend and frontend windows, chooses available local ports, and prints the weather report URL. It uses an in-memory H2 database for the local session and leaves the repository's `.env` untouched. Keep both windows open while using the page.

---

## Git Rules

All team members must adhere to the following workflow rules:

1. **Never commit `.env` files**: Secret keys and database passwords must never be tracked in source control. Only commit `.env.example`.
2. **Always work on feature branches**: Create and work on a branch prefixed with your domain:
   - Frontend tasks: `fe/task-name` (e.g., `fe/map-view`)
   - Backend tasks: `be/task-name` (e.g., `be/incident-api`)
3. **Never push directly to `main` or `dev`**: All contributions must be submitted via a Pull Request (PR) for review and validation before merging.
