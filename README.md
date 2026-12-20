# Strix ERP — Inventory & Stock Management

Inventory Management ERP built with a clean, scalable **separated monorepo** architecture, combining **Python (FastAPI)** on the backend and **React Native (Expo + TypeScript)** cross-platform (Web & Mobile) on the frontend.

---

## Project Structure

```text
.
├── backend/       # Python REST API (FastAPI, Pydantic v2, Hexagonal Architecture)
├── frontend/      # React Native App (Expo + TypeScript, modular i18n, Aurora UI + Bento Box)
├── docs/          # Knowledge base (architecture, conventions, design system, business rules)
├── dev.sh         # Unified script to run Backend and Frontend together
└── .gitignore     # Security rules and ignored files
```

---

## Tech Stack

- **Backend:** Python 3.9+, FastAPI, Pydantic v2, PyMongo (MongoDB Atlas / local) with in-memory fallback, Argon2 (`argon2-cffi`), JWT (`PyJWT`), and `correlation_id` middleware across all logs and HTTP responses.
- **Frontend:** React Native (Expo SDK 52), TypeScript (`strict`), `i18next` / `react-i18next` (`pt-BR` and `en-US` split by feature), `react-native-svg`, `expo-linear-gradient`.
- **Design System:** Bento Box with rounded corners (`24px`–`28px`), pastel Aurora UI background, and pill-shaped navigation controls.

---

## Prerequisites

- **Python** 3.9+
- **Node.js** 20+ and `npm`

---

## Initial Setup (First Run)

### 1. Backend

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env.local  # If not created yet
```

### 2. Frontend

```bash
cd frontend
npm install
cp .env.example .env.local  # If not created yet
```

### 3. Seed MongoDB (Optional)

If `MONGODB_URI` is configured in `.env.local`, populate initial sample data with:

```bash
cd backend
.venv/bin/python seed_db.py --reset
```

---

## Quick Start (`dev.sh`)

From the repository root, run:

```bash
# Start Backend (port 8000) + Frontend Expo Web
./dev.sh

# Or start Expo in Mobile mode (QR Code / Simulator)
./dev.sh --mobile
```

Press `Ctrl+C` to gracefully stop both servers.

### Useful Local Endpoints

- **Healthcheck:** `http://localhost:8000/api/v1/health`
- **Swagger Docs:** `http://localhost:8000/api/v1/docs`

### Local Credentials

- Configured via `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `backend/.env.local` *(never use development credentials in production)*.

---

## Documentation (`/docs`)

- [System Architecture](docs/architecture.md)
- [Code Conventions & Standards](docs/conventions.md)
- [Design System (Aurora UI + Bento Box)](docs/design_system.md)
- [ERP Business Rules](docs/business_rules.md)
- [Detailed Setup Guide](docs/setup_guide.md)

---

## License

This project is licensed under the [MIT License](LICENSE).
