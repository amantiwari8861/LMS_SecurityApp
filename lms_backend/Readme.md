# LMS Backend

Spring Boot API for the LMS, running with PostgreSQL (pgvector), Prometheus and Grafana.

## Run everything with Docker

Prerequisites: Docker Desktop and a local `.env.docker`.

1. Create the local env file from `.env.docker.example` and set
   `POSTGRES_PASSWORD`. It must match the password the database volume was
   initialized with; changing it later does not change an existing database.

2. `JWT_SECRET` is read from your Windows environment variables (Machine or
   User scope), not from `.env.docker`. It must be standard Base64 and at
   least 32 bytes once decoded. Open a new terminal after setting it.

   Compose uses the `JWT_SECRET` of the shell that runs it, so a stale value
   exported in that shell overrides the Windows setting. Check it with:

   ```powershell
   [Environment]::GetEnvironmentVariable('JWT_SECRET','Machine')
   ```

3. Make sure nothing else is using port `8080` (for example, stop the
   IDE-run backend first).

4. Build and start the stack:

   ```powershell
   docker compose --env-file .env.docker up -d --build
   ```

5. Open:

   | Service    | URL                                   |
   | ---------- | ------------------------------------- |
   | API        | http://localhost:8080                 |
   | Health     | http://localhost:8080/actuator/health |
   | Metrics    | http://localhost:8080/actuator/prometheus |
   | Prometheus | http://localhost:9090                 |
   | Grafana    | http://localhost:3000                 |
   | PostgreSQL | `localhost:5433`                      |

The API connects to PostgreSQL at `postgres:5432` inside the compose network,
and Prometheus scrapes `lms-backend:8080/actuator/prometheus`.

## Services

| Service      | Container name | Image                     | Port |
| ------------ | -------------- | ------------------------- | ---- |
| `lms-backend`| `lms-backend`  | built from `Dockerfile`   | 8080 |
| `postgres`   | `postgres`     | `pgvector/pgvector:pg17`  | 5433 |
| `prometheus` | `prometheus`   | `prom/prometheus:latest`  | 9090 |
| `grafana`    | `grafana`      | `grafana/grafana:latest`  | 3000 |

For a fresh database, enable pgvector once:

```sql
CREATE EXTENSION IF NOT EXISTS vector;
```

## Useful commands

```powershell
docker compose --env-file .env.docker logs -f lms-backend
docker compose --env-file .env.docker ps
docker compose --env-file .env.docker down
docker exec -it postgres psql -U root -d lms_db
```
