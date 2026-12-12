# Radar Frontend

This is the official frontend repository for **Radar**.

https://github.com/user-attachments/assets/bdac56c2-bb41-4f07-a31e-e7c89a2a81b4

To run Radar, including the scanner and its services, use the [Docker orchestrator](https://github.com/radar-asm/radar), which launches the full stack with Docker Compose.

![Docker Pulls](https://img.shields.io/docker/pulls/chmod351/radar-frontend)
![Docker Image Version](https://img.shields.io/docker/v/chmod351/radar-frontend?sort=semver)
<img src="https://img.shields.io/github/license/Chmod351/radar-service" alt="License">

## env
``
NEXT_PUBLIC_API_URL=
RADAR_API_URL=
JWT_SECRET=
NODE_ENV=production
VERCEL=1
``

## TEST

```bash
bunx playwright install chromium
E2E_OWNER_EMAIL=... E2E_OWNER_PASSWORD=... \
E2E_VIEWER_EMAIL=... E2E_VIEWER_PASSWORD=... \
bun run test:e2e
```
