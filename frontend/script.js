
const API_BASE_URL = "http://127.0.0.1:8000";

const form = document.getElementById("validationForm");
const button = document.getElementById("validateButton");
const loading = document.getElementById("loading");
const errorBox = document.getElementById("error");
const resultBox = document.getElementById("result");
const historyList = document.getElementById("historyList");
const refreshButton = document.getElementById("refreshButton");
const apiStatus = document.getElementById("apiStatus");

// API REQUEST HANDLER

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options.headers
        }
    });

    let data;

    try {
        data = await response.json();
    } catch {
        throw new Error("Invalid response received from server.");
    }

    if (!response.ok) {
        throw new Error(
            data.detail || `Request failed with status ${response.status}`
        );
    }

    return data;
}

// API CONNECTION STATUS

async function checkAPI() {
    try {
        await apiRequest("/health");

        apiStatus.textContent = "API Connected";
        apiStatus.classList.remove("api-offline");
        apiStatus.classList.add("api-online");

    } catch {
        apiStatus.textContent = "API Disconnected";
        apiStatus.classList.remove("api-online");
        apiStatus.classList.add("api-offline");
    }
}

// LOAD DASHBOARD ANALYTICS

async function loadSummary() {
    try {
        const data = await apiRequest("/history/summary");

        document.getElementById("total").textContent =
            data.total_validations ?? 0;

        document.getElementById("successful").textContent =
            data.successful_validations ?? 0;

        document.getElementById("failed").textContent =
            data.failed_validations ?? 0;

        document.getElementById("successRate").textContent =
            `${data.success_rate ?? 0}%`;

    } catch (error) {
        console.error("Summary loading failed:", error);
    }
}

// FORMAT HISTORY DATE

function formatDate(timestamp) {
    if (!timestamp) return "N/A";

    const date = new Date(timestamp);

    if (Number.isNaN(date.getTime())) {
        return timestamp;
    }

    return date.toLocaleString();
}

// LOAD VALIDATION HISTORY

async function loadHistory() {
    historyList.textContent = "Loading validation history...";

    try {
        const data = await apiRequest("/history");

        historyList.replaceChildren();

        if (!data.history || data.history.length === 0) {
            historyList.textContent =
                "No validation records found. Validate a project to get started.";
            return;
        }

        data.history.forEach(item => {
            const report = item.report || {};

            const container = document.createElement("div");
            container.className = "history-item";

            const title = document.createElement("strong");
            title.className = "history-project";
            title.textContent =
                report.project_path || "Unknown project";

            const details = document.createElement("div");
            details.className = "history-details";

            details.textContent =
                `Status: ${report.status || "Unknown"} | ` +
                `Score: ${report.score ?? "N/A"} | ` +
                `Date: ${formatDate(item.timestamp)}`;

            container.append(title, details);
            historyList.appendChild(container);
        });

    } catch (error) {
        historyList.textContent =
            `Unable to load validation history: ${error.message}`;
    }
}

// REFRESH DASHBOARD

async function refreshDashboard() {
    refreshButton.disabled = true;
    refreshButton.textContent = "Refreshing...";

    try {
        await Promise.all([
            loadSummary(),
            loadHistory(),
            checkAPI()
        ]);
    } finally {
        refreshButton.disabled = false;
        refreshButton.textContent = "↻ Refresh";
    }
}

// DISPLAY VALIDATION RESULTS

function displayResults(report) {
    const result = document.createElement("div");
    result.className = "result";

    const heading = document.createElement("h3");
    heading.className = report.status || "WARNING";
    heading.textContent = `Status: ${report.status || "Unknown"}`;

    const score = document.createElement("p");
    score.textContent =
        `Validation Score: ${report.score ?? "N/A"} ` +
        `(${report.percentage ?? 0}%)`;

    const message = document.createElement("p");
    message.textContent = report.message || "Validation completed.";

    const list = document.createElement("ul");

    Object.entries(report.checks || {}).forEach(([name, passed]) => {
        const item = document.createElement("li");

        item.textContent =
            `${passed ? "✓" : "✗"} ${name}: ` +
            `${passed ? "PASS" : "FAIL"}`;

        item.className = passed ? "PASS" : "FAIL";

        list.appendChild(item);
    });

    result.append(heading, score, message, list);
    resultBox.replaceChildren(result);
}

// PROJECT VALIDATION

form.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (button.disabled) return;

    const projectPath =
        document.getElementById("projectPath").value.trim();

    if (!projectPath) {
        errorBox.textContent = "Please enter a valid project directory.";
        errorBox.hidden = false;
        return;
    }

    button.disabled = true;
    button.textContent = "Validating...";
    loading.hidden = false;
    errorBox.hidden = true;
    resultBox.replaceChildren();

    try {
        const data = await apiRequest("/validate", {
            method: "POST",
            body: JSON.stringify({
                project_path: projectPath
            })
        });

        if (!data.validation) {
            throw new Error("Validation report was not returned.");
        }

        displayResults(data.validation);

        await Promise.all([
            loadSummary(),
            loadHistory()
        ]);

    } catch (error) {
        errorBox.textContent =
            `Validation failed: ${error.message}`;

        errorBox.hidden = false;

    } finally {
        loading.hidden = true;
        button.disabled = false;
        button.textContent = "Validate Project";
    }
});

// REFRESH BUTTON

refreshButton.addEventListener("click", refreshDashboard);

// INITIAL DASHBOARD LOAD

async function initializeDashboard() {
    await checkAPI();

    await Promise.all([
        loadSummary(),
        loadHistory()
    ]);
}

initializeDashboard();
