# Construction · Architecture and API contracts

```mermaid
flowchart LR
    Browser["Browser · cookies and UI"] -->|Same-origin auth requests| Next["Next.js · route handlers"]
    Next -->|JSON or bearer JWT| Spring["Spring Boot · auth and resource server"]
    Catalog["Next.js · course server components"] -->|Bearer JWT| Demo["DemoController"]
    Demo -->|Plain text| Catalog
    Spring -->|User and refresh state via JPA| DB[(SQL database)]
    Spring -->|Signing keys| Google[Google JWKS]
    Spring -->|Code exchange and verified email| Github[GitHub]
    Prometheus -->|Scrape actuator| Spring
```

### Browser and API contracts

All paths in the Spring column start with `/api/v1`. Next.js uses its server-side `BACKEND_API_URL`, defaulting to `http://localhost:8080`, with an eight-second request timeout. Auth handlers translate upstream errors for the UI and can return 503 for an unreachable backend.

| Caller or Next.js path | Spring method and suffix | Data and result |
| --- | --- | --- |
| POST /api/auth/register | POST /auth/register, then POST /auth/login | Name, email and password. The first call returns 201. A successful second call provides tokens. |
| POST /api/auth/login | POST /auth/login | Email and password yield an access JWT, opaque refresh token, lifetimes and roles. Next.js sends identity data and sets cookies. |
| POST /api/auth/google | POST /auth/oauth/google | Google ID credential. Spring verifies signature, issuer, audience and verified email. |
| GET /api/auth/github/start and callback | POST /auth/oauth/github | Next.js creates and checks state. Spring exchanges the authorization code and reads the GitHub profile and verified email. |
| GET /api/auth/me | GET /me | Access JWT becomes a bearer header. JWT claims supply userId, email, roles and sessionId. |
| Profile handler fallback | POST /auth/refresh, then GET /me | Next.js submits the refresh token, retries the profile request and sets replacement cookies on success. |
| POST /api/auth/logout | POST /auth/logout | Spring revokes the matching refresh session. The Next.js handler expires the local cookies and returns 204. |

### Storage and lifetime

One `users` record has a collection of roles and can own many `refresh_sessions`. One session can own many `refresh_tokens` across rotations. Password registration stores a BCrypt hash. Only the SHA-256 hash of each refresh token is persisted. The raw value travels back to Next.js in the auth response. The browser stores `lms_access` and `lms_refresh` with HttpOnly, SameSite=Lax and path /, plus Secure in production.

The configured access lifetime is 900 seconds. A refresh session lasts 604800 seconds from creation. Rotation locks the session, marks the presented token used and issues a replacement within the original expiry. Reusing a consumed token revokes the session. Logout prevents further renewal. Spring validates access JWTs independently of the refresh-session row, so an already-issued access JWT can survive logout until expiry.

### Role and course behavior

Spring maps the JWT roles claim to authorities prefixed with ROLE_. A missing or invalid access token yields 401. An authenticated caller missing the required role receives 403.

| Spring endpoint under /api/v1 | Allowed role | Current result |
| --- | --- | --- |
| GET /admin/dashboard, /instructor/dashboard, /trainee/dashboard | Matching role | Welcome text |
| GET /courses | ADMIN, INSTRUCTOR, TRAINEE | Plain-text list message |
| POST /courses | INSTRUCTOR | Creation message |
| DELETE /courses/{id} | ADMIN | Deletion message containing the ID |
| POST /courses/{id}/enroll | TRAINEE | Enrollment message containing the ID |

These calls end in [DemoController](../src/main/java/in/iamandroid/lms/controller/DemoController.java). The Course entity and repository exist, but the handlers perform no course reads, writes or enrollments. The frontend expects JSON and falls back to an empty array for the catalog and null for failed detail reads. The direct course service uses the access cookie only. Token rotation belongs to the profile handler.

Implementation references include [Spring Security](../src/main/java/in/iamandroid/lms/config/SecurityConfig.java), [refresh rotation](../src/main/java/in/iamandroid/lms/service/RefreshTokenService.java), [cookie handling](../../lms_frontend/lib/auth.ts) and [the profile handler](../../lms_frontend/app/api/auth/me/route.ts).
