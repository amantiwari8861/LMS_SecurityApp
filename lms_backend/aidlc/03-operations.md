# Operations · Run and verify

### Run the backend and frontend together

1. In `lms_backend`, use [the Compose example](../.env.docker.example) to prepare a local `.env.docker` with the variables referenced by [compose.yml](../compose.yml). In the environment used to run Compose, set JWT_SECRET to a Base64-encoded key of at least 32 decoded bytes. Configure the provider credentials if testing social sign-in.
2. Start the backend stack with `docker compose --env-file .env.docker up --build -d`. Spring listens on localhost:8080. PostgreSQL is available on host port 5433, Prometheus on 9090 and Grafana on 3000. The configured Prometheus job scrapes /actuator/prometheus every 15 seconds.
3. In `lms_frontend`, run `npm ci`, then `npm run dev`. Open http://localhost:3001. This port leaves 3000 available to Grafana. Set BACKEND_API_URL if Spring runs at a different address. When testing provider sign-in, use the actual frontend origin and GitHub callback URL in the provider configuration.
4. Stop the backend stack with `docker compose --env-file .env.docker down`.

For a JVM run, the Maven project targets Java 25. The default prod profile uses PostgreSQL. The dev profile uses MySQL. See the [prod](../src/main/resources/application-prod.properties) and [dev](../src/main/resources/application-dev.properties) properties for their connection settings.

### Verification guide

| Action | Expected observation |
| --- | --- |
| Open /dashboard in a fresh browser session | Redirect to /login with the requested destination in the next parameter. |
| Register a fresh email | The register response sets two HttpOnly cookies. GET /api/auth/me returns the trainee identity. A repeat registration returns 409. |
| Sign in with an incorrect password | The login handler returns 401 and the form displays an error. |
| Remove only the access cookie, then request GET /api/auth/me | A valid refresh cookie allows the handler to rotate tokens, retrieve identity and set both cookies again. |
| Open /courses while signed in | A successful demo response from Spring still produces an empty catalog. |
| Sign out, then revisit /dashboard | The cookies expire and the proxy redirects to login. |
| Open localhost:9090/targets after stack startup | The lms-backend scrape target should become UP. |

The [Postman collection](../postman/LMS-Security-API.postman_collection.json) and [local environment](../postman/LMS-Security-Local.postman_environment.json) exercise the Spring API directly. Browser checks above also exercise Next.js cookie handling. For the existing Spring context-load test, run `.\mvnw.cmd test` from the backend directory with the database and profile configuration available.

### Keeping the diagrams current

When a route changes, compare the Next.js caller with the Spring mapping, response type, role annotation and repository call. Update the contract table and the corresponding exchange in [flows.js](flow/flows.js). Open the explorer and step through the changed sequence. A course persistence implementation should update both the catalog scenario and the empty-state verification expectation.
