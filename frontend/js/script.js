
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("weatherToken");

function requireLogin() {
    if (!token) {
        window.location.href = "login.html";
        return false;
    }

    return true;
}

const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {

        localStorage.removeItem("weatherToken");
        localStorage.removeItem("weatherUser");

        window.location.href = "login.html";

    });
}
