# 🚀 Pipeline-Pilot
### Cloud-Native CI/CD and Deployment Automation Platform

[![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/FastAPI-Backend-009688?logo=fastapi)](https://fastapi.tiangolo.com/)
[![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)](https://www.sqlite.org/)
[![JavaScript](https://img.shields.io/badge/Frontend-JavaScript-yellow?logo=javascript)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)
[![License](https://img.shields.io/badge/Status-Internship%20Project-informational)]()

**Pipeline-Pilot** is a project readiness validation platform designed to help developers verify essential project requirements before CI/CD pipeline execution.

Built using Python, FastAPI, SQLite, and modern web technologies, it provides automated validation checks, REST API integration, persistent validation history, and analytics through a web-based dashboard.

**Project Domain:** AI & Automation | DevOps Automation

---

## 📌 Table of Contents

- [Overview](#-overview)
- [Objectives](#-objectives)
- [Features](#-key-features)
- [Technology Stack](#-technology-stack)
- [System Architecture](#-system-architecture)
- [Validation Workflow](#-validation-workflow)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [Database Design](#-database-design)
- [Installation and Setup](#-installation-and-setup)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [Future Enhancements](#-future-enhancements)
- [Author](#-author)

## 🎯 Overview

Before a project enters a deployment workflow, its basic structure and configuration should be verified.

Pipeline-Pilot automates this process through six repository readiness checks. It generates a validation report, calculates a completion score, and stores the results for future reference.

The platform includes:

- Python-based validation engine
- FastAPI REST backend
- SQLite database integration
- Validation history and CRUD operations
- Validation analytics
- Web-based frontend dashboard

## 🎯 Objectives

- Automate essential project readiness checks.
- Identify missing project requirements.
- Generate structured validation reports.
- Maintain persistent validation history.
- Provide REST APIs for report management.
- Display validation statistics through a dashboard.
- Establish a foundation for future CI/CD automation.

## ✨ Key Features

### 1. Automated Project Validation

The validation engine performs six checks:

| Validation Check | Description |
|---|---|
| README.md | Checks project documentation |
| requirements.txt | Checks dependency file availability |
| Git Repository | Verifies Git repository presence |
| Tests Directory | Checks automated testing directory |
| Main Application | Verifies the main application file |
| CI Workflow | Checks GitHub Actions workflow availability |

Each validation generates a report containing the check results, validation score, completion percentage, and missing requirements.

**Scoring:** Passed checks ÷ Total checks × 100.

A project passing all six checks receives a score of 100%.

### 2. Validation History Management

Validation reports are stored in an SQLite database.

Supported operations:

- Create validation records
- Retrieve validation history
- Retrieve individual reports
- Update existing reports
- Delete selected reports

### 3. Validation Analytics

The analytics service provides:

- Total validations
- Successful validations
- Failed validations
- Overall success percentage
- Latest validation information

### 4. FastAPI REST API

The backend provides endpoints for project validation, health monitoring, report management, and analytics.

Interactive API documentation is available through Swagger UI.

### 5. Frontend Dashboard

The dashboard provides:

- Project validation interface
- Backend connection status
- Validation statistics
- Validation history
- Dashboard analytics
- History refresh functionality

### 6. Automated Testing

Pytest is used to test the project validation functionality, including valid projects, missing files, and invalid project paths.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API framework |
| SQLite | Persistent database |
| SQLAlchemy | Object Relational Mapper |
| HTML5 | Frontend structure |
| CSS3 | Styling and responsive layout |
| JavaScript | Frontend functionality and API communication |
| Pytest | Automated testing |
| Git | Version control |
| GitHub | Source code hosting |
| GitHub Actions | CI workflow |

**Planned technologies:** Docker, Terraform, AWS EC2, Prometheus, and Grafana.

## 🏗️ System Architecture

Pipeline-Pilot follows a modular architecture consisting of a frontend, backend API, validation services, and database storage.

```mermaid
flowchart TD
    A[User] --> B[Frontend Dashboard]
    B --> C[FastAPI Backend]
    C --> D[Project Validator]
    C --> E[Validation History Service]
    C --> F[Analytics Service]
    D --> G[SQLAlchemy ORM]
    E --> G
    F --> G
    G --> H[(SQLite Database)]
    C --> I[Validation Results]
    I --> B
```

### Architecture Components

- **Frontend:** Provides the user interface.
- **FastAPI:** Handles API requests and responses.
- **Project Validator:** Performs six readiness checks.
- **History Service:** Manages validation records.
- **Analytics Service:** Calculates validation statistics.
- **SQLAlchemy:** Handles database interaction.
- **SQLite:** Stores validation records persistently.

## 🔄 Validation Workflow

1. User opens the Pipeline-Pilot dashboard.
2. User enters a project path or repository URL.
3. Frontend sends a request to the backend.
4. FastAPI processes the validation request.
5. The validation engine performs six readiness checks.
6. A validation report and score are generated.
7. The report is stored in the SQLite database.
8. Dashboard history and analytics display the results.

### Example Successful Validation

| Metric | Result |
|---|---|
| Validation Status | PASS |
| Checks Completed | 6/6 |
| Completion Percentage | 100% |
| Missing Requirements | None |

## 📂 Project Structure

```text
Pipeline-Pilot/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── backend/
│   └── app/
│       ├── main.py
│       ├── database/
│       │   ├── __init__.py
│       │   ├── connection.py
│       │   └── models.py
│       ├── services/
│       │   ├── project_validator.py
│       │   ├── validation_history.py
│       │   └── validation_analytics.py
│       └── data/
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── docs/
├── tests/
│   └── test_pipeline.py
│
├── .gitignore
├── pytest.ini
├── requirements.txt
└── README.md
```

*Note: The structure above is a project overview. Local database files and validation history data are excluded from version control.*

## 🔌 API Documentation

| Endpoint | Method | Description |
|---|---|---|
| `/` | GET | API service information |
| `/health` | GET | Backend health check |
| `/validate` | POST | Validate a project |
| `/history` | GET | Retrieve validation history |
| `/history/summary` | GET | Retrieve validation analytics |
| `/history/{report_id}` | GET | Retrieve an individual report |
| `/history/{report_id}` | PUT | Update a report |
| `/history/{report_id}` | DELETE | Delete a report |

### Swagger Documentation

Open the following URL to explore and test the API:

[Pipeline-Pilot Swagger UI](https://pipeline-pilot-api.onrender.com/docs)

## 🗄️ Database Design

Pipeline-Pilot uses SQLite with SQLAlchemy for persistent validation record storage.

| Property | Details |
|---|---|
| Database | SQLite |
| ORM | SQLAlchemy |
| Database File | `backend/app/data/pipeline_pilot.db` |
| Table | `validation_records` |

The validation records table stores:

- Unique report ID
- Timestamp
- Complete validation report

The database supports CRUD operations through the backend API.

## 💻 Installation and Setup

### Prerequisites

- Python 3.x
- Git
- Visual Studio Code
- Modern web browser
- VS Code Live Server extension

### Step 1: Clone the Repository

```bash
git clone https://github.com/moulika14/Pipeline-Pilot.git
cd Pipeline-Pilot
```

### Step 2: Create a Virtual Environment

```bash
py -m venv venv
```

### Step 3: Activate the Environment

```powershell
.\venv\Scripts\Activate.ps1
```

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Start the Backend

```bash
py -m uvicorn backend.app.main:app --reload --host 127.0.0.1 --port 8000
```

Backend URL:

`http://127.0.0.1:8000`

### Step 6: Open API Documentation

`http://127.0.0.1:8000/docs`

### Step 7: Start the Frontend

1. Open the project in VS Code.
2. Navigate to the `frontend` folder.
3. Right-click `index.html`.
4. Select **Open with Live Server**.
5. Keep the backend running while using the dashboard.

## 🧪 Testing

Automated tests are executed using Pytest.

Run the test suite:

```bash
py -m pytest -v
```

### Latest Verified Regression Test Results

| Test Case | Result |
|---|---|
| `test_valid_project` | PASSED |
| `test_missing_files` | PASSED |
| `test_invalid_project_path` | PASSED |

**Verified result: 3 passed in 0.19 seconds.**

Additional manual and integration testing covered backend health, validation requests, history retrieval, analytics, database operations, and frontend-backend communication.

## 🌐 Deployment

Pipeline-Pilot is deployed using separate frontend and backend hosting services.

| Component | Platform | Link |
|---|---|---|
| Frontend | Vercel | [Live Application](https://pipeline-pilot-frontend-flame.vercel.app/) |
| Backend | Render | [Backend API](https://pipeline-pilot-api.onrender.com/) |
| API Documentation | FastAPI Swagger | [Explore API](https://pipeline-pilot-api.onrender.com/docs) |
| Source Code | GitHub | [Repository](https://github.com/moulika14/Pipeline-Pilot) |

## 🚀 Future Enhancements

The following are planned improvements and are not part of the currently implemented feature set:

- Advanced CI/CD pipeline automation
- Docker-based application containerization
- Automated cloud deployment
- AWS EC2 integration
- Infrastructure provisioning using Terraform
- Application monitoring using Prometheus
- Monitoring dashboards using Grafana
- Deployment failure detection and recovery
- Deployment status monitoring

## 👩‍💻 Author

**Moulika R**

BE Computer Science and Engineering (AI & ML)

- GitHub: [@moulika14](https://github.com/moulika14)
- Project Repository: [Pipeline-Pilot](https://github.com/moulika14/Pipeline-Pilot)

---

*Pipeline-Pilot — Making Project Readiness Validation Simpler and More Structured.*

