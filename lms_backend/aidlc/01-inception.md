# Inception · Scope and user journeys

The learner uses the Next.js application in `lms_frontend`. Its server calls the Spring Boot application in `lms_backend`. A successful identity check gives the learner an LMS session. The catalog currently demonstrates access control and empty-state behavior.

| Journey | Observable outcome | Implementation entry point |
| --- | --- | --- |
| Create an account | Registration creates an enabled trainee. Next.js performs a separate login and sets cookies on success. A failed login response after creation directs the learner to sign in. | [Registration handler](../../lms_frontend/app/api/auth/register/route.ts) |
| Sign in with a password | Valid credentials open a session. Invalid credentials produce 401. | [Login handler](../../lms_frontend/app/api/auth/login/route.ts) |
| Use a provider | A verified provider email resolves to an existing enabled account or a newly created trainee. Both providers use the LMS token service. | [OAuthService](../src/main/java/in/iamandroid/lms/service/OAuthService.java) |
| Open a protected screen | The proxy redirects a visitor without either session cookie to login and preserves the requested destination. UserMenu subsequently requests the current identity. | [Proxy](../../lms_frontend/proxy.ts), [UserMenu](../../lms_frontend/components/auth/UserMenu.tsx) |
| Browse courses | An authenticated catalog request reaches a plain-text demo endpoint. The page displays its empty state. A missing detail response produces the Next.js not-found page. | [Course service](../../lms_frontend/services/course.service.ts) |
| Sign out | Next.js attempts revocation when a refresh cookie exists and clears both cookies even if Spring is unavailable. | [Logout handler](../../lms_frontend/app/api/auth/logout/route.ts) |

The dashboard widgets and learning, jobs, playlist and certificate screens present frontend content. The current Spring controllers expose identity, role demos and course demo actions. Dashboard display values should not be interpreted as stored learner progress.
