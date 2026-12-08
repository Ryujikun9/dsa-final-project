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

## How to Run It

### First time only

1. **Install:** [Git](https://git-scm.com), [Node.js LTS](https://nodejs.org), [Java JDK 25+](https://adoptium.net), [PostgreSQL 17](https://www.postgresql.org/download/) (remember the password you set).
2. **Create the database:** open **pgAdmin** → right-click **Databases** → **Create → Database** → name it `barangay_drrm` → **Save**.
3. **Get the code:**
   ```bash
   git clone https://github.com/rhovienne14/dsa-final-project.git
   cd dsa-final-project
   git checkout demographics
   ```
4. **Make the settings file:** copy `backend/.env.example` to `backend/.env` and fill it in:
   ```
   DB_URL=jdbc:postgresql://localhost:5432/barangay_drrm
   DB_USERNAME=postgres
   DB_PASSWORD=your-postgres-password
   ADMIN_USERNAME=admin
   ADMIN_PASSWORD=your-admin-password
   ```
   *(The admin password needs at least 8 characters. Never commit `.env`.)*

### Every time: start the app (pick one)

- **VS Code / Antigravity / Cursor:** open the project folder and press **Ctrl + Shift + B** (or **Terminal → Run Task… → Run app**).
- **Any other IDE or no IDE:** double-click **`start-app.cmd`**, or run it in a terminal.
- **By hand:** run `scripts\backend.cmd` in one terminal and `scripts\frontend.cmd` in another.

Then open **http://localhost:5173**. To edit records, open **http://localhost:5173/admin/dashboard**, click a population card → **Edit records** → sign in with your admin username and password.

The scripts find Java and Node by themselves and install the frontend packages when needed. To stop the app, close the terminals (or press **Ctrl + C**).

---

## Git Rules

All team members must adhere to the following workflow rules:

1. **Never commit `.env` files**: Secret keys and database passwords must never be tracked in source control. Only commit `.env.example`.
2. **Always work on feature branches**: Create and work on a branch prefixed with your domain:
   - Frontend tasks: `fe/task-name` (e.g., `fe/map-view`)
   - Backend tasks: `be/task-name` (e.g., `be/incident-api`)
3. **Never push directly to `main` or `dev`**: All contributions must be submitted via a Pull Request (PR) for review and validation before merging.
