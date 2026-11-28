
# Pipeline-Pilot – Day 12 Testing and Debugging Report

**Intern:** Moulika R  
**Organization:** UNAI TECH  
**Program:** Virtual Internship Program 2026  
**Domain:** AI & Automation  
**Project:** Pipeline-Pilot  
**Activity:** Day 12 – Testing and Debugging

## 1. Objective

The objective of Day 12 was to test Pipeline-Pilot features, verify frontend and backend integration, check database operations, identify unexpected behavior, and perform regression testing.

## 2. Types of Testing

- Unit Testing – Testing individual functions using Pytest.
- Functional Testing – Verifying application features.
- Integration Testing – Checking frontend, backend, and database communication.
- System Testing – Testing the complete application.
- Regression Testing – Re-running existing tests after changes.
- Manual Testing – Testing API endpoints and frontend features through Swagger UI and the browser.

## 3. Test Environment

| Component | Technology |
|---|---|
| Programming Language | Python |
| Backend | FastAPI |
| Frontend | HTML, CSS, JavaScript |
| Database | SQLite |
| API Testing | Swagger UI |
| Unit Testing | Pytest |
| IDE | Visual Studio Code |
| Version Control | Git and GitHub |

## 4. Test Cases and Results

| Test ID | Module | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|---|
| TC-01 | Unit Testing | Valid project | Test passes | Passed | PASS |
| TC-02 | Unit Testing | Missing files | Missing files detected | Passed | PASS |
| TC-03 | Unit Testing | Invalid project path | Invalid path handled | Passed | PASS |
| TC-04 | API | Backend health | Healthy response | Healthy response received | PASS |
| TC-05 | Validator | Valid project validation | All checks pass | 6/6, 100% | PASS |
| TC-06 | Validator | Invalid project path | Validation failure returned | Invalid path detected | PASS |
| TC-07 | History | Retrieve validation history | Records displayed | Records retrieved | PASS |
| TC-08 | Analytics | Retrieve summary | Summary returned | Summary received; one record unclassified | PASS* |
| TC-09 | Database | Retrieve existing report | Report returned | HTTP 200 | PASS |
| TC-10 | Database | Update report | Report updated | HTTP 200; placeholder data stored | PASS* |
| TC-11 | Database | Delete report | Report deleted | HTTP 200 | PASS |
| TC-12 | Database | Retrieve deleted report | Not found response | HTTP 404 | PASS |
| TC-13 | API | Invalid report ID | Error response | HTTP 404 | PASS |
| TC-14 | Frontend | Dashboard and API integration | Dashboard displays API data | API Connected | PASS |
| TC-15 | Frontend | Project validation through UI | Result displayed | PASS, 6/6 | PASS |
| TC-16 | Frontend | Refresh validation history | Latest record displayed | Confirmed | PASS |
| TC-17 | Regression | Run Pytest again | All tests pass | 3 tests passed | PASS |

*PASS indicates the API operation returned successfully; observations are documented below.

## 5. Regression Testing

Command executed:

`py -m pytest -v`

Results:
- test_valid_project – PASSED
- test_missing_files – PASSED
- test_invalid_project_path – PASSED

**Final Result: 3 passed in 0.19 seconds.**

## 6. Bugs and Observations

### Observation 1: Incomplete Historical Record

One older validation record contains incomplete report information. It appears as an unknown project or status in the frontend and is not classified as successful or failed in the analytics summary.

### Observation 2: Analytics Classification

The dashboard displayed 19 total validations, 12 successful validations, and 6 failed validations. One record was not classified as either successful or failed.

### Observation 3: Update API Payload

The update endpoint returned a successful response, but the generic Swagger placeholder payload (`additionalProp1`) replaced the original report content. The update payload and its documentation should be improved.

These observations were documented for future improvement and have not been marked as fixed.

## 7. Testing Summary

- Backend health endpoint verified.
- Valid and invalid project paths tested.
- Validation history and analytics endpoints tested.
- Database CRUD operations tested.
- Frontend and backend integration verified.
- Frontend validation and history refresh tested.
- Invalid and deleted report handling verified.
- Regression testing completed successfully.

**Regression Result: 3/3 tests passed.**

## 8. Conclusion

Day 12 testing and debugging activities were carried out for Pipeline-Pilot. The core application features, API endpoints, database operations, and frontend integration were tested. All three existing automated unit tests passed during regression testing.

Historical data-quality and update-payload observations were identified and documented for future improvement.
