#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."
cp -n backend/.env.example backend/.env || true
cp -n frontend/.env.example frontend/.env || true
docker compose up --build
