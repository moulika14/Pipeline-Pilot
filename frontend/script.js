
/* =========================================================
   PIPELINE-PILOT FRONTEND
   Backend: http://127.0.0.1:8000
========================================================= */

const API_BASE = "https://pipeline-pilot-api.onrender.com";
const PAGE_SIZE = 7;

const CHECK_NAMES = [
    "README.md",
    "requirements.txt",
    "Git repository",
    "Tests directory",
    "Main application",
    "CI workflow"
];

let allReports = [];
let filteredReports = [];
let currentPage = 1;
let currentReportId = null;
let progressTimer = null;
let progressValue = 0;
let latestReport = null;

/* ---------------- DOM HELPERS ---------------- */

const $ = (id) => document.getElementById(id);

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function getReport(record) {
    return record?.report || record?.validation || record || {};
}

function getRepository(report) {
    return report?.project_path ||
        report?.project_url ||
        report?.repository_url ||
        report?.repository ||
        "Unknown repository";
}

function normalizeStatus(status) {
    const value = String(status || "").toUpperCase();
    return value === "PASS" || value === "SUCCESS" ? "PASS" : "FAIL";
}

function getChecks(report) {
    const checks = report?.checks || {};

    if (Array.isArray(checks)) {
        return checks.map((item, index) => {
            if (typeof item === "string") {
                return { name: item, passed: true };
            }

            return {
                name: item.name || item.check || CHECK_NAMES[index] || "Validation check",
                passed: item.passed ?? item.success ?? (item.status === "PASS"),
                detail: item.message || item.detail || ""
            };
        });
    }

    return Object.entries(checks).map(([name, value]) => {
        if (typeof value === "object" && value !== null) {
            const status = String(value.status || "").toUpperCase();

            return {
                name,
                passed: value.passed ?? value.success ?? status === "PASS",
                detail: value.message || value.detail || ""
            };
        }

        return {
            name,
            passed: value === true || String(value).toUpperCase() === "PASS",
            detail: ""
        };
    });
}

function getPassedCount(report) {
    const checks = getChecks(report);
    if (checks.length) return checks.filter(check => check.passed).length;

    const score = String(report?.score || "0/6");
    const match = score.match(/^(\d+)/);
    return match ? Number(match[1]) : 0;
}

function getFailedCount(report) {
    const checks = getChecks(report);
    if (checks.length) return checks.filter(check => !check.passed).length;

    const total = 6;
    return Math.max(0, total - getPassedCount(report));
}

function getPercentage(report) {
    if (Number.isFinite(Number(report?.percentage))) {
        return Number(report.percentage);
    }

    const checks = getChecks(report);
    if (checks.length) {
        return Math.round((getPassedCount(report) / checks.length) * 100);
    }

    const score = String(report?.score || "0/6");
    const match = score.match(/^(\d+)\s*\/\s*(\d+)/);

    return match && Number(match[2])
        ? Math.round((Number(match[1]) / Number(match[2])) * 100)
        : 0;
}

function getScore(report) {
    if (report?.score !== undefined) return String(report.score);

    const checks = getChecks(report);
    return `${getPassedCount(report)}/${checks.length || 6}`;
}

function formatDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleString([], {
        year: "numeric",
        month: "short",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function formatShortDate(value) {
    if (!value) return "—";

    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString([], {
        month: "short",
        day: "numeric"
    });
}

async function apiRequest(endpoint, options = {}) {
    const response = await fetch(`${API_BASE}${endpoint}`, {
        ...options,
        headers: {
            ...(options.body ? { "Content-Type": "application/json" } : {}),
            ...options.headers
        }
    });

    const text = await response.text();
    let data = {};

    try {
        data = text ? JSON.parse(text) : {};
    } catch {
        data = { detail: text };
    }

    if (!response.ok) {
        throw new Error(
            data.detail || data.message || `Request failed (${response.status})`
        );
    }

    return data;
}

/* ---------------- TOAST NOTIFICATIONS ---------------- */

function showToast(message, type = "info") {
    const container = $("toast-container");
    const toast = document.createElement("div");

    toast.className = `toast ${type}`;
    toast.textContent = message;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = "0";
        toast.style.transform = "translateX(12px)";
        setTimeout(() => toast.remove(), 250);
    }, 3200);
}

/* ---------------- PAGE NAVIGATION ---------------- */

function navigateTo(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    document.querySelectorAll(".nav-item").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    const target = $(`page-${pageName}`);
    if (!target) return;

    target.classList.add("active");

    const labels = {
        dashboard: "Dashboard",
        validate: "Validate Project",
        history: "Validation History"
    };

    $("breadcrumb-current").textContent = labels[pageName] || pageName;

    if (pageName === "dashboard") loadDashboard();
    if (pageName === "history") loadHistory();
}

document.querySelectorAll(".nav-item").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.page);
    });
});

document.querySelectorAll("[data-navigate]").forEach(button => {
    button.addEventListener("click", () => {
        navigateTo(button.dataset.navigate);
    });
});

$("view-history-after-validation").addEventListener("click", () => {
    navigateTo("history");
});

/* ---------------- API CONNECTION ---------------- */

async function checkAPI() {
    try {
        await apiRequest("/health");
        $("insight-api").textContent = "Connected";
    } catch {
        $("insight-api").textContent = "Unavailable";
    }
}

/* ---------------- DASHBOARD ---------------- */

async function loadDashboard() {
    await Promise.all([
        loadSummary(),
        loadHistoryData(),
        checkAPI()
    ]);

    renderDashboardCharts();
}

async function loadSummary() {
    try {
        const summary = await apiRequest("/history/summary");

        const total = Number(
            summary.total_validations ?? summary.total_reports ?? 0
        );

        const successful = Number(
            summary.successful ?? summary.successful_validations ?? 0
        );

        const failed = Number(
            summary.failed ?? summary.failed_validations ?? 0
        );

        const rate = Number(
            summary.success_rate ??
            (total ? (successful / total) * 100 : 0)
        );

        $("stat-total").textContent = total;
        $("stat-success").textContent = successful;
        $("stat-failed").textContent = failed;
        $("stat-rate").textContent = `${Math.round(rate)}%`;

        $("donut-total").textContent = total;
        $("legend-success").textContent = successful;
        $("legend-failed").textContent = failed;

        $("insight-performance").textContent =
            total ? `${Math.round(rate)}% success rate` : "No data yet";

        $("insight-records").textContent =
            `${total} report${total === 1 ? "" : "s"}`;

        const successDegrees = total ? (successful / total) * 360 : 0;

        $("donut-chart").style.background =
            `conic-gradient(#16a36a 0deg ${successDegrees}deg, #e36a71 ${successDegrees}deg 360deg)`;

    } catch (error) {
        console.error("Summary error:", error);
        showToast("Could not load dashboard summary.", "error");
    }
}

async function loadHistoryData() {
    try {
        const data = await apiRequest("/history");

        allReports = Array.isArray(data.history)
            ? data.history
            : Array.isArray(data)
                ? data
                : [];

        renderDashboardCharts();

    } catch (error) {
        console.error("History data error:", error);
        allReports = [];
    }
}

function renderDashboardCharts() {
    renderActivityChart();
}

function renderActivityChart() {
    const chart = $("activity-chart");

    const reports = [...allReports]
        .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp))
        .slice(-7);

    if (!reports.length) {
        chart.innerHTML = `<div class="chart-empty">No validation activity yet</div>`;
        return;
    }

    const values = reports.map(record => {
        const report = getReport(record);

        return {
            label: formatShortDate(record.timestamp),
            percentage: Math.max(0, Math.min(100, getPercentage(report)))
        };
    });

    chart.innerHTML = values.map(item => `
        <div class="bar-column">
            <div class="bar-track" title="${item.percentage}%">
                <div class="bar-fill" style="height:${item.percentage}%"></div>
            </div>
            <span class="bar-label">${escapeHTML(item.label)}</span>
        </div>
    `).join("");
}

/* ---------------- VALIDATION PROGRESS ---------------- */

function startProgress() {
    progressValue = 0;

    $("progress-area").classList.remove("hidden");
    $("progress-title").textContent = "Preparing validation...";
    $("progress-percent").textContent = "0%";
    $("progress-fill").style.width = "0%";

    document.querySelectorAll(".progress-steps span").forEach(step => {
        step.classList.remove("done");
    });

    const steps = [
        "Checking repository...",
        "Inspecting project structure...",
        "Checking CI workflow...",
        "Generating validation report..."
    ];

    progressTimer = setInterval(() => {
        if (progressValue < 90) {
            progressValue += Math.floor(Math.random() * 7) + 2;
            progressValue = Math.min(progressValue, 90);
        }

        $("progress-percent").textContent = `${progressValue}%`;
        $("progress-fill").style.width = `${progressValue}%`;

        const stepIndex = Math.min(
            3,
            Math.floor(progressValue / 25)
        );

        $("progress-title").textContent = steps[stepIndex];

        document.querySelectorAll(".progress-steps span").forEach((step, index) => {
            step.classList.toggle("done", index < stepIndex);
        });

    }, 450);
}

function finishProgress() {
    clearInterval(progressTimer);

    progressValue = 100;
    $("progress-percent").textContent = "100%";
    $("progress-fill").style.width = "100%";
    $("progress-title").textContent = "Validation completed";

    document.querySelectorAll(".progress-steps span").forEach(step => {
        step.classList.add("done");
    });
}

/* ---------------- VALIDATE PROJECT ---------------- */

$("validation-form").addEventListener("submit", async event => {
    event.preventDefault();

    const projectPath = $("repository-input").value.trim();

    if (!projectPath) {
        showToast("Enter a repository URL or project path.", "error");
        return;
    }

    const button = $("validate-btn");
    button.disabled = true;
    button.innerHTML = "Validating...";

    $("result-section").classList.add("hidden");
    startProgress();

    try {
        const githubUrlMatch = projectPath.match(
            /https?:\/\/(?:www\.)?github\.com\/[^\s)\]]+/i
        );

        const payload = githubUrlMatch
            ? { project_url: githubUrlMatch[0] }
            : { project_path: projectPath };

        const data = await apiRequest("/validate", {
            method: "POST",
            body: JSON.stringify(payload)
        });

        finishProgress();

        const report = data.validation || data.report || {};
        const historyRecord = data.history_record || data.record || {};

        latestReport = {
            id: historyRecord.id || data.id || "",
            timestamp: historyRecord.timestamp || new Date().toISOString(),
            report
        };

        renderValidationResult(latestReport);

        showToast("Project validation completed.", "success");

        await loadSummary();
        await loadHistoryData();

    } catch (error) {
        clearInterval(progressTimer);
        $("progress-area").classList.add("hidden");

        showToast(
            error.message || "Validation failed. Check the backend.",
            "error"
        );

        console.error("Validation error:", error);

    } finally {
        button.disabled = false;
        button.innerHTML = "<span>Run validation</span><span>→</span>";
    }
});

function renderValidationResult(record) {
    const report = getReport(record);
    const status = normalizeStatus(report.status);
    const checks = getChecks(report);

    const passed = getPassedCount(report);
    const failed = getFailedCount(report);
    const percentage = getPercentage(report);

    $("result-section").classList.remove("hidden");

    $("result-status").textContent = status;
    $("result-status").className = `status-badge ${status.toLowerCase()}`;

    $("result-score").textContent = getScore(report);
    $("result-percentage").textContent = `${percentage}% completed`;
    $("result-passed").textContent = passed;
    $("result-failed").textContent = failed;

    $("result-message").textContent =
        report.message ||
        (status === "PASS"
            ? "All required project validation checks passed."
            : "Some project validation checks did not pass.");

    $("result-report-id").textContent = record.id || "Not available";

    if (!checks.length) {
        $("checks-list").innerHTML = `
            <div class="table-message">No individual check details were returned by the API.</div>
        `;
    } else {
        $("checks-list").innerHTML = checks.map(check => `
            <div class="check-item">
                <span class="check-indicator ${check.passed ? "pass" : "fail"}">
                    ${check.passed ? "✓" : "×"}
                </span>
                <div>
                    <strong>${escapeHTML(check.name)}</strong>
                    <small>${escapeHTML(check.detail || (check.passed ? "Check passed" : "Check failed"))}</small>
                </div>
            </div>
        `).join("");
    }

    $("result-section").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

$("copy-report-id").addEventListener("click", async () => {
    const id = $("result-report-id").textContent;

    if (!id || id === "—" || id === "Not available") {
        showToast("No report ID available to copy.", "error");
        return;
    }

    try {
        await navigator.clipboard.writeText(id);
        showToast("Report ID copied.", "success");
    } catch {
        showToast("Could not copy report ID.", "error");
    }
});

/* ---------------- HISTORY PAGE ---------------- */

async function loadHistory() {
    $("history-table-body").innerHTML = `
        <tr><td colspan="6" class="table-message">Loading validation records...</td></tr>
    `;

    try {
        const data = await apiRequest("/history");

        allReports = Array.isArray(data.history)
            ? data.history
            : Array.isArray(data)
                ? data
                : [];

        applyHistoryFilters();

    } catch (error) {
        console.error("History loading error:", error);

        $("history-table-body").innerHTML = `
            <tr><td colspan="6" class="table-message">
                Unable to load reports. Check whether the backend is running.
            </td></tr>
        `;

        showToast("Could not load validation history.", "error");
    }
}

function applyHistoryFilters() {
    const search = $("history-search").value.trim().toLowerCase();
    const status = $("status-filter").value;
    const date = $("date-filter").value;

    filteredReports = allReports.filter(record => {
        const report = getReport(record);
        const repository = getRepository(report).toLowerCase();
        const reportId = String(record.id || "").toLowerCase();
        const reportStatus = normalizeStatus(report.status);

        const matchesSearch =
            !search ||
            repository.includes(search) ||
            reportId.includes(search);

        const matchesStatus =
            status === "all" || reportStatus === status;

        const reportDate = record.timestamp
            ? new Date(record.timestamp).toISOString().slice(0, 10)
            : "";

        const matchesDate = !date || reportDate === date;

        return matchesSearch && matchesStatus && matchesDate;
    });

    currentPage = 1;
    renderHistoryTable();
}

function renderHistoryTable() {
    const body = $("history-table-body");
    const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));

    currentPage = Math.min(currentPage, totalPages);

    const start = (currentPage - 1) * PAGE_SIZE;
    const pageReports = filteredReports.slice(start, start + PAGE_SIZE);

    if (!pageReports.length) {
        body.innerHTML = `
            <tr><td colspan="6" class="table-message">
                No validation reports match your filters.
            </td></tr>
        `;
    } else {
        body.innerHTML = pageReports.map(record => {
            const report = getReport(record);
            const status = normalizeStatus(report.status);
            const id = escapeHTML(record.id || "");
            const repository = getRepository(report);

            return `
                <tr>
                    <td class="repo-cell" title="${escapeHTML(repository)}">
                        ${escapeHTML(repository)}
                    </td>
                    <td>${escapeHTML(formatDate(record.timestamp))}</td>
                    <td><span class="table-status ${status.toLowerCase()}">${status}</span></td>
                    <td>${escapeHTML(getScore(report))}</td>
                    <td class="report-id-cell" title="${id}">${id || "—"}</td>
                    <td>
                        <div class="action-group">
                            <button class="action-btn delete" data-action="delete" data-id="${id}">Delete</button>
                        </div>
                    </td>
                </tr>
            `;
        }).join("");
    }

    const shownStart = filteredReports.length ? start + 1 : 0;
    const shownEnd = Math.min(start + PAGE_SIZE, filteredReports.length);

    $("history-count").textContent =
        `Showing ${shownStart}–${shownEnd} of ${filteredReports.length} reports`;

    $("page-indicator").textContent = `${currentPage} / ${totalPages}`;
    $("prev-page").disabled = currentPage <= 1;
    $("next-page").disabled = currentPage >= totalPages;
}

$("history-search").addEventListener("input", applyHistoryFilters);
$("status-filter").addEventListener("change", applyHistoryFilters);
$("date-filter").addEventListener("change", applyHistoryFilters);

$("clear-filters").addEventListener("click", () => {
    $("history-search").value = "";
    $("status-filter").value = "all";
    $("date-filter").value = "";
    applyHistoryFilters();
});

$("prev-page").addEventListener("click", () => {
    if (currentPage > 1) {
        currentPage--;
        renderHistoryTable();
    }
});

$("next-page").addEventListener("click", () => {
    const totalPages = Math.max(1, Math.ceil(filteredReports.length / PAGE_SIZE));

    if (currentPage < totalPages) {
        currentPage++;
        renderHistoryTable();
    }
});

/* ---------------- DELETE ACTION ---------------- */

$("history-table-body").addEventListener("click", event => {
    const button = event.target.closest('button[data-action="delete"]');
    if (!button) return;

    const id = button.dataset.id;
    if (id) deleteReport(id);
});

async function deleteReport(reportId) {
    const confirmed = window.confirm(
        "Are you sure you want to delete this validation report? This action cannot be undone."
    );

    if (!confirmed) return;

    try {
        await apiRequest(`/history/${encodeURIComponent(reportId)}`, {
            method: "DELETE"
        });

        showToast("Validation report deleted.", "success");

        await loadHistory();
        await loadSummary();
        await loadHistoryData();

    } catch (error) {
        console.error("Delete error:", error);
        showToast(error.message || "Could not delete report.", "error");
    }
}

/* ---------------- INITIALIZATION ---------------- */

document.addEventListener("DOMContentLoaded", () => {
    navigateTo("dashboard");
});
