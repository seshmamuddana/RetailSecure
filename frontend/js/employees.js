
const API_URL = "https://retailsecure-api.onrender.com";

const token = localStorage.getItem("access_token");
const employeeId = localStorage.getItem("employee_id");
const employeeName = localStorage.getItem("employee_name");
const employeeRole = localStorage.getItem("employee_role");

const isManager = employeeRole === "Store Manager";
const isAdmin = employeeRole === "Owner/Admin";
const canManageEmployees = isManager || isAdmin;

if (!token || !employeeId || !employeeName || !employeeRole) {

    window.location.href = "index.html";

} else if (!canManageEmployees) {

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

    loadEmployees();

}


// HANDLE UNAUTHORIZED ACCESS

function handleUnauthorized(response) {

    if (response.status === 401) {
        localStorage.clear();
        window.location.href = "index.html";
        return true;
    }

    return false;
}


// LOAD EMPLOYEES

async function loadEmployees() {

    const tableBody = document.getElementById("employeeTableBody");
    const message = document.getElementById("employeeMessage");

    tableBody.innerHTML =
        '<tr><td colspan="6">Loading employees...</td></tr>';

    try {

        const response = await fetch(`${API_URL}/employees`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        if (handleUnauthorized(response)) return;

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load employees");
        }

        tableBody.replaceChildren();

        if (data.length === 0) {

            tableBody.innerHTML =
                '<tr><td colspan="6">No employees found.</td></tr>';

            return;
        }

        data.forEach(employee => {

            const row = document.createElement("tr");

            [
                employee.employee_id,
                employee.name,
                employee.email,
                employee.role
            ].forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);

            });


            const statusCell = document.createElement("td");

            const status = document.createElement("span");

            status.className = employee.is_active
                ? "employee-status active"
                : "employee-status inactive";

            status.textContent = employee.is_active
                ? "Active"
                : "Inactive";

            statusCell.appendChild(status);
            row.appendChild(statusCell);


            const actionCell = document.createElement("td");
            const button = document.createElement("button");

            const isSelf = employee.employee_id === employeeId;

            const managerRestricted =
                isManager &&
                ["Store Manager", "Owner/Admin"].includes(employee.role);

            button.className = employee.is_active
                ? "employee-action deactivate-button"
                : "employee-action activate-button";

            button.textContent = isSelf
                ? "Your Account"
                : managerRestricted
                    ? "Restricted"
                    : employee.is_active
                        ? "Deactivate"
                        : "Activate";

            button.disabled = isSelf || managerRestricted;

            if (!button.disabled) {

                button.addEventListener("click", () => {
                    updateEmployeeStatus(
                        employee.employee_id,
                        !employee.is_active,
                        button
                    );
                });

            }

            actionCell.appendChild(button);
            row.appendChild(actionCell);

            tableBody.appendChild(row);

        });

        message.textContent = "";

    } catch (error) {

        tableBody.innerHTML =
            '<tr><td colspan="6">Unable to load employees.</td></tr>';

        message.style.color = "red";
        message.textContent = error.message;

    }

}


// UPDATE EMPLOYEE STATUS

async function updateEmployeeStatus(targetId, isActive, button) {

    const message = document.getElementById("employeeMessage");

    const action = isActive ? "activate" : "deactivate";

    if (!confirm(`Are you sure you want to ${action} this employee?`)) {
        return;
    }

    button.disabled = true;

    try {

        const response = await fetch(
            `${API_URL}/employees/${encodeURIComponent(targetId)}/status?is_active=${isActive}`,
            {
                method: "PATCH",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        if (handleUnauthorized(response)) return;

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || "Unable to update employee");
        }

        message.style.color = "#0d9488";
        message.textContent = data.message;

        await loadEmployees();

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

        button.disabled = false;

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
