
const API_URL = "https://retailsecure-api.onrender.com";

document.getElementById("signupForm").addEventListener("submit", async (event) => {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const role = document.getElementById("role").value;
    const message = document.getElementById("message");

    if (name.length < 2) {
        message.style.color = "red";
        message.textContent = "Name must contain at least 2 characters.";
        return;
    }

    if (password.length < 8) {
        message.style.color = "red";
        message.textContent = "Password must contain at least 8 characters.";
        return;
    }

    if (password !== confirmPassword) {
        message.style.color = "red";
        message.textContent = "Passwords do not match.";
        return;
    }

    if (!role) {
        message.style.color = "red";
        message.textContent = "Please select a role.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/signup`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                name: name,
                email: email,
                password: password,
                role: role
            })
        });

        const data = await response.json();

        if (!response.ok) {
            message.style.color = "red";
            message.textContent = data.detail || data.error || "Signup failed.";
            return;
        }

        message.style.color = "green";
        message.textContent = data.message || "Account created successfully!";

        document.getElementById("signupForm").reset();

        setTimeout(() => {
            window.location.href = "index.html";
        }, 2000);

    } catch (error) {
        message.style.color = "red";
        message.textContent = "Unable to connect to the server.";
    }
});
