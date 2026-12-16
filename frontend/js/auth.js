
const API_URL = "https://retailsecure-api.onrender.com";

document.getElementById("loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const message = document.getElementById("message");

    try {
        const response = await fetch(`${API_URL}/signin`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        });

        const data = await response.json();

        if (!response.ok || data.error) {
            message.style.color = "red";
            message.textContent = data.detail || data.error || "Login failed";
            return;
        }

        localStorage.setItem("access_token", data.access_token);
        localStorage.setItem("employee_id", data.employee_id);
        localStorage.setItem("employee_name", data.name);
        localStorage.setItem("employee_role", data.role);

        window.location.href = "dashboard.html";

    } catch (error) {
        message.style.color = "red";
        message.textContent = "Unable to connect to the server.";
    }
});
