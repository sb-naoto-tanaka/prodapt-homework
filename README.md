# Doctor SaaS

This Repository is for "ClnilQ Assessment 1"

## Overview

This web application provides doctors with tools to:

- Manage their weekly availability
- Configure blocked periods for holidays or breaks
- Handle appointment scheduling
- View and manage patient appointments

Also, patients can do below:

- Check doctor's availability and book appointment

The platform consists of:

- **Backend API**: RESTful API built with FastAPI and Python
- **Doctor SaaS UI**: Web interface for doctors built with Next.js
- **Site UI**: Public website built with Next.js
- **testing**: API test using Bruno, and E2E tests using playwright

## Getting Started

### Prerequisites

- **Frontend**: Node.js 24.0+, pnpm 10.14+
- **Backend**: Python 3.12+, uv 0.8+
- **Infrastructure**: Podman 4.44+

### Quick Start with Docker Compose

1. Clone the repository and navigate to the project root

2. Start all services:

   ```bash
   podman-compose up -d --build
   ```

3. DB migration

   ```bash
   cd backend
   uv run alembic upgrade head
   ```

4. Access the applications:
   - **Doctor SaaS UI**: [http://localhost:3000](http://localhost:3000)
   - **Site UI**: [http://localhost:3001](http://localhost:3001)
   - **Backend API**: [http://localhost:8010/docs](http://localhost:8010/docs)

### Refresh DB & Restart

```bash
podman-compose down -v
cd backend
uv run alembic upgrade head
podman-compose up -d --build
```

## Run E2E Test

You can run E2E test of Playwright

```sh
bash run_e2e.sh
```

※ The test case is only main scinario

## Run API Test

You can run API test of Bruno (Postman like API client tool)

```sh
cd backend
bash run_api_test.sh
```

※ The test case is only main scinario

---

## Development Workflow

### Testing

- **API Tests**: Bruno collections in `bruno/` directory
- **E2E Tests**: Playwright collection in `e2e/` directory

### Database

- **Migrations**: `uv run alembic revision --autogenerate -m "message"`
- **Apply Migrations**: `uv run alembic upgrade head`

## API Endpoints

The backend provides RESTful APIs for:

- **Authentication**: Login/logout functionality
- **Doctors**: Doctor profile management
- **Appointments**: Appointment scheduling and management
- **Availability**: Doctor availability settings
- **Availability Slots**: Time slot management
- **Blocked Periods**: Holiday and break management

View the complete API documentation at [http://localhost:8010/docs](http://localhost:8010/docs) when the backend is running.