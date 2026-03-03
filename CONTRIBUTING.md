# Contributing Guide

Thanks for contributing to Field App.

## Development Setup

1. Fork and clone the repository.
2. Create local env files:
   - `cp backend/.env.example backend/.env`
   - `cp frontend/.env.example frontend/.env`
3. Start with Docker: `make up`
4. Stop stack: `make down`

## Branching

- Create a feature branch from `main`.
- Keep pull requests focused and small.
- Rebase on top of the latest `main` before opening a PR.

## Code Style

- Backend: Java + Spring conventions.
- Frontend: TypeScript + React conventions.
- Keep functions and components focused.
- Prefer descriptive names over abbreviations.

## Commit Messages

Use clear, imperative commit messages.

Examples:
- `feat: add equipment status filter`
- `fix: handle missing token in auth context`
- `docs: update local setup instructions`

## Pull Request Checklist

- [ ] Code builds locally
- [ ] Tests pass locally
- [ ] No secrets or private data included
- [ ] README/docs updated if behavior changed
- [ ] PR description explains what and why

## Reporting Bugs

Use the bug report template and include:
- Steps to reproduce
- Expected behavior
- Actual behavior
- Logs/screenshots when relevant
