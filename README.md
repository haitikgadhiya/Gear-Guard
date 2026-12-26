<<<<<<< HEAD
# GearGuard

GearGuard helps maintenance coordinators and technicians track equipment failures and scheduled inspections across a shared workplace. A request connects a problem, a target, a team and a scheduled time. The dashboard, calendar and Kanban board read the same records.

Built for the Odoo × Adani University Hackathon '26 by Het Limbani, Anuj Raval, Sahil Dobaria and Tirth Panchal.

## Quick start

Use Git, Node.js 22.12+ (tested with 24.20), npm and a reachable MongoDB database. Run commands from the Git root containing `Back-end` and `Front-end`. No Python, AI service, mail provider or migration runner is required.

```powershell
git clone --branch Het https://github.com/HetLimbani-learnerboy/GearGuard-HL.git
cd GearGuard-HL
npm.cmd ci --prefix Back-end
npm.cmd ci --prefix Front-end
if (!(Test-Path Back-end/.env)) { Copy-Item Back-end/.env.example Back-end/.env }
if (!(Test-Path Front-end/.env)) { Copy-Item Front-end/.env.example Front-end/.env }
```

Start MongoDB or configure a private connection in `Back-end/.env`. In separate terminals at the Git root run `npm.cmd --prefix Back-end start` and `npm.cmd --prefix Front-end run dev`. Open [GearGuard](http://localhost:5173) and check [API readiness](http://localhost:3021/). The [API reference](#http-api) is in this file.

<details>
<summary>Environment, database initialization and verification commands</summary>

On macOS/Linux use `npm` in place of `npm.cmd` and copy the templates with `cp -n Back-end/.env.example Back-end/.env` and `cp -n Front-end/.env.example Front-end/.env`.

| File | Variable | Development value |
|---|---|---|
| Back-end/.env | MONGO_URI | mongodb://127.0.0.1:27017/gearguard |
| Back-end/.env | PORT | 3021 |
| Front-end/.env | VITE_API_URL | http://localhost:3021/api |

Use a database user with access to the selected database and its indexes. For hosted MongoDB allow the application host in the network settings. Mongoose initializes collections and indexes automatically. Existing users sign in again to populate session fields. No seed script or versioned migrations exist. Start with an empty database, register and create a team through **New Request → Find Team**. Work centers must already exist in MongoDB or be imported into `workcenters` by an operator. Equipment supports bulk upload via HTTP.

The Vite value is public and compiled into the bundle. Restart Vite after changes and rebuild before deployment. Serve the SPA with a fallback to index.html for direct route navigation.

```powershell
npm.cmd --prefix Back-end run lint
npm.cmd --prefix Back-end test
npm.cmd --prefix Front-end run lint
npm.cmd --prefix Front-end run build
npm.cmd --prefix Front-end run preview
```

Backend lint checks server syntax and loads the Express module graph. The Node integration test starts a disposable mongod and downloads a platform binary on first use (MongoDB 7.0.14, about 592 MB on Windows). Allow network access and disk space for the archive and extracted executable. The frontend uses ESLint and Vite. Preview serves the production bundle, usually on port 4173.

</details>

## How to use GearGuard

1. Register or log in. Search dashboard activity by subject, requester or technician. Counts cover the whole workspace, including priority 3 requests, in-progress work, new requests and overdue unfinished work.
2. Open **New Request**. Enter an equipment name or choose a serial number to fill the category and available location or select a work center. Pick a team to fill technician names and company location. The draft survives navigation within the browser tab. Set a scheduled time, duration, priority and instructions, then publish.
3. Drag a card between New, In Progress, Repaired and Scrap. Open a request to review details or change its team and confirm. Use the calendar to inspect scheduled work by day.
4. Browse equipment, work centers and teams from the sidebar. Equipment search runs in the browser. Team and work center searches run on the API.

## Architecture

| Layer | Implementation |
|---|---|
| Browser | JavaScript, JSX, CSS, React 19, React Router 7, @hello-pangea/dnd |
| HTTP | Fetch, JSON, Express 5, CORS |
| Runtime | Node.js, CommonJS, dotenv, bcrypt, node:crypto |
| Persistence | MongoDB, Mongoose 9 |
| Development | npm lockfiles, Vite 7, ESLint 9, node:test, mongodb-memory-server-core |

```mermaid
flowchart LR
  UI[React routes] --> API[api.js and Fetch]
  API --> E[Express app]
  E --> A[Account routes]
  E --> S[Session check]
  S --> R[Maintenance and directory routes]
  R --> C[Controllers]
  A --> C
  C --> M[Mongoose models]
  S --> M
  M --> DB[(MongoDB)]
```

```mermaid
sequenceDiagram
  participant B as Browser tab
  participant E as Express
  participant D as MongoDB
  B->>E: POST /api/login
  E->>D: Find user by email
  D-->>E: Account with bcrypt hash
  E->>E: Compare password and generate token
  E->>D: Store token digest and expiry
  E-->>B: User profile and token
  B->>E: GET /api/maintenance with bearer token
  E->>D: Check digest and expiry
  alt Valid session
    E->>D: Find scheduled requests
    E-->>B: JSON array
  else Invalid or expired
    E-->>B: HTTP 401
  end
```

## Data model

The five collections use MongoDB ObjectIds. Relationships below describe matching text fields. Names are snapshots without foreign-key constraints or automatic updates. A request can also name an asset manually. Users authenticate separately from the requester name.

```mermaid
erDiagram
  USERS {
    string email UK
    string username
    string password
    string sessionHash
    date sessionUntil
    string recoveryHash
    date recoveryUntil
  }
  TEAMS {
    string team_name
    array team_members
    string company_location
  }
  WORKCENTERS {
    string work_center
    string code
    string tag
    number cost_per_hour
    number oee_target
  }
  EQUIPMENTS {
    string serialNumber UK
    string equipmentName
    string workCenter
    string maintenanceTeam
  }
  MAINTENANCES {
    string subject
    string name
    string team
    string selectedTarget
    date scheduledDate
    number priority
    string status
  }
  TEAMS o|..o{ MAINTENANCES : assigned
  WORKCENTERS o|..o{ MAINTENANCES : targeted
  EQUIPMENTS o|..o{ MAINTENANCES : targeted
```

## Repository map

```text
.
├── .gitignore, README.md
├── Back-end/
│   ├── .env.example, .gitignore, package.json, package-lock.json
│   ├── server.js, db.js, app.js       startup, connection and HTTP middleware
│   ├── access.js, recovery.js         sessions and operator recovery
│   ├── api.test.js                    isolated integration test
│   ├── routes/                        users, auth, forgot, equipment, teams,
│   │                                  work centers, maintenance and requests
│   ├── controllers/                   handlers for the eight route modules
│   └── models/                        Usermodel, Team, Equipment, WorkCenter, Maintenance
├── Front-end/
│   ├── .env.example, .gitignore, package.json, package-lock.json
│   ├── index.html, vite.config.js, eslint.config.js
│   ├── public/                        static assets
│   └── src/
│       ├── main.jsx, App.jsx, ProtectedRoute.jsx, api.js
│       ├── App.css, index.css
│       ├── assets/                    illustrations and icons
│       └── Component/                 auth, navigation, dashboard, request form,
│                                      board, detail, calendar, directories and CSS
├── SS/                                original project captures
└── docs/screenshots/                  current browser captures
```

## HTTP API

Use JSON for writes. The public root returns plain text `GearGuard Backend Running`. All paths below are relative to `/api`. Except for the four account operations, send `Authorization: Bearer <token>`. Signup and login return a profile and a 12-hour token. A subsequent login replaces it. The browser keeps it in session storage. Logout clears local state. A previously copied token remains valid until expiry, another login or password reset.

| Method and path | Input | Result |
|---|---|---|
| POST /users | username, email, password | 201 user and token |
| POST /login | email, password | 200 user and token |
| POST /check-email | email | Generic recovery guidance |
| POST /reset-password | email, code, password | Changes password and invalidates session |
| GET /teams | optional search | Team array |
| POST /teams | team_name, company_location, optional team_members array | 201 team |
| GET /teams/:id | ObjectId | Team |
| GET /workcenters | optional search | Work centers sorted by name |
| GET /workcenters/:id | ObjectId | Work center |
| GET /equipment | none | Equipment array |
| POST /equipment/bulk | Array of equipment objects | 201 success and count |
| GET /maintenance | optional search | Requests sorted by scheduled date |
| POST /maintenance | Request fields below | 201 saved request |
| GET /maintenance/dashboard | optional search | requests and stats |
| GET /maintenance/:id or /requests/:id | ObjectId | Request details |
| PATCH /maintenance/:id | status | Updated request |
| PATCH /requests/:id | team, technician | Updated assignment |

<details>
<summary>Payloads, responses and error handling</summary>

Example request using the token from signup or login

```http
POST /api/maintenance HTTP/1.1
Host: localhost:3021
Authorization: Bearer <token>
Content-Type: application/json

{"name":"Morgan","subject":"Inspect bearings","maintenanceFor":"equipment","type":"preventive","team":"Service","scheduledDate":"2027-01-12T09:00:00Z"}
```

The six fields above are required. Optional fields include selectedTarget, address, category, requestDate, technician, duration, priority (0–3), company, notes, instructions and status. A 201 response includes the submitted fields, timestamps, an ObjectId and defaults. Example excerpt

```json
{"subject":"Inspect bearings","status":"new","priority":0,"team":"Service"}
```

Update status with `{"status":"in_progress"}`. Allowed values are `new`, `in_progress`, `repaired` and `scrap`. Reassign with `{"team":"Service","technician":"Lee"}`.

Each equipment entry needs equipmentName, employee, department, serialNumber, technician, equipmentCategory, company and responsible. Serial numbers must be unique. Check existing records before retrying an interrupted bulk upload.

Errors include a message. Check 400 for invalid input, 401 for failed authentication, 404 for missing records or invalid recovery codes and 409 for duplicate registration.

</details>

## Operations and troubleshooting

- **Recovery** — An operator must verify identity independently, then run `npm.cmd --prefix Back-end run recovery -- person@example.org` and deliver the code privately. It expires after 15 minutes and works once. The Forgot Password page accepts it. There is no automated email delivery.
- **Database connection failed** — Check MongoDB availability, URI encoding, database permissions and network access. The server waits for a successful connection before listening.
- **API unavailable** — Confirm the root URL responds and the public client base ends in /api. Check for port conflicts and restart Vite.
- **Empty directories** — New databases contain no demonstration data. Create a team before assigning a request. Import work centers separately.
- **Install errors** — Verify Node and npm versions, then run npm ci in the affected package. On Windows use npm.cmd if PowerShell blocks npm.ps1.
- **Production scope** — Registration is open and all accounts share access to all operational records. Use a trusted environment. Before wider deployment add enrollment controls, authorization by role, rate limiting, server-side logout and HTTPS.
- **Future development** — Add durable asset and team references, migration tooling, browser regression tests and work-center import validation.

## Screenshots

Captured in Edge against a temporary MongoDB database with sample maintenance records. The original hackathon images remain in [SS](SS/).

| Landing | Login |
|---|---|
| ![Landing page](docs/screenshots/landing.png) | ![Login form](docs/screenshots/login.png) |

| Dashboard | Kanban board |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Maintenance board](docs/screenshots/maintenance.png) |

| Calendar | Request form |
|---|---|
| ![Calendar](docs/screenshots/maintenancecalendar.png) | ![Request form](docs/screenshots/createrequest.png) |
=======
# Gear-Guard
>>>>>>> 941145f7dce8d18ae26b195e67f46738709be570
