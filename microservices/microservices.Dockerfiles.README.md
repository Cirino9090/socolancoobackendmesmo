This directory contains Dockerfiles for each microservice in the project.

Files created:
- `auth-service/Dockerfile` (already present)
- `user-service/Dockerfile` (already present)
- `eletro-service/Dockerfile`
- `media-service/Dockerfile`
- `review-service/Dockerfile`

Notes:
- Dockerfiles use a multi-stage build: install dependencies, build with `npm run build`, then create a lightweight production image.
- Ensure each service has a `build` script that compiles TypeScript to `dist` and a `start` script that runs the built code (e.g. `node dist/index.js`).
- The `media-service` Dockerfile copies the `uploads/` folder so existing uploaded images are preserved when building. For production, consider mounting a persistent volume instead.

Next steps:
- Add a top-level `docker-compose.yml` to orchestrate services, MySQL, Redis, and an Nginx reverse proxy.
- Verify each `package.json` has correct `build` and `start` scripts.
