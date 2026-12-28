# GearGuard

**Schedule preventive inspections, assign repairs and track work orders from one maintenance board.**

[![GitHub](https://img.shields.io/badge/GitHub-Gear--Guard-181717?logo=github)](https://github.com/haitikgadhiya/Gear-Guard)
![Node.js](https://img.shields.io/badge/Node.js-22.12%2B-356635?logo=nodedotjs)
![React](https://img.shields.io/badge/React-19-20232a?logo=react)
![Express](https://img.shields.io/badge/Express-5-333333?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-116149?logo=mongodb&logoColor=white)

GearGuard gives maintenance coordinators and technicians a shared record of work across equipment and work centers. When a pump needs inspection, a coordinator can schedule the job, assign a team and record instructions. Technicians can find it on the calendar and update its status on the board. The dashboard shows which jobs still need attention.

![GearGuard dashboard with maintenance activity and workspace counts](docs/screenshots/dashboard.png)

## Contents

[Features](#features) · [Screenshots](#screenshots) · [Quick start](#quick-start) · [First request](#first-request) · [Architecture](#architecture) · [Repository map](#repository-map) · [Data model](#data-model) · [HTTP API](#http-api) · [Security](#security) · [Testing](#testing) · [Deployment](#deployment) · [Troubleshooting](#troubleshooting) · [Future improvements](#future-improvements) · [Contributing](#contributing) · [Credits](#credits) · [License](#license)

## Features

| Workspace | What you can do |
|---|---|
| Dashboard | Search by subject, requester or technician. See priority 3, in-progress, new and overdue counts across the entire workspace. |
| Request form | Choose corrective or preventive work, enter an asset manually or select a target, and add a schedule, duration, priority and instructions. The tab retains your draft while you browse teams. |
| Maintenance board | Drag cards between **New**, **In Progress**, **Repaired** and **Scrap**. Open a request to review details or change the assignment. |
| Calendar | Browse scheduled work by day to see which jobs fall on the same date. |
| Directories | Search equipment locally, query teams and work centers through the API, create teams and bulk-load equipment via HTTP. |

**How the dashboard counts work.** Search filters the activity list only. A job is overdue if its scheduled time has passed and its status is `new` or `in_progress`. The critical count includes every priority 3 request, even after repair.

## Screenshots

<details>
<summary>View the sign-in flow, request form, calendar and board</summary>

| Welcome page | Account sign-in |
|---|---|
| ![GearGuard landing page](docs/screenshots/landing.png) | ![Login form](docs/screenshots/login.png) |
| **Schedule and assign a request** | **Check the schedule by day** |
| ![Request form](docs/screenshots/createrequest.png) | ![Maintenance calendar](docs/screenshots/maintenancecalendar.png) |

![Maintenance requests grouped by status on the Kanban board](docs/screenshots/maintenance.png)

[Browse the original hackathon screenshots](SS/)

</details>

## Quick start

Install Git, **Node.js 22.12.0 or newer** and npm. Start a local MongoDB server or prepare a hosted database that allows connections from your machine. The database account needs permission to read, write and create indexes.

### 1. Clone and install

Run these commands in PowerShell. On macOS or Linux use `npm` in place of `npm.cmd`.

```powershell
git clone https://github.com/haitikgadhiya/Gear-Guard.git
cd Gear-Guard
npm.cmd ci --prefix Back-end
npm.cmd ci --prefix Front-end
```

### 2. Configure the environment

Copy each template once from the repository root. Keep existing local settings if you already have them.

```powershell
if (!(Test-Path Back-end/.env)) { Copy-Item Back-end/.env.example Back-end/.env }
if (!(Test-Path Front-end/.env)) { Copy-Item Front-end/.env.example Front-end/.env }
```

On macOS or Linux use `cp -n Back-end/.env.example Back-end/.env` and `cp -n Front-end/.env.example Front-end/.env`.

| File | Variable | Local example | Purpose |
|---|---|---|---|
| `Back-end/.env` | `MONGO_URI` | `mongodb://127.0.0.1:27017/gearguard` | Connection string including database name |
| `Back-end/.env` | `PORT` | `3021` | Express listener |
| `Front-end/.env` | `VITE_API_URL` | `http://localhost:3021/api` | Public API base including `/api` |

Keep database credentials private. Vite embeds its public settings in the browser bundle. Restart the affected process after editing a file.

### 3. Start both services

In one terminal at the repository root, start the API with file watching.

```powershell
npm.cmd --prefix Back-end run dev
```

Wait for `MongoDB connected`. Visit [the API root](http://localhost:3021/) and check for `GearGuard Backend Running`. In a second terminal at the same root, start Vite.

```powershell
npm.cmd --prefix Front-end run dev
```

Open [GearGuard](http://localhost:5173/) or the URL printed by Vite if that port is occupied.

## First request

An empty database needs no migration or seed command. Mongoose initializes the collections and indexes. You can try the full workflow with a manually entered equipment name.

1. Register and open **New Request**. Enter a subject such as **Inspect pump bearings**.
2. Choose equipment and enter a name, location and category. If equipment has already been imported, select a serial number to populate available details.
3. Use **Find Team** to create and select a team with a member and company location. Return to the draft and check the technician and company fields.
4. Choose **Preventive**, set the request date, scheduled time, duration and priority, then add instructions and select **Publish Request**.
5. Find the job on the calendar. Drag its card to **In Progress**, reload the board to verify the change, then mark it **Repaired** when complete.

Work centers are read-only through the API. To use that target, an operator can import records into `workcenters` following the [WorkCenter schema](Back-end/models/WorkCenter.js).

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

The React client uses `ProtectedRoute.jsx` for navigation and `api.js` for authenticated fetches. Express checks sessions independently before routing operational requests to controllers. The dashboard, board and calendar query the same maintenance collection.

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

## HTTP API

Use JSON for writes. The public root returns plain text `GearGuard Backend Running`. All paths below are relative to `/api`. Except for the four account operations, send `Authorization: Bearer <token>`. Use the token returned by signup or login. Supply a MongoDB ObjectId for `:id` and pass optional searches as `?search=Pump` (up to 100 characters).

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

The API requires the six fields above. The browser form also asks for scheduling and assignment details, location, category and instructions. Optional fields include selectedTarget, address, category, requestDate, technician, duration, priority (0–3), company, notes, instructions and status. A 201 response includes the submitted fields, timestamps, an ObjectId and defaults. For example, the response includes these fields.

```json
{"subject":"Inspect bearings","status":"new","priority":0,"team":"Service"}
```

Update status with `{"status":"in_progress"}`. Allowed values are `new`, `in_progress`, `repaired` and `scrap`. Reassign with `{"team":"Service","technician":"Lee"}`.

Each equipment entry needs equipmentName, employee, department, serialNumber, technician, equipmentCategory, company and responsible. Serial numbers must be unique. Check existing records before retrying an interrupted bulk upload.

Errors include a message. Check 400 for invalid input, 401 for failed authentication, 404 for missing records or invalid recovery codes and 409 for duplicate registration.

</details>

## Security

- Registration and reset require at least eight characters and at most 72 bytes. The server validates email format and hashes passwords with bcrypt at cost 10.
- Signup and login issue a random 32-byte bearer token. MongoDB stores its SHA-256 digest and a 12-hour expiry. A new login replaces the previous session.
- The browser keeps the token in `sessionStorage` and redirects to login on a protected API `401`. Logout clears the tab's session storage. A copied token can still work until expiry, another login or password reset.
- Express checks record IDs and search length. Mongoose validates status values, nonnegative duration and priority from 0 to 3.

### Password recovery

An operator must verify the account owner's identity independently. Run the following from the repository root with the verified email address.

```powershell
npm.cmd --prefix Back-end run recovery -- person@example.org
```

Deliver the printed code privately. It works once for 15 minutes through **Forgot Password**. A successful reset invalidates the session. The app does not send email.

## Testing

```powershell
npm.cmd --prefix Back-end run lint
npm.cmd --prefix Back-end test
npm.cmd --prefix Front-end run lint
npm.cmd --prefix Front-end run build
```

The backend lint script checks server syntax and loads the Express app. [The Node integration test](Back-end/api.test.js) starts an isolated MongoDB 7.0.14 process and an HTTP listener on a temporary port. It exercises registration, session checks, directory lookups, equipment import, maintenance updates, dashboard counts and single-use recovery. The first run may download the MongoDB binary.

The frontend has ESLint and a Vite build check. Use the [first request walkthrough](#first-request) for a manual browser check. There is no frontend test script.

## Deployment

> [!WARNING]
> Registration is open, CORS is permissive and every signed-in account can access the same operational data. Restrict access to trusted users before loading real records. Coordinators and technicians describe how people use the app. The server gives them identical permissions.

The repository provides build and start scripts. Hosting and process management are up to the operator.

1. Configure `MONGO_URI` and `PORT` on the API host. Install runtime dependencies with `npm.cmd ci --omit=dev --prefix Back-end` and run `npm.cmd --prefix Back-end start` behind HTTPS.
2. On the build host, install frontend dependencies including development tools. Set `VITE_API_URL` to the browser-accessible HTTPS API address ending in `/api` before running `npm.cmd --prefix Front-end run build`.
3. Serve `Front-end/dist/` from a static host. Route client-side paths such as `/dashboard` back to `index.html`. If sharing a host, forward `/api` requests to Express first.
4. Check the API root and reload a signed-in dashboard directly to verify routing. Rebuild the client whenever the API address changes.

For local inspection of the built client, run `npm.cmd --prefix Front-end run preview` and use the printed URL, typically http://localhost:4173.

## Troubleshooting

| Symptom | What to check |
|---|---|
| PowerShell blocks `npm.ps1` | Use `npm.cmd` and check `node -v` against the minimum version. |
| API exits before listening | Verify `Back-end/.env`, the MongoDB service, connection string and network permissions. The server allows eight seconds for database selection. |
| Browser cannot reach the API | Test the API root, match the port in both environment files, include `/api` and restart Vite. |
| Session unexpectedly expires | Sign in again. A login in another tab or device replaces the account's token. |
| Equipment or work centers are empty | Import equipment with `POST /api/equipment/bulk` and populate work centers separately. |
| First integration test stalls | Check download access and free disk space for the MongoDB binary. |

## Future improvements

Suggested extensions include role-based permissions, controlled enrollment, rate limits, server-side logout, stable asset and team references, validated work-center imports and automated browser tests.

## Contributing

1. Fork the repository and clone your fork. Create a branch with `git switch -c feature/calendar-filter`.
2. Make a focused change. Update the documentation and add regression coverage where applicable.
3. Run the [checks](#testing), review `git diff` and stage only the intended files. Keep local environment files out of commits.
4. Commit with a descriptive message, push with `git push -u origin HEAD` and open a pull request against `main`. Describe the change and checks performed. Include screenshots for UI changes.

## Credits

[Haitik Gadhiya](https://github.com/haitikgadhiya) is the contributor recorded in this repository's Git history.

The original project documentation credits **Het Limbani, Anuj Raval, Sahil Dobaria and Tirth Panchal** for building GearGuard at the Odoo × Adani University Hackathon '26.

Thanks to the maintainers of @hello-pangea/dnd for the board's drag-and-drop support and mongodb-memory-server-core for isolated database testing.

## License

No license file is included. Contact the repository owner for reuse or redistribution terms.
