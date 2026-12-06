// Each exchange names its sender, recipient, wire label and implementation detail.
const B = "Browser", N = "Next.js", S = "Spring API", D = "Database", G = "Google", H = "GitHub";
const issue = [
  [S,D,"Create session","RefreshTokenService saves the user’s session and a SHA-256 hash of a new opaque refresh token."],
  [S,N,"Return token pair","Spring signs an HS256 access JWT with the user ID, email, roles and session ID. The response includes the raw refresh token and lifetimes."],
  [N,B,"Set session cookies","Next.js sets lms_access and lms_refresh as HttpOnly cookies. The browser sends them with later same-origin requests."]
];
const flows = [
  ["Password sign-in","A successful login creates one refresh session.",[
    [B,N,"Submit credentials","AuthForm posts email and password to /api/auth/login."],
    [N,S,"POST /auth/login","Next.js forwards JSON under the backend’s /api/v1 prefix."],
    [S,D,"Look up account","Spring authenticates the normalized email using the stored BCrypt password hash. Invalid credentials return 401."],...issue]],
  ["Account registration","Creating the user and signing them in are two separate backend requests.",[
    [B,N,"Submit registration","The register form sends name, email and password to /api/auth/register."],
    [N,S,"POST /auth/register","Spring validates the request and normalizes the email."],
    [S,D,"Insert trainee","AuthService stores a BCrypt hash and assigns TRAINEE. An existing email returns 409."],
    [S,N,"201 Created","The account now exists. The registration response contains a message."],
    [N,S,"POST /auth/login","Next.js immediately signs in with the submitted credentials."],...issue]],
  ["Profile lookup","The proxy checks cookie presence. Spring validates the JWT before returning identity.",[
    [B,N,"GET /api/auth/me","UserMenu requests the current user. Next.js reads the access cookie."],
    [N,S,"GET /api/v1/me","Next.js sends the access JWT in the Authorization bearer header."],
    [S,N,"Return claims","Spring verifies the JWT signature, time, issuer and audience. DemoController reads userId, email, roles and sessionId from the JWT."],
    [N,B,"Return user","UserMenu can display the signed-in identity. See Session renewal for the fallback path."]]],
  ["Session renewal","The profile handler can recover when the access token is missing or rejected.",[
    [B,N,"Request profile","A refresh cookie remains available after the access token expires."],
    [N,S,"POST /auth/refresh","Next.js submits the opaque refresh token in a JSON body."],
    [S,D,"Lock and rotate","Spring looks up the token hash and locks the session. It checks expiry, revocation and account status, marks the token used and saves its replacement. Reuse revokes the session."],
    [S,N,"Return new pair","The replacement refresh token inherits the remaining session lifetime."],
    [N,S,"Retry /api/v1/me","The profile handler retries with the new access JWT."],
    [S,N,"Return identity","Spring supplies claims from the validated JWT."],
    [N,B,"Replace cookies","A successful lookup returns the user and resets both cookies. Failed refresh clears cookies and returns 401."]]],
  ["Google sign-in","Google authenticates the learner. Spring issues the LMS session.",[
    [G,B,"ID credential","Google Identity Services supplies an ID token after sign-in."],
    [B,N,"Submit credential","The browser posts the credential to /api/auth/google."],
    [N,S,"POST /auth/oauth/google","GoogleTokenVerifier checks the signature against Google’s published keys, issuer, audience and verified email."],
    [S,D,"Resolve email","OAuthService finds the enabled account or creates a trainee."],...issue]],
  ["GitHub sign-in","The authorization code travels through Next.js. The provider exchange runs in Spring.",[
    [B,N,"Start sign-in","The browser opens /api/auth/github/start."],
    [N,B,"Redirect + state cookie","Next.js creates state and redirects the browser to GitHub."],
    [B,H,"Authorize app","GitHub asks the learner to authorize the application."],
    [H,B,"Redirect with code","GitHub returns a callback URL carrying code and state."],
    [B,N,"Open callback","Next.js checks the returned state against its cookie."],
    [N,S,"POST /auth/oauth/github","The callback forwards the code to Spring."],
    [S,H,"Exchange code","Spring exchanges the code for a GitHub token and queries the profile and emails."],
    [H,S,"Verified email","Spring prefers the primary verified email, then falls back to another verified email."],
    [S,D,"Resolve account","OAuthService looks up the email or creates a trainee."],...issue]],
  ["Course catalog","The frontend expects JSON. The current demo handler returns plain text.",[
    [B,N,"Open /courses","The Next.js server component calls getCourses(). A missing access cookie yields an empty list."],
    [N,S,"GET /api/v1/courses","The course service forwards the access JWT. Spring requires ADMIN, INSTRUCTOR or TRAINEE."],
    [S,N,"Return demo text","DemoController returns “List of all courses”. The handler never calls CourseRepository."],
    [N,B,"Render empty catalog","The JSON reader falls back to an empty array. For a detail URL, the service requests /api/v1/courses/{slug}. No GET detail handler exists, so the page calls notFound()."]]],
  ["Sign-out","Logout clears local cookies even if the backend is unreachable.",[
    [B,N,"POST /api/auth/logout","UserMenu requests logout. Next.js reads the refresh cookie."],
    [N,S,"POST /auth/logout","When a refresh cookie exists, Next.js forwards its value."],
    [S,D,"Revoke session","Spring hashes the token, locks the matching session and records revokedAt."],
    [S,N,"204 No Content","Subsequent renewal for this session fails. An issued access JWT remains valid until expiry."],
    [N,B,"Expire cookies","Next.js expires both cookies and UserMenu redirects to /login."]]],
  ["Metrics collection","Prometheus pulls operational measurements independently of learner requests.",[
    ["Prometheus",S,"Scrape metrics","Every 15 seconds the Compose Prometheus job requests /actuator/prometheus from lms-backend:8080."],
    [S,"Prometheus","Return measurements","The application exports metrics in Prometheus format. Prometheus stores samples in its volume. Grafana can query them once a data source is configured."]]]
];
