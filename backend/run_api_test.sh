cd $(dirname "$0")/..
podman-compose down -v
podman-compose up -d

cd backend
uv run alembic upgrade head

cd bruno
bru run auth/login.bru doctors/ availability/ availability-slots/ blocked-periods/ appointments/get-appointments-public.bru appointments/create-appointment.bru appointments/get-doctor-appointments-unauthorized.bru appointments/create-appointment-missing-doctor-id.bru appointments/create-appointment-invalid-email.bru appointments/update-appointment.bru appointments/patch-appointment-status.bru appointments/update-appointment-not-found.bru --env Local