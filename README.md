# LearnGap

LearnGap is a starter monorepo for an AI-based lecture content assessment and learning gap detection system. This first foundation includes a React + Vite + JavaScript frontend, a FastAPI backend, Tailwind CSS, a PostgreSQL-ready configuration, and initial JWT settings. It does not yet implement AI, database access, or authentication flows.

## Requirements

- Node.js 20.19+ (or 22.12+) and npm
- Python 3.10+
- PostgreSQL for later database-backed development (the current health endpoint does not require a running database)

## Run the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite, usually `http://localhost:5173`.

## Run the backend

In a second terminal:

```powershell
cd backend
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload
```

The API runs at `http://127.0.0.1:8000`. Interactive API documentation is at `http://127.0.0.1:8000/docs`; the health endpoint is `/api/health`.

The Vite development server proxies `/api` requests to the backend. The landing page displays the API connection state in its footer. Configure local backend settings in `backend/.env`; never commit secrets.

## Project structure

```text
LearnGap/
├── frontend/
│   ├── src/
│   │   ├── components/  # Shared interface components
│   │   ├── pages/       # Landing, login, and registration screens
│   │   ├── services/    # Frontend API client
│   │   ├── App.jsx      # Routes and application startup state
│   │   └── styles.css   # Tailwind import and shared visual styles
│   ├── index.html
│   └── vite.config.js   # Tailwind plugin and local API proxy
└── backend/
    ├── app/
    │   ├── api/         # HTTP routes
    │   ├── core/        # Environment-backed configuration
    │   ├── db/          # Database integration point
    │   ├── models/      # Database models integration point
    │   ├── schemas/     # Request and response schemas
    │   └── main.py      # FastAPI application
    ├── .env.example
    └── requirements.txt
```

## Foundation choices

- Frontend and backend are independently installable and run as separate apps.
- Tailwind CSS 4 is connected through its official Vite plugin; shared page styling lives in `src/styles.css`.
- PostgreSQL URL and JWT settings are read from environment variables, ready for later implementation without adding unused auth or database behavior now.
- Login and registration are responsive UI layouts only. Their submit handlers are placeholders until API authentication is implemented.
