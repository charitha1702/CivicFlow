# CivicFlow — Citizen Frontend

The citizen-facing frontend of **CivicFlow**, a Public Infrastructure Asset & Issue Management System designed to help citizens report local infrastructure problems and track their resolution.

## Overview

The CivicFlow Citizen Portal provides an interface for citizens to:
- Register and log in.
- View their dashboard and report statistics.
- Submit infrastructure-related complaints.
- Pinpoint issue locations using an interactive map.
- Upload supporting photographs.
- Track submitted reports and their statuses.

## Tech Stack

| Technology | Purpose |
|---|---|
| React | Frontend UI development |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| CSS | Styling and responsive layouts |
| React Router DOM | Client-side navigation |
| Lucide React | Interface icons |
| Leaflet | Interactive maps |
| React Leaflet | React integration for Leaflet |
| OpenStreetMap | Map tile provider |
| sessionStorage | Short-lived access token and signed-in user |
| FastAPI | Authentication, reports, map markers and workflow APIs |

## Project Structure

```text
frontend/
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   │   └── hero.png
│   │
│   ├── components/
│   │   └── CommunityMap.jsx
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   ├── CitizenDashboard.jsx
│   │   ├── ReportIssue.jsx
│   │   └── MyReports.jsx
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## Features Implemented

### 1. Landing Page
- Project introduction and navigation.
- About, features and workflow sections.
- Links to registration and login.

### 2. Authentication Interface
- Citizen registration and login pages.
- Password visibility toggle.
- Password requirement indicators.
- Basic form validation.

### 3. Citizen Dashboard

* Total, in-progress and resolved report statistics.
* Recent complaint history.
* Complaint search and tracking.
* Notifications related to submitted reports.
* Profile management.
* Quick navigation to Report an Issue, My Reports and Community Map.
* Refresh functionality to load updated complaint data..

### 4. Report an Issue
Citizens can submit infrastructure complaints with:
- Issue title.
- Issue category.
- Location description.
- Detailed issue description.
- Optional photograph selection.
- Interactive map-based location selection.

**Map integration:**
- Built using Leaflet and React Leaflet.
- Initially centred on Mysuru, Karnataka.
- Citizens can click on the map to place a marker.
- Selected latitude and longitude are captured with the report.

### 5. My Reports
- Displays submitted citizen reports.
- Search by report information.
- Filter reports by status.
- Displays report category, location, date and reference ID.
  Track complaint status and progress.
 View complaint details and submission dates.
Filter complaints according to their status.

### 6. Community Map
- Interactive OpenStreetMap-based map.
- Mysuru as the initial map location.
- Leaflet zoom controls.
- Foundation for displaying reported infrastructure issues geographically.

## Report Data Structure

The complaint API returns fields in this shape (the UI formats the ID and labels for display):

```json
{
  "id": 123,
  "title": "Streetlight not working",
  "category": "streetlight",
  "address": "Vijayanagar, Mysuru",
  "description": "Streetlight is not functioning",
  "latitude": 12.2958,
  "longitude": 76.6394,
  "status": "pending",
  "created_at": "ISO timestamp"
}
```

Supported issue categories:
- Road damage
- Pothole
- Streetlight
- Drainage
- Bus stop
- Other

Report statuses currently used:
- `pending`
- `verified`
- `rejected`
- `assigned`
- `in_progress`
- `resolved`

## Local Development Setup

### Run the connected application

1. In `backend`, create `.env` from `.env.example`, replace `SECRET_KEY` and `SIGNUP_KEY`, and keep `CORS_ORIGINS` set to your frontend origin.
2. Install the backend requirements and start the API from the `backend` directory:

   ```bash
   pip install -r requirements.txt
   python migrate.py
   uvicorn main:app --reload
   ```

3. In `frontend`, create `.env` from `.env.example`, install dependencies, and start Vite:

   ```bash
   npm install
   npm run dev
   ```

The frontend uses `VITE_API_BASE_URL` (defaults to `http://127.0.0.1:8000`). Citizen, admin, and worker sign-ins route to their respective connected views. Admin and worker registration requires the backend `SIGNUP_KEY`.

### Container deployment

For a containerized deployment, copy `.env.compose.example` to `.env`, replace all placeholder secrets, and run:

```bash
docker compose up --build -d
```

The Compose stack runs PostgreSQL, applies Alembic migrations before starting the API, persists database/uploads in named volumes, and serves the frontend with Nginx on port `8080` (configurable with `WEB_PORT`). Set `CORS_ORIGINS` to the exact public frontend origin when hosting it outside localhost. Back up both named volumes before upgrades. `python migrate.py` also detects and stamps databases created by the earlier automatic-table-creation version after checking their schema.

### Prerequisites
- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/charitha1702/CivicFlow.git
```

Navigate to the frontend directory:

```bash
cd CivicFlow/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local development URL:

```text
http://localhost:5173/
```

## Current Development Status

Citizen, admin, and maintenance pages use FastAPI for authentication and their workflows. Complaint details include status history and uploaded images; account profile, admin search/filters, assignment notes, and maintenance notes are connected. Local development uses SQLite; Compose uses PostgreSQL. Schema changes are managed with Alembic.The Citizen Dashboard has been updated with improved report tracking,complaint statistics, recent reports, search, notifications and profile management.

### Security Considerations
The current frontend validations are intended for user experience only. Backend validation and authorization are required for actual security.

The backend must independently enforce:
- Authentication and role-based authorization.
- Citizen report ownership.
- Input and coordinate validation.
- Secure password hashing.
- Photograph content and size validation.
- Safe handling of user-submitted content.
- ###  Admin Dashboard & Complaint Management

Responsible for developing the Admin Dashboard module of CivicFlow, which helps administrators manage and monitor citizen complaints efficiently.

**Key Contributions:**
- Designed and developed the Admin Dashboard using React and CSS.
- Created a dashboard to monitor complaint statistics and statuses.
- Added options to verify and reject submitted complaints.
- Implemented an option to assign maintenance work.
- Added a Maintenance Overview to track ongoing work.
- Integrated the Admin Dashboard into the main application.

**Purpose:** To make complaint management easier, improve monitoring, and help administrators coordinate maintenance activities effectively.

**Current Status:** Admin review and worker assignment use the backend APIs.

## Developer
Frontend Development: Citizen Portal, Citizen Dashboard,
complaint submission, report tracking, dashboard statistics,
search, notifications, profile management and map integration.

**Frontend Development:** Citizen Portal, UI/UX, React components, routing, report forms, dashboard, report tracking and map integration.

**Repository:** [CivicFlow — GitHub](https://github.com/charitha1702/CivicFlow)

---

*CivicFlow — Making neighbourhood infrastructure reporting more accessible, transparent and accountable.*
