
const API_URL = "https://retailsecure-api.onrender.com";

const token = localStorage.getItem("access_token");
const employeeName = localStorage.getItem("employee_name");
const employeeRole = localStorage.getItem("employee_role");

const isManager = employeeRole === "Store Manager";
const isAdmin = employeeRole === "Owner/Admin";

if (!token || !employeeName || !employeeRole) {
    window.location.href = "index.html";
} else {

    document.getElementById("topName").textContent = employeeName;

    document.getElementById("topRole").textContent = employeeRole;

    document.getElementById("userAvatar").textContent =
        employeeName.charAt(0).toUpperCase();

    document.querySelectorAll(".manager-only").forEach(element => {
        element.style.display =
            (isManager || isAdmin) ? "" : "none";
    });

    document.querySelectorAll(".admin-only").forEach(element => {
        element.style.display = isAdmin ? "" : "none";
    });

    loadProfile();
}


// LOAD PROFILE

async function loadProfile() {

    const message = document.getElementById("profileMessage");

    try {

        const response = await fetch(`${API_URL}/profile`, {
            headers: {
                "Authorization": `Bearer ${token}`
            }
        });

        const data = await response.json();

        if (response.status === 401) {
            localStorage.clear();
            window.location.href = "index.html";
            return;
        }

        if (!response.ok) {
            throw new Error(data.detail || "Unable to load profile");
        }

        document.getElementById("profileName").textContent = data.name;

        document.getElementById("profileId").textContent =
            data.employee_id;

        document.getElementById("profileEmail").textContent = data.email;

        document.getElementById("profileRole").textContent = data.role;

    } catch (error) {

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
