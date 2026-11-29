# Pipeline-Pilot
### Cloud-Native CI/CD and Deployment Automation Platform

**An automated project readiness validation and CI/CD support platform built with Python, FastAPI, SQLite, and modern DevOps tools.**

Pipeline-Pilot aims to simplify project validation and support a structured CI/CD workflow. It provides automated readiness checks, persistent validation history, REST API integration, and analytics to help developers assess whether a project is ready for pipeline execution.

The platform currently includes a Python-based validation engine, FastAPI backend, SQLite database integration, CRUD operations, validation analytics, and a web-based frontend dashboard.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Project Objectives](#2-project-objectives)
3. [Key Features](#3-key-features)
4. [Technology Stack](#4-technology-stack)
5. [System Architecture](#5-system-architecture)
6. [Project Structure](#6-project-structure)
7. [Validation Workflow](#7-validation-workflow)
8. [API Documentation](#8-api-documentation)
9. [Database Design](#9-database-design)
10. [Frontend Dashboard](#10-frontend-dashboard)
11. [Installation and Setup](#11-installation-and-setup)
12. [Testing and Debugging](#12-testing-and-debugging)
13. [Project Documentation](#13-project-documentation)
14. [Development Roadmap](#14-development-roadmap)
15. [Future Enhancements](#15-future-enhancements)
16. [Author](#16-author)

---

## 1. Project Overview

Pipeline-Pilot is designed to automate essential project readiness checks before CI/CD pipeline execution.

Before a project enters a deployment workflow, it is important to verify that its basic structure and configuration are available. Pipeline-Pilot performs six automated checks and generates a structured validation report.

The platform also maintains validation records in an SQLite database, provides REST API endpoints for accessing and managing reports, and displays validation analytics through a frontend dashboard.

**Project Domain:** AI & Automation / DevOps Automation

**Project Status:** Core validation, database, API, analytics, and frontend integration implemented. Additional CI/CD and cloud deployment modules are planned.

---

## 2. Project Objectives

- Automate project readiness validation.
- Verify essential project files and infrastructure.
- Identify missing project requirements.
- Integrate automated testing into development workflows.
- Support CI/CD using GitHub Actions.
- Maintain persistent validation reports.
- Provide REST APIs for validation and report management.
- Display validation history and analytics.
- Support future containerization and cloud deployment.
- Enable future monitoring through Prometheus and Grafana.

---

## 3. Key Features

### 3.1 Automated Project Validator

The validation engine checks whether a project meets essential requirements before pipeline execution.

**Six validation checks:**

| Check | Description |
|---|---|
| README.md | Verifies project documentation |
| requirements.txt | Checks dependency file availability |
| Git Repository | Verifies Git repository presence |
| Tests Directory | Checks automated testing directory |
| Main Application | Verifies the main application file |
| CI Workflow | Checks GitHub Actions workflow availability |

**Validation report includes:**

- PASS, WARNING, or FAIL status
- Validation score
- Completion percentage
- Missing requirements
- Project path
- Status message

A fully valid project achieves a score of **6/6 (100%)**.

### 3.2 Validation History Management

The platform stores validation reports persistently using SQLite.

Supported operations:

- **Create:** Save new validation reports.
- **Read:** Retrieve all reports or an individual report.
- **Update:** Modify an existing report.
- **Delete:** Remove a selected validation record.

### 3.3 Validation Analytics

The analytics module provides an overview of project validation activity.

Key capabilities:

- Total validations performed.
- Number of successful validations.
- Number of failed validations.
- Overall success percentage.
- Latest validation report.

**Analytics API:** `GET /history/summary`

### 3.4 FastAPI REST API

The backend exposes REST API endpoints for project validation, health monitoring, history retrieval, analytics, and database operations.

Interactive API documentation is available through Swagger UI.

### 3.5 Frontend Dashboard

The web-based frontend provides:

- Pipeline dashboard.
- Backend API connection status.
- Validation statistics.
- Project validator interface.
- Validation history.
- History refresh functionality.

The frontend communicates with the FastAPI backend to display validation information.

### 3.6 Automated Testing

Pytest is used to test the project validation functionality.

The current test suite covers:

- Valid project validation.
- Missing project files.
- Invalid project paths.

---

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| Python | Backend development |
| FastAPI | REST API framework |
| SQLite | Persistent database |
| SQLAlchemy | Object Relational Mapper |
| HTML | Frontend structure |
| CSS | Frontend styling |
| JavaScript | Frontend functionality and API communication |
| Pytest | Automated testing |
| Git | Version control |
| GitHub | Source code hosting |
| GitHub Actions | CI workflow |
| Docker | Planned containerization |
| Terraform | Planned infrastructure provisioning |
| AWS EC2 | Planned cloud deployment |
| Prometheus | Planned monitoring |
| Grafana | Planned monitoring visualization |

---

## 5. System Architecture

Pipeline-Pilot follows a modular architecture consisting of a frontend, backend API, validation services, and persistent database storage.

```text
             USER
               |
               v
       FRONTEND DASHBOARD
         HTML / CSS / JS
               |
               v
            FASTAPI
            BACKEND
               |
        +------+--------+
        |               |
        v               v
 PROJECT VALIDATOR   HISTORY &
                     ANALYTICS
        |               |
        +-------+-------+
                |
                v
        SQLITE DATABASE
        SQLAlchemy ORM
                |
                v
       VALIDATION REPORTS
```

**Architecture components:**

1. Frontend – Provides the user interface.
2. FastAPI – Handles incoming API requests.
3. Project Validator – Performs six readiness checks.
4. History Service – Manages validation records.
5. Analytics Service – Calculates validation statistics.
6. SQLite Database – Stores validation reports persistently.

---

## 6. Project Structure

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
│       │
│       ├── database/
│       │   ├── __init__.py
│       │   ├── connection.py
│       │   └── models.py
│       │
│       ├── services/
│       │   ├── project_validator.py
│       │   ├── validation_history.py
│       │   └── validation_analytics.py
│       │
│       └── data/
│           └── validation_history.json
│
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
│
├── docs/
│   ├── architecture.md
│   ├── database-schema.md
│   ├── development-task-list.md
│   ├── feature-breakdown.md
│   ├── feature-prioritization.md
│   ├── module-breakdown.md
│   ├── project-modules.md
│   ├── requirements.md
│   └── day12_testing_report.md
│
├── docker/
├── monitoring/
│   ├── grafana/
│   └── prometheus/
│
├── terraform/
│
├── tests/
│   └── test_pipeline.py
│
├── .gitignore
├── pytest.ini
├── requirements.txt
└── README.md
```

*Note: The SQLite database file and local validation history data are excluded from version control.*

---

## 7. Validation Workflow

The project validation process follows these steps:

1. User opens the Pipeline-Pilot dashboard.
2. User navigates to the Project Validator.
3. User enters the local project directory path.
4. Frontend sends a request to the FastAPI backend.
5. The validation engine performs six readiness checks.
6. A validation result and score are generated.
7. The report is stored in the SQLite database.
8. Dashboard analytics and validation history display the results.

**Example successful validation:**

| Metric | Result |
|---|---|
| Validation Status | PASS |
| Checks Completed | 6/6 |
| Completion Percentage | 100% |
| Missing Requirements | None |

---

## 8. API Documentation

The FastAPI backend provides the following endpoints.

| Endpoint | Method | Description |
|---|---|---|
| `/` | GET | Displays API service information |
| `/health` | GET | Checks backend health |
| `/validate` | POST | Validates a project and saves its report |
| `/history` | GET | Retrieves all validation reports |
| `/history/summary` | GET | Retrieves validation analytics |
| `/history/{report_id}` | GET | Retrieves a specific validation report |
| `/history/{report_id}` | PUT | Updates a validation report |
| `/history/{report_id}` | DELETE | Deletes a validation report |

### Example: Project Validation

**Endpoint:** `POST /validate`

Request body:

```json
{
  "project_path": "C:\\path\\to\\project"
}
```

The API checks the project structure and stores the generated validation report.

### Example: Health Check

**Endpoint:** `GET /health`

Example response:

```json
{
  "status": "healthy",
  "service": "PipelinePilot API"
}
```

### Example: Validation Analytics

**Endpoint:** `GET /history/summary`

Returns:

- Total validations.
- Successful validations.
- Failed validations.
- Success rate.
- Latest validation information.

### API Testing

FastAPI provides interactive Swagger documentation at:

`http://127.0.0.1:8000/docs`

---

## 9. Database Design

Pipeline-Pilot uses SQLite for persistent storage of validation reports.

**Database Configuration:**

| Property | Details |
|---|---|
| Database | SQLite |
| ORM | SQLAlchemy |
| Database File | `backend/app/data/pipeline_pilot.db` |
| Table | `validation_records` |

### Validation Records Table

| Column | Data Type | Description |
|---|---|---|
| id | VARCHAR | Unique validation record ID (Primary Key) |
| timestamp | VARCHAR | Validation date and time |
| report | JSON | Complete validation report |

The existing JSON validation history was migrated into SQLite. The original JSON file is preserved as a backup.

The database supports Create, Read, Update, and Delete operations through the API.

Detailed database documentation is available in [Database Schema](docs/database-schema.md).

---

## 10. Frontend Dashboard

The Pipeline-Pilot frontend provides a responsive interface for interacting with the backend services.

### Dashboard Capabilities

- Displays backend API connection status.
- Shows total validation count.
- Displays successful and failed validation counts.
- Shows overall validation success rate.
- Provides project validation functionality.
- Displays validation history.
- Allows users to refresh dashboard information.

### Day 13 – UI/UX Enhancement and Responsive Design

The frontend was improved to provide a cleaner, more consistent, and user-friendly dashboard experience.

**UI/UX Improvements:**

- Improved dashboard layout and visual consistency.
- Applied a consistent navy and cyan color scheme.
- Enhanced typography, spacing, cards, buttons, and navigation.
- Improved API connection status visibility.
- Enhanced validation result and history presentation.

**Responsive Design Improvements:**

- Added responsive layouts for desktop and laptop screens.
- Adjusted dashboard layout for tablet screens.
- Optimized navigation, cards, forms, and spacing for mobile screens.
- Improved content alignment across different screen sizes.

**Performance and Code Quality Improvements:**

- Used reusable API request handling.
- Used asynchronous JavaScript operations.
- Used `Promise.all()` for parallel dashboard updates.
- Improved loading indicators and error handling.
- Used safe DOM manipulation with `textContent` and `replaceChildren()`.
- Added reduced-motion accessibility support.

**Technologies:** HTML, CSS, JavaScript, FastAPI.

The frontend communicates with FastAPI through REST API requests while retaining the existing validation and history functionality.

---

## 11. Installation and Setup

Follow these steps to run Pipeline-Pilot locally on Windows.

### Prerequisites

- Python installed.
- Git installed.
- Visual Studio Code.
- A modern web browser.
- VS Code Live Server extension for frontend execution.

### Step 1: Clone the Repository

```bash
git clone https://github.com/moulika14/Pipeline-Pilot.git
cd Pipeline-Pilot
```

### Step 2: Create a Virtual Environment

```powershell
py -m venv venv
```

### Step 3: Activate the Virtual Environment

```powershell
.\venv\Scripts\Activate.ps1
```

### Step 4: Install Dependencies

```bash
pip install -r requirements.txt
```

### Step 5: Start the Backend

```bash
py -m uvicorn backend.app.main:app --reload
```

Backend URL:

`http://127.0.0.1:8000`

### Step 6: Access API Documentation

Open:

`http://127.0.0.1:8000/docs`

### Step 7: Start the Frontend

1. Open the project in Visual Studio Code.
2. Navigate to the `frontend` folder.
3. Right-click `index.html`.
4. Select **Open with Live Server**.

The frontend will open in your browser.

**Important:** Keep the backend server running while using the frontend.

---

## 12. Testing and Debugging

Testing and debugging activities were carried out as part of Day 12 of the UNAI TECH Virtual Internship Program 2026.

### Types of Testing

- Unit Testing
- Functional Testing
- Integration Testing
- System Testing
- Regression Testing
- Manual Testing

### Automated Testing

Run the test suite using:

```bash
py -m pytest -v
```

### Latest Regression Test Results

| Test Case | Result |
|---|---|
| `test_valid_project` | PASSED |
| `test_missing_files` | PASSED |
| `test_invalid_project_path` | PASSED |

**Latest verified result: 3 passed in 0.19 seconds.**

### Manual and Integration Testing

The following components were tested:

- Backend health endpoint.
- Valid and invalid project validation.
- Validation history retrieval.
- Validation analytics.
- Database CRUD operations.
- Invalid and deleted report handling.
- Frontend and backend integration.
- Frontend project validation.
- Validation history refresh.

### Testing Observations

The following observations were documented during testing:

1. One older historical record contains incomplete report information.
2. One record was not classified as successful or failed in the analytics summary.
3. The generic Swagger update payload replaced an existing report with placeholder data during testing.

These observations are documented for future improvement and have not been marked as fixed.

**Detailed Report:** [Day 12 Testing and Debugging Report](docs/day12_testing_report.md)

---

## 13. Project Documentation

Detailed project documentation is maintained in the `docs/` directory.

| Document | Description |
|---|---|
| [Project Modules](docs/project-modules.md) | Overview of project modules |
| [Architecture](docs/architecture.md) | System architecture |
| [Requirements](docs/requirements.md) | Project requirements |
| [Feature Breakdown](docs/feature-breakdown.md) | Feature-level details |
| [Module Breakdown](docs/module-breakdown.md) | Module-level details |
| [Feature Prioritization](docs/feature-prioritization.md) | Feature priorities |
| [Development Task List](docs/development-task-list.md) | Development activities |
| [Database Schema](docs/database-schema.md) | Database design |
| [Day 12 Testing Report](docs/day12_testing_report.md) | Testing cases and results |

---

## 14. Development Roadmap

The project is being developed in phases.

1. Project foundation and repository setup.
2. Project validation and automated testing.
3. Validation history and API integration.
4. Validation analytics and summary.
5. SQLite database integration and CRUD operations.
6. Frontend and backend integration.
7. Testing and debugging.
8. UI/UX enhancement, responsive design, and frontend optimization.

---

## 15. Future Enhancements

The following capabilities represent planned development work and are not yet claimed as implemented.

- Advanced CI/CD pipeline automation.
- Docker-based application containerization.
- Automated cloud deployment.
- AWS EC2 integration.
- Infrastructure provisioning using Terraform.
- Application monitoring using Prometheus.
- Monitoring dashboards using Grafana.
- Deployment failure detection and recovery.
- Deployment status monitoring.

---

## 16. Author

**Moulika R**

BE Computer Science and Engineering (AI & ML)

GitHub: [github.com/moulika14](https://github.com/moulika14)

Project Repository: [Pipeline-Pilot](https://github.com/moulika14/Pipeline-Pilot)

---

**Pipeline-Pilot – Making Project Readiness Validation Simpler and More Structured.**