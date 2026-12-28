<div align="center">

# GearGuard

**Schedule inspections, assign repairs and track every request from one board.**

![Windows](https://img.shields.io/badge/Developed_on-Windows-0078D4?style=flat-square)
![React](https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-22.12%2B-356635?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-5-333333?style=flat-square&logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-116149?style=flat-square&logo=mongodb&logoColor=white)

[Repository](https://github.com/haitikgadhiya/Gear-Guard) · [Screenshots](#07-screenshots) · [Windows setup](#08-installation-and-configuration) · [API documentation](#api-documentation)

</div>

**Contents** &nbsp; [02 Overview](#02-project-overview) · [03 Features](#03-key-features) · [04 Stack](#04-technology-stack) · [05 Architecture](#05-system-architecture-and-workflow) · [06 Structure](#06-project-structure) · [07 Screenshots](#07-screenshots) · [08 Setup](#08-installation-and-configuration) · [09 Technical documentation](#09-technical-documentation) · [10 Future scope and credits](#10-future-scope-and-credits)

## 02 Project overview

GearGuard is a web application for teams that maintain equipment and work centers. When repair details, assignments and schedules live in separate lists, a shift handover can leave technicians unsure which jobs are urgent or who owns them.

GearGuard keeps the asset, team, instructions and scheduled time on one request. A coordinator can plan a pump inspection alongside an unexpected breakdown. Technicians can check the day's work on the calendar, open the instructions and update the same record on the board.

## 03 Key features

| Module | What you can do |
|---|---|
| Dashboard | Search activity by subject, requester or technician. Check workspace totals for critical, active, pending and overdue jobs. |
| Request form | Choose corrective or preventive work, set priority and duration, and keep a draft while browsing teams in the same tab. |
| Equipment and work centers | Enter an asset manually, use a serial number to fill available details or choose a work center. Import equipment in bulk through the API. |
| Team assignment | Create a team, populate technician and location fields from the selection, or reassign an existing job. |
| Calendar | Select a day to see its scheduled requests. |
| Kanban board | Drag cards between **New**, **In Progress**, **Repaired** and **Scrap**. Direct moves are allowed. |
| Accounts | Register, sign in and reset a password with a one-time code issued by an operator. |

**How to read the dashboard.** Search filters the activity list only. A priority 3 request scheduled for yesterday and still marked **New** counts as critical, pending and overdue. Moving it to **Repaired** clears the pending and overdue counts for that job. It remains critical because that count depends only on priority.

## 04 Technology stack

| Category | Technology | Purpose |
|---|---|---|
| Frontend | React 19, React Router 7, CSS | Page rendering, navigation and protected screens |
| Board | `@hello-pangea/dnd` | Drag-and-drop status updates |
| Backend | Node.js, Express 5, Fetch, CORS | JSON requests, routing and middleware |
| Authentication | bcrypt, `node:crypto` | Password hashing, session tokens and recovery codes |
| Database | MongoDB, Mongoose 9 | Document schemas, validation, indexes and queries |
| Tooling | npm, dotenv, Vite 7, ESLint 9 | Dependencies, environment settings, builds and linting |
| Integration tests | `node:test`, `mongodb-memory-server-core` | HTTP checks against a disposable database |

## 05 System architecture and workflow

The browser renders the application and keeps the current draft and session in tab storage. Express handles authentication and input checks. Controllers use Mongoose to read and update the MongoDB records shared by the dashboard, calendar and board.

```mermaid
flowchart LR
  subgraph Browser
    UI[React pages] --> Client[Fetch client]
  end
  subgraph Server
    API[Express API] --> Account[Account routes]
    API --> Guard[Session check]
    Guard --> Operations[Maintenance and directory routes]
    Account --> Models[Mongoose models]
    Operations --> Models
    Guard --> Models
  end
  Client -->|HTTP and JSON| API
  Models --> DB[(MongoDB)]
```

### From sign-in to repair

1. **Authenticate.** Express verifies the password with bcrypt. The browser receives a session token and sends it with protected requests.
2. **Schedule.** The coordinator selects equipment or a work center, assigns a team and publishes the request. Mongoose validates the record before saving it.
3. **Execute.** A technician opens the scheduled work and moves the card to **In Progress**. The client sends a status update to Express.
4. **Review.** After repair, the team marks the job **Repaired**. Subsequent dashboard, calendar and board queries read the updated record.

## 06 Project structure

```text
./
├── Back-end/
│   ├── package.json        API dependencies and scripts
│   ├── server.js           Load configuration and start the listener
│   ├── db.js               Connect to MongoDB
│   ├── app.js              Mount middleware and routes
│   ├── access.js           Validate accounts and sessions
│   ├── recovery.js         Issue a one-time reset code
│   ├── routes/             Map HTTP methods and paths
│   ├── controllers/        Process requests and build responses
│   ├── models/             Define the five Mongoose schemas
│   └── api.test.js         Exercise the API over HTTP
├── Front-end/
│   ├── package.json        Client dependencies and scripts
│   ├── index.html          Browser entry point
│   ├── vite.config.js      Vite and React configuration
│   └── src/
│       ├── main.jsx        Mount the React application
│       ├── App.jsx         Define browser routes
│       ├── ProtectedRoute.jsx
│       ├── api.js          Attach tokens and handle API errors
│       ├── Component/      Screens, navigation, forms and styles
│       └── assets/         Illustrations and icons
├── docs/screenshots/       Images used in this guide
├── SS/                     Additional screenshots
└── README.md
```

Each application has its own `package.json`, `package-lock.json` and `.env.example`. See the [backend scripts](Back-end/package.json) and [frontend scripts](Front-end/package.json).

## 07 Screenshots

<table align="center">
  <tr>
    <td width="50%" align="center"><strong>Welcome</strong></td>
    <td width="50%" align="center"><strong>Sign in</strong></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="./docs/screenshots/landing.png" alt="GearGuard welcome" width="100%"></td>
    <td width="50%" align="center"><img src="./docs/screenshots/login.png" alt="GearGuard sign in" width="100%"></td>
  </tr>
  <tr>
    <td width="50%" align="center">Explore maintenance scheduling and tracking.</td>
    <td width="50%" align="center">Open the shared workspace.</td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Dashboard</strong></td>
    <td width="50%" align="center"><strong>New request</strong></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="./docs/screenshots/dashboard.png" alt="GearGuard dashboard" width="100%"></td>
    <td width="50%" align="center"><img src="./docs/screenshots/createrequest.png" alt="GearGuard new request" width="100%"></td>
  </tr>
  <tr>
    <td width="50%" align="center">Check priorities and overdue work.</td>
    <td width="50%" align="center">Record the target, schedule and instructions.</td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Equipment inventory</strong></td>
    <td width="50%" align="center"><strong>Work centers</strong></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="./SS/SS-9.png" alt="GearGuard equipment inventory" width="100%"></td>
    <td width="50%" align="center"><img src="./SS/SS-10.png" alt="GearGuard work centers" width="100%"></td>
  </tr>
  <tr>
    <td width="50%" align="center">Find assets by their equipment details.</td>
    <td width="50%" align="center">Review work center codes and operating data.</td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Team directory</strong></td>
    <td width="50%" align="center"><strong>Activity details</strong></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="./SS/SS-11.png" alt="GearGuard team directory" width="100%"></td>
    <td width="50%" align="center"><img src="./SS/SS-5.png" alt="GearGuard activity details" width="100%"></td>
  </tr>
  <tr>
    <td width="50%" align="center">Look up teams and their members.</td>
    <td width="50%" align="center">Review instructions and change assignments.</td>
  </tr>
  <tr>
    <td width="50%" align="center"><strong>Maintenance calendar</strong></td>
    <td width="50%" align="center"><strong>Kanban board</strong></td>
  </tr>
  <tr>
    <td width="50%" align="center"><img src="./docs/screenshots/maintenancecalendar.png" alt="GearGuard maintenance calendar" width="100%"></td>
    <td width="50%" align="center"><img src="./docs/screenshots/maintenance.png" alt="GearGuard kanban board" width="100%"></td>
  </tr>
  <tr>
    <td width="50%" align="center">Inspect work scheduled for a selected day.</td>
    <td width="50%" align="center">Move requests between status columns.</td>
  </tr>
</table>

## 08 Installation and configuration

GearGuard was developed on Windows. The commands below use PowerShell and run from the repository root after cloning.

| Prerequisite | Check |
|---|---|
| Git for Windows | `git --version` |
| Node.js 22.12.0 or newer | `node --version` |
| npm | `npm.cmd --version` |
| MongoDB | Start a local MongoDB service or prepare a hosted database accessible from your machine. The database user needs read, write and index creation permissions. |

### 1. Clone the repository

Open PowerShell in the parent folder for your project. If you already have the repository, open its root and continue with step 2.

```powershell
git clone https://github.com/haitikgadhiya/Gear-Guard.git
Set-Location .\Gear-Guard
```

### 2. Install dependencies

```powershell
npm.cmd ci --prefix Back-end
npm.cmd ci --prefix Front-end
```

### 3. Configure the environment

Copy each template once from the repository root. Keep existing local settings if you already have them.

```powershell
if (!(Test-Path Back-end/.env)) { Copy-Item Back-end/.env.example Back-end/.env }
if (!(Test-Path Front-end/.env)) { Copy-Item Front-end/.env.example Front-end/.env }
```

| File | Variable | Local example | Purpose |
|---|---|---|---|
| `Back-end/.env` | `MONGO_URI` | `mongodb://127.0.0.1:27017/gearguard` | Connection string including database name |
| `Back-end/.env` | `PORT` | `3021` | Express listener |
| `Front-end/.env` | `VITE_API_URL` | `http://localhost:3021/api` | Public API base including `/api` |

Keep database credentials private. Vite embeds its public settings in the browser bundle. Restart the affected process after editing a file.

### 4. Connect MongoDB

For local development, start the MongoDB service in Windows Services and keep the sample URI. For a hosted database, replace `MONGO_URI` with the private connection string including the database name and allow connections from your machine. Mongoose initializes collections and indexes automatically. No seed or migration command is required.

### 5. Run the API

In one terminal at the repository root, start the API with file watching.

```powershell
npm.cmd --prefix Back-end run dev
```

Wait for `MongoDB connected`. Visit [the API root](http://localhost:3021/) and check for `GearGuard Backend Running`.

### 6. Start the frontend

In a second terminal at the same root, start Vite.

```powershell
npm.cmd --prefix Front-end run dev
```

Open [GearGuard](http://localhost:5173/) or the URL printed by Vite if that port is occupied.

### First maintenance request

Try the workflow with manual equipment entry before importing a directory.

1. **Create an account.** Register, open **New Request** and enter **Inspect pump bearings** as the subject.
2. **Identify the asset.** Choose equipment, enter **Pump 04**, and fill in its location, category and request date. Selecting an existing serial number fills the category and location when available.
3. **Assign a team.** Open **Find Team → Add New Team**. Enter a team, member and company location. Choose **Save New Team**, select the team and click **Continue Selection**. The draft stays in the current browser tab.
4. **Schedule the inspection.** Select **Preventive**, choose a time, enter the duration and priority, and add instructions. Click **Publish Request**.
5. **Verify the result.** Check the scheduled day on the calendar. Move the card to **In Progress** and reload the board to confirm the change persisted. Mark the job **Repaired** when finished.

### Populate the directories

| Directory | How to add records | How to find them |
|---|---|---|
| Teams | Use **Find Team** or `POST /api/teams` | Search by team or company location |
| Equipment | Upload a JSON array to `POST /api/equipment/bulk` | Filter in the browser or choose a serial number on the request form |
| Work centers | Import records into `workcenters` using the [schema](Back-end/models/WorkCenter.js). The API provides read access only. | Search by work center, code or tag |

### Troubleshooting

| Symptom | What to check |
|---|---|
| PowerShell blocks `npm.ps1` | Use `npm.cmd` and check `node -v` against the minimum version. |
| API exits before listening | Verify `Back-end/.env`, the MongoDB service, connection string and network permissions. The server allows eight seconds for database selection. |
| Browser cannot reach the API | Test the API root, match the port in both environment files, include `/api` and restart Vite. |
| Session unexpectedly expires | Sign in again. A login in another tab or device replaces the account's token. |
| Equipment or work centers are empty | Import equipment with `POST /api/equipment/bulk` and populate work centers separately. |
| First integration test stalls | Check download access and free disk space for the MongoDB binary. |

## 09 Technical documentation

### API documentation

The local API base is `http://localhost:3021/api`. Send JSON bodies with `Content-Type: application/json`. The public health check, `GET http://localhost:3021/`, returns the plain text `GearGuard Backend Running`.

Send `Authorization: Bearer <token>` with requests marked **Required**. Replace `:id` with a MongoDB ObjectId. Searchable lists accept `?search=Pump` with a maximum of 100 characters.

| Method | Endpoint | Description | Authentication |
|---|---|---|---|
| GET | `/` (server root) | Check that the API is running. | Public |
| POST | `/users` | Register with `username`, `email` and `password`. Returns a profile and token. | Public |
| POST | `/login` | Exchange `email` and `password` for a profile and token. | Public |
| POST | `/check-email` | Submit `email` for recovery guidance. | Public |
| POST | `/reset-password` | Submit `email`, `code` and a new `password` to reset access. | Public |
| GET | `/maintenance` | Search subject, requester, technician or category. Results are sorted by scheduled date. | Required |
| POST | `/maintenance` | Create a request and return the saved document with HTTP 201. | Required |
| GET | `/maintenance/dashboard` | Return activity newest first and workspace-wide `stats`. | Required |
| GET | `/maintenance/:id` | Retrieve one maintenance record. | Required |
| PATCH | `/maintenance/:id` | Update `status`. | Required |
| GET | `/requests/:id` | Read the same record for the assignment view. | Required |
| PATCH | `/requests/:id` | Update `team` and `technician`. | Required |
| GET | `/teams` | List or search teams. | Required |
| GET | `/teams/:id` | Retrieve a team. | Required |
| POST | `/teams` | Create a team with `team_name`, `company_location` and an optional `team_members` array. | Required |
| GET | `/workcenters` | List or search work centers in alphabetical order. | Required |
| GET | `/workcenters/:id` | Retrieve one work center. | Required |
| GET | `/equipment` | Retrieve the equipment directory. | Required |
| POST | `/equipment/bulk` | Insert equipment records and return the inserted count. | Required |

#### Create a request

```http
POST /api/maintenance HTTP/1.1
Host: localhost:3021
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Maintenance Desk",
  "subject": "Inspect pump bearings",
  "maintenanceFor": "equipment",
  "selectedTarget": "Pump 04",
  "type": "preventive",
  "team": "Mechanical",
  "scheduledDate": "2027-01-12T09:00:00Z",
  "priority": 2
}
```

The API requires `name`, `subject`, `maintenanceFor`, `type`, `team` and `scheduledDate`. The browser form collects additional details such as duration, location and instructions. The saved document includes an `_id` and timestamps. An excerpt of the **201 Created** response follows.

```json
{
  "subject": "Inspect pump bearings",
  "selectedTarget": "Pump 04",
  "team": "Mechanical",
  "priority": 2,
  "status": "new"
}
```

<details>
<summary>Update status, reassign a job or import equipment</summary>

Use `PATCH /api/maintenance/:id` with one of `new`, `in_progress`, `repaired` or `scrap`.

```json
{ "status": "in_progress" }
```

Use `PATCH /api/requests/:id` to change the assignment.

```json
{ "team": "Mechanical", "technician": "Technician 1" }
```

Send an array to `POST /api/equipment/bulk`. Each record needs all eight fields shown below. Use a unique serial number for each asset and check existing records before retrying an interrupted import.

```json
[
  {
    "equipmentName": "Pump 04",
    "employee": "Operator 1",
    "department": "Utilities",
    "serialNumber": "PUMP-004",
    "technician": "Technician 1",
    "equipmentCategory": "Mechanical",
    "company": "Plant A",
    "responsible": "Shift Supervisor"
  }
]
```

</details>

Common responses include `400` for invalid input, `401` for invalid credentials or sessions, `404` for missing records or invalid recovery codes and `409` for duplicate registration.

### Database design

Each document has a MongoDB `_id`. Maintenance requests store team, technician and target values as text. The diagram shows logical associations. Renaming a directory entry leaves existing request text unchanged. A manually entered target may have no directory record.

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

The `users` collection handles authentication independently. The request's `name` field records the requester as entered on the form.

### Authentication and security

- Registration and reset require at least eight characters and at most 72 bytes. The server validates email format and hashes passwords with bcrypt at cost 10.
- Signup and login issue a random 32-byte bearer token. MongoDB stores its SHA-256 digest and a 12-hour expiry. A new login replaces the previous session.
- The browser keeps the token in `sessionStorage` and redirects to login on a protected API `401`. Logout clears the tab's session storage. A copied token remains usable until expiry, another login or password reset.
- Express checks record IDs and search length. Mongoose validates status values, nonnegative duration and priority from 0 to 3.

#### Password recovery

An operator must verify the account owner's identity independently. Run the following from the repository root with the verified email address.

```powershell
npm.cmd --prefix Back-end run recovery -- person@example.org
```

Deliver the printed code privately. It works once for 15 minutes through **Forgot Password**. A successful reset invalidates the session. The app does not send email.

### Testing

```powershell
npm.cmd --prefix Back-end run lint
npm.cmd --prefix Back-end test
npm.cmd --prefix Front-end run lint
npm.cmd --prefix Front-end run build
```

The backend lint script checks server syntax and loads the Express app. [The Node integration test](Back-end/api.test.js) starts an isolated MongoDB 7.0.14 process and an HTTP listener on a temporary port. It exercises registration, session checks, directory lookups, equipment import, maintenance updates, dashboard counts and single-use recovery. The first run may download the MongoDB binary.

The frontend has ESLint and a Vite build check. Use the [first request walkthrough](#first-maintenance-request) for a manual browser check. There is no frontend test script.

### Deployment

> [!WARNING]
> Registration is open, CORS is permissive and every signed-in account can access the same operational data. Restrict access to trusted users before loading real records. Coordinators and technicians describe how people use the app. All accounts have identical permissions.

The repository provides build and start scripts. Hosting and process management are up to the operator.

1. Configure `MONGO_URI` and `PORT` on the API host. Install runtime dependencies with `npm.cmd ci --omit=dev --prefix Back-end` and run `npm.cmd --prefix Back-end start` behind HTTPS.
2. On the build host, install frontend dependencies including development tools. Set `VITE_API_URL` to the browser-accessible HTTPS API address ending in `/api` before running `npm.cmd --prefix Front-end run build`.
3. Serve `Front-end/dist/` from a static host. Route client-side paths such as `/dashboard` back to `index.html`. If sharing a host, forward `/api` requests to Express first.
4. Check the API root and reload a signed-in dashboard directly to verify routing. Rebuild the client whenever the API address changes.

For local inspection of the built client, run `npm.cmd --prefix Front-end run preview` and use the printed URL, typically http://localhost:4173.

## 10 Future scope and credits

### Proposed enhancements

- Add role-based permissions, enrollment controls, rate limits and server-side logout.
- Link requests to stable asset and team IDs while preserving historical labels.
- Validate work-center imports and automate browser tests for scheduling and reassignment.

### Contributing

1. Fork the repository and clone your fork. Create a branch with `git switch -c feature/calendar-filter`.
2. Make a focused change. Update the documentation and add regression coverage where applicable.
3. Run the [checks](#testing), review `git diff` and stage only the intended files. Keep local environment files out of commits.
4. Commit with a descriptive message, push with `git push -u origin HEAD` and open a pull request against `main`. Describe the change and checks performed. Include screenshots for UI changes.

### Contributors and acknowledgements

See the [project contributor history](https://github.com/haitikgadhiya/Gear-Guard/graphs/contributors) for attribution. The board uses `@hello-pangea/dnd` for drag-and-drop interactions. The API integration suite uses `mongodb-memory-server-core` to run a disposable database.
