# CivicFlow 🏙️
### Smart Civic Issue Reporting and Infrastructure Management

CivicFlow is a web-based civic issue reporting and infrastructure management platform designed to help citizens report public infrastructure problems and enable authorities to monitor, manage, and resolve them efficiently.

The platform aims to improve communication between citizens and civic authorities through transparent complaint tracking, centralized issue management, and structured maintenance workflows.

---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React, Vite, JavaScript, CSS |
| Backend | Python, FastAPI |
| Database | SQLite, SQLAlchemy |
| Authentication | JWT, Password Hashing |
| API Testing | FastAPI Swagger UI |
| Version Control | Git, GitHub |

---

## ✨ Project Features

### 1. Citizen Authentication
**Status: Implemented**

- Citizen registration and login.
- Password hashing and JWT-based authentication.
- Role-based access handling.
- Authenticated profile retrieval.
- Session-based token storage on the frontend.

### 2. Citizen Dashboard
**Status: Connected to Backend**

- Displays the logged-in citizen's profile.
- Fetches real complaint data from the backend.
- Displays complaint statistics:
  - Total complaints.
  - Complaints in progress.
  - Resolved complaints.
- Shows recent complaints and their statuses.
- Supports complaint search.
- Includes logout functionality.

### 3. Complaint Reporting
**Status: Frontend Available | Backend Integration Pending**

- Complaint reporting interface is available.
- Backend supports complaint creation.
- Supports complaint categories, location coordinates, address, description, and image uploads.
- Frontend-to-backend integration and end-to-end testing remain pending.

### 4. My Reports
**Status: Frontend Available | Backend Integration Pending**

- Interface for viewing submitted complaints is available.
- Backend provides an endpoint to retrieve complaints belonging to the authenticated citizen.
- Real API integration and testing remain pending.

### 5. Admin Dashboard
**Status: Existing Page Integrated | Backend Integration Pending**

- Existing Admin Dashboard JSX and CSS have been integrated into the React frontend.
- Admin route is available at `/admin`.
- Backend provides APIs for complaint management, verification, rejection, worker retrieval, and maintenance assignment.
- Connecting the dashboard to these APIs and implementing functional admin actions remain pending.

### 6. Maintenance Management
**Status: Backend Foundation Available | Frontend Pending**

- Backend provides maintenance task retrieval and status update endpoints.
- Worker-facing interface and complete maintenance workflow remain to be implemented and tested.

---

## 📁 Project Structure

```text
CivicFlow/
│
├── backend/
│   ├── routers/
│   ├── uploads/
│   ├── main.py
│   ├── models.py
│   ├── schemas.py
│   ├── database.py
│   ├── security.py
│   ├── services.py
│   ├── config.py
│   └── requirements.txt
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   └── AdminDashboard.jsx
│   │   │   ├── CitizenDashboard.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── ReportIssue.jsx
│   │   │   └── MyReports.jsx
│   │   ├── components/
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

- Python 3.10+
- Node.js and npm
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/charitha1702/CivicFlow.git
cd CivicFlow
```

### 2. Start the Backend

```bash
cd backend
python -m venv venv
```

Activate the virtual environment:

**Windows PowerShell**
```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file using `.env.example` and configure the required environment variables.

Start the server:

```bash
python -m uvicorn main:app --reload
```

Backend: `http://127.0.0.1:8000`

API Documentation: `http://127.0.0.1:8000/docs`

### 3. Start the Frontend

Open a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend: `http://localhost:5173`

---

## 🔌 Backend API Overview

| Module | Endpoint | Purpose |
|---|---|---|
| Authentication | `POST /auth/register` | Register a citizen |
| Authentication | `POST /auth/login` | Authenticate a user |
| Authentication | `GET /auth/me` | Retrieve logged-in profile |
| Complaints | `POST /complaints/` | Submit a complaint |
| Complaints | `GET /complaints/my` | Retrieve citizen complaints |
| Complaints | `GET /complaints/{id}` | Retrieve complaint details |
| Admin | `GET /admin/complaints` | Retrieve complaints for administration |
| Admin | `PATCH /admin/complaints/{id}/verify` | Verify a complaint |
| Admin | `PATCH /admin/complaints/{id}/reject` | Reject a complaint |
| Admin | `GET /admin/workers` | Retrieve workers |
| Admin | `POST /admin/maintenance/assign` | Assign maintenance work |
| Maintenance | `GET /maintenance/tasks` | Retrieve assigned tasks |
| Maintenance | `PATCH /maintenance/tasks/{id}/status` | Update task status |

---

## 📌 Remaining Work

The following tasks are pending for the team:

- [ ] Connect the complaint reporting form to the backend API.
- [ ] Integrate the My Reports page with real citizen complaint data.
- [ ] Connect the Community Map to real complaint locations, if not already integrated.
- [ ] Connect the Admin Dashboard to backend APIs.
- [ ] Implement admin complaint verification and rejection actions.
- [ ] Implement worker management and maintenance assignment.
- [ ] Develop the worker dashboard and maintenance workflow.
- [ ] Integrate maintenance task status updates.
- [ ] Perform end-to-end testing across citizen, admin, and worker roles.
- [ ] Strengthen security configurations before deployment.
- [ ] Configure production environment variables, CORS, and deployment.

---

## 👩‍💻 Development Contribution

### Citizen Module & Frontend Integration

- Integrated citizen registration and login with FastAPI authentication APIs.
- Implemented frontend API request handling with JWT authorization.
- Connected the Citizen Dashboard to real user profile and complaint data.
- Added dynamic complaint statistics, search, and recent complaint display.
- Integrated the existing Admin Dashboard page into the React application.
- Configured application routes for the citizen and admin pages.

### Team Responsibilities

The remaining frontend-backend integrations, admin functionality, maintenance workflow, testing, security hardening, and deployment are pending team completion.

---

## 🔐 Security Notes

- Passwords are hashed on the backend.
- JWT authentication is used for protected API access.
- Role-based authorization is enforced by backend routes.
- Environment secrets must remain in `.env` and must never be committed to GitHub.
- Production deployment requires appropriate CORS restrictions and secure environment configuration.

---

## 📄 Project Status

CivicFlow has its core backend foundation, citizen authentication, and a backend-connected Citizen Dashboard in place. The existing Admin Dashboard has also been integrated into the frontend.

The remaining work focuses on completing API integrations, implementing administrative and maintenance workflows, testing, and deployment.

**Project Status: In Development**
