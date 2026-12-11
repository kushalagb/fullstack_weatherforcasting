
const AUTH_API = "http://localhost:5000/api/auth";

function displayMessage(message, success = false) {
    const element = document.getElementById("message");

    element.textContent = message;
    element.className = success ? "success" : "";
}

// LOGIN
const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        displayMessage("Logging in...");

        try {

            const response = await fetch(`${AUTH_API}/login`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            localStorage.setItem("weatherToken", data.token);
            localStorage.setItem(
                "weatherUser",
                JSON.stringify(data.user)
            );

            window.location.href = "dashboard.html";

        } catch (error) {

            displayMessage(error.message);

        }

    });

}

// REGISTER
const registerForm = document.getElementById("registerForm");

if (registerForm) {

    registerForm.addEventListener("submit", async (e) => {

        e.preventDefault();

        const name = document.getElementById("name").value;
        const email = document.getElementById("email").value;
        const password = document.getElementById("password").value;

        displayMessage("Creating account...");

        try {

            const response = await fetch(`${AUTH_API}/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            localStorage.setItem("weatherToken", data.token);
            localStorage.setItem(
                "weatherUser",
                JSON.stringify(data.user)
            );

            window.location.href = "dashboard.html";

        } catch (error) {

            displayMessage(error.message);

        }

    });

}
