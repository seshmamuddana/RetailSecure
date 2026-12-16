
const token = localStorage.getItem("access_token");
const employeeId = localStorage.getItem("employee_id");
const employeeName = localStorage.getItem("employee_name");
const employeeRole = localStorage.getItem("employee_role");

const isManager = employeeRole === "Store Manager";
const isAdmin = employeeRole === "Owner/Admin";

if (!token || !employeeId || !employeeName || !employeeRole) {

    localStorage.clear();
    window.location.href = "index.html";

} else {

    document.getElementById("welcomeMessage").textContent =
        `Hello, ${employeeName}!`;

    document.getElementById("topName").textContent = employeeName;

    document.getElementById("topRole").textContent = employeeRole;

    document.getElementById("userAvatar").textContent =
        employeeName.charAt(0).toUpperCase();

    document.getElementById("employeeId").textContent = employeeId;

    document.getElementById("employeeRole").textContent = employeeRole;

    document.querySelectorAll(".manager-only").forEach(element => {
        element.style.display =
            (isManager || isAdmin) ? "" : "none";
    });

    document.querySelectorAll(".admin-only").forEach(element => {
        element.style.display = isAdmin ? "" : "none";
    });

}


// LOGOUT

document.getElementById("logoutButton").addEventListener("click", () => {

    localStorage.removeItem("access_token");
    localStorage.removeItem("employee_id");
    localStorage.removeItem("employee_name");
    localStorage.removeItem("employee_role");

    window.location.href = "index.html";

});
