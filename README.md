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
   The default configuration uses a local H2 database. Create an OpenWeather account and copy its API key into `backend/.env` as `OPENWEATHER_API_KEY=...`; keep that file untracked. The free API plan provides current conditions and a five-day forecast in three-hour intervals. Change `drrm.weather.latitude`, `drrm.weather.longitude`, and `drrm.weather.display-name` in `application.properties` to use another location.

3. **Run the Spring Boot application:**
   ```bash
   ./mvnw spring-boot:run
   ```
   *(On Windows Command Prompt, use `mvnw.cmd spring-boot:run`)*

### Weather refresh schedule

The backend fetches current conditions and a five-day, three-hour forecast from OpenWeather when it starts, then checks every five minutes whether a refresh is needed. It retries every five minutes while no successful report is available and refreshes a successful snapshot once it is three hours old. The daily maximum UV index is fetched separately from Open-Meteo's free, non-commercial forecast API; attribution is shown in the weather report. The dashboard and weather report read the same cached snapshot from `GET /api/weather`; open pages check the backend every five minutes. Daily high/low values are derived from OpenWeather's three-hour temperature points. The daily condition is the most common condition across that day's forecast periods (ties use the period nearest noon); rain chance remains the highest probability among those periods, not the chance of rain all day or an official PAGASA warning. Only the backend calls weather providers; the OpenWeather API key must stay in the ignored `backend/.env` file. Three provider calls per successful refresh is about 720 calls per month at the three-hour schedule (480 OpenWeather, 240 Open-Meteo).

The optional refresh endpoint is `POST /api/weather/refresh`. To use an external scheduler later, set `WEATHER_CRON_SECRET` on the backend and send the same value in the `X-Cron-Secret` header. The endpoint requires a deployed, reachable backend; an external scheduler cannot reach a backend running only on `localhost`.

### Shared hosted weather site (Render)

The repository includes a Render Blueprint and a Dockerfile that build the frontend into the Spring Boot app, so the dashboard and `/api` share one hosted URL. To deploy it, connect the `Seffeu/dsa-final-project` GitHub repository to Render and create the service from `render.yaml`. Enter a newly rotated OpenWeather key as the `OPENWEATHER_API_KEY` secret when Render prompts for it; do not add the key to GitHub. Teammates can then use the hosted URL without configuring a key or running a local backend.

The free Render service sleeps after 15 minutes without incoming traffic and can take about a minute to wake. Its in-process three-hour refresh schedule only runs while the service is awake, and the in-memory weather snapshot is fetched again after a restart. Use an always-on hosting plan or an external scheduler that calls the deployed refresh endpoint if the service must refresh on schedule while idle.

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
