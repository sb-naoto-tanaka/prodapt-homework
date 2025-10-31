# Doctor SaaS - Backend API

## Getting Started

### Prerequisites

- Python 3.12+
- uv 0.8+

### Installation

1. Install dependencies:

   ```bash
   cd backend
   uv sync
   ```

2. Set up environment variables:

   ```bash
   cd app
   cp .env.example .env
   ```

3. Run database migrations:

   ```bash
   cd ..
   uv run alembic upgrade head
   ```

4. Start the development server:

   ```bash
   cd app
   uv run python main.py
   ```

5. Open [http://localhost:8010/docs](http://localhost:8010/docs) in your browser


## Tech Stack

- **Language**: Python 3.12+
- **Package Manager**: uv 0.8+
- **Framework**: FastAPI 0.115+
- **ASGI Server**: uvicorn 0.30+
- **ORM**: SQLAlchemy 2.0+
- **Migration**: Alembic 1.13+
- **Validation**: Pydantic 2.8+
- **Formatter/Linter**: ruff 0.12.8+
- **API Testing**: Bruno

## Project Structure

This project use Layered Architecture (Controller - Service - Repository)

```plaintext
backend/
└── app/
    ├── main.py              # FastAPI application entry point
    ├── lib/                 # Common libraries and utilities
    │   ├── auth.py          # Authentication utilities
    │   └── database.py      # Database connection and session management
    ├── models/              # Domain models (Entities)
    │   ├── doctor.py        # Doctor model
    │   ├── appointment.py   # Appointment model
    │   ├── availability_slot.py  # Availability slot model
    │   └── blocked_period.py     # Blocked period model
    ├── repositories/        # Data access layer
    │   ├── doctor_repository.py
    │   ├── appointment_repository.py
    │   ├── availability_slot_repository.py
    │   └── blocked_period_repository.py
    ├── routers/             # API endpoint definitions
    │   ├── auth_router.py
    │   ├── doctor_router.py
    │   ├── appointment_router.py
    │   ├── availability_router.py
    │   ├── availability_slots_router.py
    │   └── blocked_periods_router.py
    ├── schemas/             # Request/Response schemas (DTOs)
    │   ├── auth_schema.py
    │   └── doctor_schema.py
    └── services/            # Business logic layer
        ├── auth_service.py
        ├── doctor_service.py
        ├── appointment_service.py
        ├── availability_service.py
        ├── availability_slot_service.py
        └── blocked_period_service.py
```
