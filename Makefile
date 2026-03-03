.PHONY: up down clean-up backend frontend

up:
	./scripts/dev-up.sh

down:
	./scripts/dev-down.sh

clean-up:
	./scripts/dev-down.sh
	docker compose up --build -d

backend:
	./scripts/run-backend-local.sh

frontend:
	./scripts/run-frontend-local.sh
