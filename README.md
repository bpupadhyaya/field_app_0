# Field App

Field App is a full-stack asset and employee operations application.

- Backend: Java 25, Spring Boot, Spring Security, JPA
- Frontend: React + TypeScript + Vite
- Database: PostgreSQL
- Deployment: Docker Compose and Kubernetes manifests

## Features

- JWT authentication
- Role-based access control
- Employee management (create, list, search)
- Equipment management (create, list, search)
- Access administration (role permissions)
- User administration

## Repository Structure

- `backend/`: Spring Boot API
- `frontend/`: React web client
- `k8s/`: Kubernetes manifests
- `scripts/`: helper scripts for local and k8s deploy

## Quick Start (Docker)

```bash
cd /Users/bhimupadhyaya/coding_common/misc/field_app_0
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
docker compose up --build
```

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8081/api`
- Health endpoint: `http://localhost:8081/api/health`

Default admin credentials:
- username: `admin`
- password: `admin123`

## Local Development

Backend:
```bash
cd backend
./mvnw spring-boot:run
```

Frontend:
```bash
cd frontend
npm install
npm run dev
```

## Common Commands

- `make up`: start local Docker stack
- `make down`: stop local Docker stack
- `make backend`: run backend locally
- `make frontend`: run frontend locally

## Contributing and Community

- Read [CONTRIBUTING.md](CONTRIBUTING.md) before opening pull requests.
- Please follow [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- Report vulnerabilities via [SECURITY.md](SECURITY.md).

## License

This project is licensed under the MIT License. See [LICENSE](LICENSE).
