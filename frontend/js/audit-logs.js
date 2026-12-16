
const API_URL = "https://retailsecure-api.onrender.com";

const token = localStorage.getItem("access_token");
const employeeName = localStorage.getItem("employee_name");
const employeeRole = localStorage.getItem("employee_role");

const isManager = employeeRole === "Store Manager";
const isAdmin = employeeRole === "Owner/Admin";

const canViewAuditLogs = isManager || isAdmin;

if (!token || !employeeName || !employeeRole) {

    window.location.href = "index.html";

} else if (!canViewAuditLogs) {

    window.location.href = "dashboard.html";

} else {

    document.getElementById("topName").textContent = employeeName;

    document.getElementById("topRole").textContent = employeeRole;

    document.getElementById("userAvatar").textContent =
        employeeName.charAt(0).toUpperCase();

    document.querySelectorAll(".manager-only").forEach(element => {
        element.style.display = "";
    });

    document.querySelectorAll(".admin-only").forEach(element => {
        element.style.display = isAdmin ? "" : "none";
    });

    loadAuditLogs();

}


// LOAD AUDIT LOGS

async function loadAuditLogs() {

    const tableBody = document.getElementById("auditTableBody");
    const message = document.getElementById("auditMessage");

    try {

        const response = await fetch(`${API_URL}/audit-logs`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (response.status === 401) {
            localStorage.clear();
            window.location.href = "index.html";
            return;
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load audit logs");
        }

        tableBody.replaceChildren();

        if (data.length === 0) {

            tableBody.innerHTML =
                '<tr><td colspan="4">No audit logs found.</td></tr>';

            return;
        }

        data.forEach(log => {

            const row = document.createElement("tr");

            const values = [
                log.employee_id || "N/A",
                log.action,
                log.description || "N/A",
                log.created_at
                    ? new Date(log.created_at).toLocaleString()
                    : "N/A"
            ];

            values.forEach(value => {

                const cell = document.createElement("td");

                cell.textContent = value;

                row.appendChild(cell);

            });

            tableBody.appendChild(row);

        });

        message.textContent = "";

    } catch (error) {

        tableBody.innerHTML =
            '<tr><td colspan="4">Unable to load audit logs.</td></tr>';

        message.style.color = "red";

        message.textContent = error.message;

    }

}


// LOGOUT

document.getElementById("logoutButton").addEventListener("click", () => {

    localStorage.removeItem("access_token");
    localStorage.removeItem("employee_id");
    localStorage.removeItem("employee_name");
    localStorage.removeItem("employee_role");

    window.location.href = "index.html";

});
