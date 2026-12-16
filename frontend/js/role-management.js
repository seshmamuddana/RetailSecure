
const API_URL = "https://retailsecure-api.onrender.com";

const token = localStorage.getItem("access_token");
const employeeId = localStorage.getItem("employee_id");
const employeeName = localStorage.getItem("employee_name");
const employeeRole = localStorage.getItem("employee_role");

const isAdmin = employeeRole === "Owner/Admin";

if (!token || !employeeId || !employeeName || !employeeRole) {

    window.location.href = "index.html";

} else if (!isAdmin) {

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
        element.style.display = "";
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

    const select = document.getElementById("employeeSelect");
    const tableBody = document.getElementById("roleTableBody");
    const message = document.getElementById("roleMessage");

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

        select.innerHTML = '<option value="">Select an employee</option>';

        tableBody.replaceChildren();

        data.forEach(employee => {

            if (employee.employee_id !== employeeId) {

                const option = document.createElement("option");

                option.value = employee.employee_id;

                option.textContent =
                    `${employee.name} (${employee.employee_id})`;

                select.appendChild(option);

            }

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

            tableBody.appendChild(row);

        });

        if (data.length === 0) {

            tableBody.innerHTML =
                '<tr><td colspan="4">No employees found.</td></tr>';

        }

        message.textContent = "";

    } catch (error) {

        message.style.color = "red";
        message.textContent = error.message;

    }

}


// UPDATE EMPLOYEE ROLE

document.getElementById("updateRoleButton").addEventListener(
    "click",
    async () => {

        const targetId =
            document.getElementById("employeeSelect").value;

        const newRole =
            document.getElementById("roleSelect").value;

        const message =
            document.getElementById("roleMessage");

        if (!targetId || !newRole) {

            message.style.color = "red";
            message.textContent =
                "Please select an employee and a new role.";

            return;
        }

        if (!confirm("Are you sure you want to update this employee's role?")) {
            return;
        }

        const button = document.getElementById("updateRoleButton");

        button.disabled = true;

        try {

            const response = await fetch(
                `${API_URL}/employees/${encodeURIComponent(targetId)}/role?new_role=${encodeURIComponent(newRole)}`,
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
                throw new Error(data.detail || "Unable to update role");
            }

            message.style.color = "#0d9488";

            message.textContent = data.message;

            document.getElementById("roleSelect").value = "";

            await loadEmployees();

        } catch (error) {

            message.style.color = "red";

            message.textContent = error.message;

        } finally {

            button.disabled = false;

        }

    }
);


// LOGOUT

document.getElementById("logoutButton").addEventListener("click", () => {

    localStorage.removeItem("access_token");
    localStorage.removeItem("employee_id");
    localStorage.removeItem("employee_name");
    localStorage.removeItem("employee_role");

    window.location.href = "index.html";

});
