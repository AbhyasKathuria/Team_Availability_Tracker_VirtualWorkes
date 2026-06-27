# Team Availability Tracker — VirtualWorks Lab Task 4

Real-time team availability dashboard with toggle-based status updates synced to SQLite.

## Tech Stack
| Layer    | Technology                     |
|----------|-------------------------------|
| Frontend | React 18 + Vite + Lucide Icons |
| Backend  | FastAPI (Python)               |
| Database | SQLite (SQLAlchemy ORM)        |

## Features
- **Availability toggle** — flip the switch, boolean instantly updates in DB and reflects on UI
- **Optimistic updates** — UI updates immediately, reverts on failure
- **Auto-seeded** — 8 realistic team members pre-loaded on first run
- **Grouped by department** — cards organized under department headers with availability ratio
- **Stats bar** — total, available, unavailable, availability percentage
- **Availability progress bar** — visual team health indicator
- **Search** — filter by name, role, or email
- **Filter** — All / Available / Unavailable + department filter
- **Status notes** — set a note per member (e.g. "In a meeting")
- **Add member** — form with live avatar preview, color picker, timezone selector
- **Delete member** — with confirmation modal
- **Auto-refresh** — polls every 30 seconds (simulates real-time sync)
- **Color-coded avatars** — 7 color options per member

## Quick Start
Double-click `start.bat`

Or manually:
```bash
# Backend
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000

# Frontend (new terminal)
cd frontend
npm install
npm run dev
```

Open: http://localhost:5173
API Docs: http://localhost:8000/docs

## API Endpoints
| Method | Endpoint                          | Description               |
|--------|-----------------------------------|---------------------------|
| GET    | /members                          | List all members          |
| POST   | /members                          | Add new member            |
| PATCH  | /members/{id}/availability        | Toggle availability       |
| PATCH  | /members/{id}                     | Update member details     |
| DELETE | /members/{id}                     | Remove member             |
| GET    | /stats                            | Dashboard stats           |
| GET    | /health                           | Health check              |
