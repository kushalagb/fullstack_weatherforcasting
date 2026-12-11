
const API_URL = "http://localhost:5000/api";

const token = localStorage.getItem("weatherToken");

const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const weatherMessage = document.getElementById("weatherMessage");

const currentWeather = document.getElementById("currentWeather");
const forecastContainer = document.getElementById("forecast");


// Check login
if (!token) {
    window.location.href = "login.html";
}


// Logout
const logoutBtn = document.getElementById("logoutBtn");

if (logoutBtn) {
    logoutBtn.addEventListener("click", () => {
        localStorage.removeItem("weatherToken");
        localStorage.removeItem("weatherUser");

        window.location.href = "login.html";
    });
}


// Convert date into a readable day
function getDayName(dateString, dayName) {
    if (dayName && dayName !== "Invalid Date") {
        return dayName;
    }

    if (!dateString) {
        return "Day";
    }

    const date = new Date(dateString + "T12:00:00");

    if (Number.isNaN(date.getTime())) {
        return "Day";
    }

    return date.toLocaleDateString("en-IN", {
        weekday: "long"
    });
}


// Display current weather
async function getCurrentWeather(city) {
    const response = await fetch(
        `${API_URL}/weather/current?city=${encodeURIComponent(city)}`,
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to get current weather.");
    }

    document.getElementById("cityName").textContent =
        `${data.city}${data.country ? ", " + data.country : ""}`;

    document.getElementById("weatherIcon").textContent =
        data.icon || "🌤️";

    document.getElementById("temperature").textContent =
        `${Math.round(Number(data.temperature))}°C`;

    document.getElementById("description").textContent =
        data.description || "Weather information";

    document.getElementById("feelsLike").textContent =
        `${Math.round(Number(data.feelsLike))}°C`;

    document.getElementById("humidity").textContent =
        `${data.humidity}%`;

    document.getElementById("windSpeed").textContent =
        `${data.windSpeed} km/h`;

    currentWeather.classList.remove("hidden");
}


// Display five-day forecast
async function getForecast(city) {
    const response = await fetch(
        `${API_URL}/weather/forecast?city=${encodeURIComponent(city)}`,
        {
            method: "GET",
            headers: {
                "Authorization": `Bearer ${token}`
            }
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Unable to get weather forecast.");
    }

    forecastContainer.replaceChildren();

    if (!Array.isArray(data.forecast) || data.forecast.length === 0) {
        forecastContainer.textContent = "No forecast information available.";
        return;
    }

    data.forecast.forEach((item) => {
        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = document.createElement("h3");
        day.textContent = getDayName(item.date, item.day);

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = item.icon || "🌤️";

        const description = document.createElement("p");
        description.className = "forecast-description";
        description.textContent = item.description || "Weather";

        const maxTemp = document.createElement("p");
        maxTemp.textContent =
            `Max: ${item.maxTemperature ?? "--"}°C`;

        const minTemp = document.createElement("p");
        minTemp.textContent =
            `Min: ${item.minTemperature ?? "--"}°C`;

        const rain = document.createElement("p");
        rain.textContent =
            `Rain: ${item.rainProbability ?? "--"}%`;

        card.append(day, icon, description, maxTemp, minTemp, rain);

        forecastContainer.appendChild(card);
    });
}


// Search weather
weatherForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        weatherMessage.textContent = "Please enter a city name.";
        return;
    }

    weatherMessage.textContent = "Loading weather information...";
    forecastContainer.textContent = "Loading forecast...";

    currentWeather.classList.add("hidden");

    try {
        await getCurrentWeather(city);
        await getForecast(city);

        weatherMessage.textContent = `Weather information for ${city}`;
    } catch (error) {
        console.error("Weather Error:", error);

        weatherMessage.textContent = error.message;

        forecastContainer.textContent =
            "Unable to load forecast. Please try again.";
    }
});
