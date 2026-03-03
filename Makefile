.PHONY: up down backend frontend

up:
	./scripts/dev-up.sh

down:
	./scripts/dev-down.sh

backend:
	./scripts/run-backend-local.sh

frontend:
	./scripts/run-frontend-local.sh
