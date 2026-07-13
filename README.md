# Ledger CRM — Full-Stack MVP

A Customer Relationship Management system with contact and lead (deal)
tracking, JWT authentication, and a working middleware layer on both
frontend and backend.

**Stack:** Spring Boot 3 (Java 17) + React 18, H2 in-memory DB by default
(MySQL config included, commented out).

---

## Project structure

```
crm-mvp/
├── backend/              Spring Boot REST API
│   └── src/main/java/com/crm/
│       ├── config/       Security & CORS configuration
│       ├── middleware/   JwtAuthenticationFilter, RequestLoggingFilter
│       ├── exception/    GlobalExceptionHandler (cross-cutting error handling)
│       ├── entity/       JPA entities: User, Contact, Lead
│       ├── repository/   Spring Data JPA repositories
│       ├── dto/          Request/response payloads
│       ├── service/      Business logic
│       └── controller/   REST endpoints
└── frontend/             React SPA
    └── src/
        ├── api/          axiosConfig.js — request/response interceptor middleware
        ├── context/      AuthContext (global auth state)
        ├── services/     API call wrappers per resource
        ├── components/   Navbar, PrivateRoute, ContactForm, LeadForm
        └── pages/        Login, Register, Dashboard, Contacts, Leads
```

## Where the "middleware" lives

This project has middleware on **both** sides, since that's what you asked for:

- **Backend (Spring Boot filters):**
  - `RequestLoggingFilter` — logs method/path/status/duration for every request.
  - `JwtAuthenticationFilter` — reads the `Authorization: Bearer <token>` header,
    validates the JWT, and populates Spring Security's context so protected
    routes know who's calling.
  - `GlobalExceptionHandler` (`@RestControllerAdvice`) — a cross-cutting
    concern that turns every exception into one consistent JSON error shape.
- **Frontend (Axios interceptors):**
  - Request interceptor in `api/axiosConfig.js` attaches the JWT to every
    outgoing call automatically.
  - Response interceptor catches `401`s globally, clears local auth state,
    and redirects to `/login` — instead of every page re-implementing that check.

## Running the backend

Requires **Java 17+** and **Maven 3.9+**.

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080`. It uses an in-memory H2 database
by default, so there's nothing to install — data resets each time you restart.
The H2 console is available at `http://localhost:8080/h2-console`
(JDBC URL: `jdbc:h2:mem:crmdb`, user `sa`, empty password).

**To use MySQL instead:** open `src/main/resources/application.properties`,
comment out the H2 block, uncomment the MySQL block, and set your own
credentials. Add MySQL Workbench/CLI to create nothing manually —
`createDatabaseIfNotExist=true` handles it.

**Before shipping this to production**, change `app.jwt.secret` in
`application.properties` to a securely generated random value, and restrict
`SecurityConfig.corsConfigurationSource()` to your real frontend origin.

## Running the frontend

Requires **Node.js 18+**.

```bash
cd frontend
npm install
npm start
```

Opens on `http://localhost:3000`. It expects the API at
`http://localhost:8080/api` by default — override with a `.env` file
containing `REACT_APP_API_URL=http://your-api-host/api` if needed.

## Using it

1. Go to `/register`, create an account (this also logs you in and issues a JWT).
2. Add a few **Contacts** first (Leads need to reference an existing contact).
3. Add **Leads** and move them through stages: New → Contacted → Qualified → Won/Lost.
4. The **Dashboard** shows live counts and a pipeline breakdown by stage.

## API reference (basic auth-protected CRUD)

| Method | Endpoint             | Auth required | Purpose               |
|--------|-----------------------|:---:|------------------------|
| POST   | `/api/auth/register`  | No  | Create account, returns JWT |
| POST   | `/api/auth/login`     | No  | Log in, returns JWT |
| GET    | `/api/contacts`       | Yes | List contacts (`?search=` optional) |
| POST   | `/api/contacts`       | Yes | Create contact |
| PUT    | `/api/contacts/{id}`  | Yes | Update contact |
| DELETE | `/api/contacts/{id}`  | Yes | Delete contact |
| GET    | `/api/leads`          | Yes | List leads |
| POST   | `/api/leads`          | Yes | Create lead |
| PUT    | `/api/leads/{id}`     | Yes | Update lead |
| DELETE | `/api/leads/{id}`     | Yes | Delete lead |

All protected endpoints expect `Authorization: Bearer <token>`.

## What's intentionally left for you to extend

This covers the "Basic" tier (Auth, Contacts, Leads, CRUD) cleanly so it's
easy to build on top of:
- Role-based authorization is modeled (`ADMIN` / `SALES_REP`) but every
  authenticated user can currently see all data — add `@PreAuthorize` checks
  in the controllers if you want reps to only see their own records.
- No pagination on list endpoints yet — fine at MVP scale, add
  `Pageable` to the repositories before real data volume.
- No email/task features — the Lead entity already has a `source` and
  `estimatedValue` field to build a pipeline-value dashboard further.
