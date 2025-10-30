podman-compose down -v
podman-compose up -d

cd backend
uv run alembic upgrade head

cd ..
npx playwright test e2e/main_scinario.spec.ts --headed