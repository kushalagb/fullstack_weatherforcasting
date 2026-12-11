
require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const connectDB = require("./db");
const User = require("./User");
const Weather = require("./Weather");

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

// ------------------------------------
// INDIAN CITY LIST
// ------------------------------------

const indianCities = [
    "Mumbai", "Pune", "Nagpur", "Nashik", "Thane",
    "Navi Mumbai", "Aurangabad", "Kolhapur", "Solapur",
    "Amravati", "Akola", "Latur", "Jalgaon", "Satara",
    "Sangli", "Ahmednagar", "Nanded", "Ratnagiri",

    "Bengaluru", "Mysuru", "Mangaluru", "Hubballi",
    "Dharwad", "Belagavi", "Davangere", "Ballari",
    "Shivamogga", "Tumakuru", "Udupi", "Hassan",
    "Chitradurga", "Kolar", "Chikkamagaluru", "Vijayapura",

    "Chennai", "Coimbatore", "Madurai", "Salem",
    "Tiruchirappalli", "Tirunelveli", "Vellore",
    "Erode", "Thanjavur", "Dindigul", "Thoothukudi",
    "Tiruppur", "Kanchipuram", "Nagercoil",

    "Hyderabad", "Warangal", "Karimnagar", "Nizamabad",
    "Khammam", "Mahbubnagar", "Suryapet", "Nalgonda",

    "Vijayawada", "Visakhapatnam", "Guntur", "Tirupati",
    "Nellore", "Kurnool", "Rajahmundry", "Kakinada",
    "Kadapa", "Anantapur", "Eluru", "Ongole",

    "Kochi", "Thiruvananthapuram", "Kozhikode", "Thrissur",
    "Kollam", "Kannur", "Alappuzha", "Palakkad",
    "Kottayam", "Malappuram", "Manjeri",

    "Delhi", "New Delhi", "Noida", "Ghaziabad",
    "Gurugram", "Faridabad", "Meerut", "Agra",
    "Lucknow", "Kanpur", "Varanasi", "Prayagraj",
    "Bareilly", "Moradabad", "Aligarh", "Jhansi",
    "Gorakhpur", "Mathura", "Ayodhya",

    "Jaipur", "Jodhpur", "Udaipur", "Kota",
    "Ajmer", "Bikaner", "Alwar", "Bharatpur",
    "Sikar", "Pali",

    "Ahmedabad", "Surat", "Vadodara", "Rajkot",
    "Bhavnagar", "Jamnagar", "Junagadh", "Gandhinagar",
    "Anand", "Morbi",

    "Bhopal", "Indore", "Gwalior", "Jabalpur",
    "Ujjain", "Sagar", "Rewa", "Satna",
    "Ratlam", "Dewas",

    "Kolkata", "Howrah", "Durgapur", "Asansol",
    "Siliguri", "Darjeeling", "Kharagpur", "Haldia",

    "Patna", "Gaya", "Muzaffarpur", "Bhagalpur",
    "Purnia", "Darbhanga",

    "Ranchi", "Jamshedpur", "Dhanbad", "Bokaro",
    "Hazaribagh",

    "Bhubaneswar", "Cuttack", "Rourkela", "Puri",
    "Sambalpur", "Berhampur",

    "Raipur", "Bilaspur", "Durg", "Korba",
    "Jagdalpur",

    "Guwahati", "Dibrugarh", "Silchar", "Jorhat",
    "Tezpur",

    "Chandigarh", "Ludhiana", "Amritsar", "Jalandhar",
    "Patiala", "Bathinda",

    "Shimla", "Manali", "Dharamshala", "Solan",
    "Dehradun", "Haridwar", "Roorkee", "Rishikesh",
    "Nainital",

    "Srinagar", "Jammu", "Leh", "Kargil",

    "Panaji", "Margao", "Vasco da Gama",
    "Puducherry", "Gangtok", "Shillong", "Imphal",
    "Aizawl", "Kohima", "Agartala", "Itanagar"
];

// ------------------------------------
// AUTHENTICATION MIDDLEWARE
// ------------------------------------

function authenticateToken(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Please login first"
        });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Invalid authorization header"
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            return res.status(403).json({
                message: "Invalid or expired token"
            });
        }

        req.user = user;
        next();
    });
}

// ------------------------------------
// WEATHER CONDITION DETAILS
// ------------------------------------

function getWeatherDetails(code) {
    const weatherCodes = {
        0: { description: "Clear sky", icon: "☀️" },
        1: { description: "Mainly clear", icon: "🌤️" },
        2: { description: "Partly cloudy", icon: "⛅" },
        3: { description: "Overcast", icon: "☁️" },
        45: { description: "Fog", icon: "🌫️" },
        48: { description: "Rime fog", icon: "🌫️" },
        51: { description: "Light drizzle", icon: "🌦️" },
        53: { description: "Moderate drizzle", icon: "🌦️" },
        55: { description: "Heavy drizzle", icon: "🌧️" },
        61: { description: "Slight rain", icon: "🌧️" },
        63: { description: "Moderate rain", icon: "🌧️" },
        65: { description: "Heavy rain", icon: "🌧️" },
        71: { description: "Slight snowfall", icon: "🌨️" },
        73: { description: "Moderate snowfall", icon: "🌨️" },
        75: { description: "Heavy snowfall", icon: "❄️" },
        80: { description: "Rain showers", icon: "🌦️" },
        81: { description: "Moderate rain showers", icon: "🌧️" },
        82: { description: "Heavy rain showers", icon: "⛈️" },
        95: { description: "Thunderstorm", icon: "⛈️" },
        96: { description: "Thunderstorm with hail", icon: "⛈️" },
        99: { description: "Heavy thunderstorm", icon: "⛈️" }
    };

    return weatherCodes[code] || {
        description: "Weather information unavailable",
        icon: "🌤️"
    };
}

// ------------------------------------
// FIND CITY IN SUPPORTED CITY LIST
// ------------------------------------

function findCity(cityInput) {
    if (!cityInput) {
        return null;
    }

    return indianCities.find(
        city => city.toLowerCase() === cityInput.trim().toLowerCase()
    );
}

// ------------------------------------
// GET CITY COORDINATES USING OPEN-METEO
// ------------------------------------

async function getCityCoordinates(city) {
    const url = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.search = new URLSearchParams({
        name: city,
        count: "1",
        language: "en",
        format: "json",
        countryCode: "IN"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city location.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City location not found.");
    }

    return {
        latitude: data.results[0].latitude,
        longitude: data.results[0].longitude
    };
}

// ------------------------------------
// GET LIVE CURRENT WEATHER
// ------------------------------------

async function getLiveWeather(city) {
    const location = await getCityCoordinates(city);

    const url = new URL(
        "https://api.open-meteo.com/v1/forecast"
    );

    url.search = new URLSearchParams({
        latitude: location.latitude,
        longitude: location.longitude,
        current: [
            "temperature_2m",
            "relative_humidity_2m",
            "apparent_temperature",
            "weather_code",
            "wind_speed_10m"
        ].join(","),
        timezone: "auto"
    });

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch live weather.");
    }

    const data = await response.json();
    const current = data.current;

    if (!current) {
        throw new Error("Current weather information unavailable.");
    }

    const details = getWeatherDetails(current.weather_code);

    return {
        city,
        country: "India",
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        description: details.description,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        icon: details.icon,
        dataType: "Live weather data"
    };
}

// ------------------------------------
// HOME ROUTE
// ------------------------------------

app.get("/", (req, res) => {
    res.send("Weather Forecasting System Backend Running!");
});

// ------------------------------------
// REGISTER ROUTE
// ------------------------------------

app.post("/api/auth/register", async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please fill all fields"
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                message: "Password must contain at least 6 characters"
            });
        }

        const existingUser = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password: hashedPassword
        });

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.status(201).json({
            message: "Registration successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ------------------------------------
// LOGIN ROUTE
// ------------------------------------

app.post("/api/auth/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Enter email and password"
            });
        }

        const user = await User.findOne({
            email: email.toLowerCase()
        });

        if (!user) {
            return res.status(400).json({
                message: "User not found"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(400).json({
                message: "Incorrect password"
            });
        }

        const token = jwt.sign(
            { id: user._id },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Login successful",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email
            }
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
});

// ------------------------------------
// GET ALL SUPPORTED CITIES
// ------------------------------------

app.get("/api/weather/cities", (req, res) => {
    res.json({
        totalCities: indianCities.length,
        cities: indianCities,
        message: "Supported Indian cities"
    });
});

// ------------------------------------
// CURRENT LIVE WEATHER ROUTE
// ------------------------------------

app.get(
    "/api/weather/current",
    authenticateToken,
    async (req, res) => {
        try {
            const city = findCity(req.query.city);

            if (!city) {
                return res.status(404).json({
                    message: "City not found. Please select a supported Indian city."
                });
            }

            const weather = await getLiveWeather(city);

            // Save weather search in MongoDB
            const savedWeather = await Weather.create({
                userId: req.user.id,
                city: weather.city,
                temperature: weather.temperature,
                feelsLike: weather.feelsLike,
                description: weather.description,
                humidity: weather.humidity,
                windSpeed: weather.windSpeed,
                icon: weather.icon
            });

            res.json({
                ...weather,
                searchedAt: savedWeather.searchedAt
            });

        } catch (error) {
            console.error("Current Weather Error:", error);

            res.status(500).json({
                message: error.message || "Unable to fetch weather."
            });
        }
    }
);

// ------------------------------------
// FIVE DAY LIVE WEATHER FORECAST
// ------------------------------------

app.get(
    "/api/weather/forecast",
    authenticateToken,
    async (req, res) => {
        try {
            const city = findCity(req.query.city);

            if (!city) {
                return res.status(404).json({
                    message: "City not found. Please select a supported Indian city."
                });
            }

            const location = await getCityCoordinates(city);

            const url = new URL(
                "https://api.open-meteo.com/v1/forecast"
            );

            url.search = new URLSearchParams({
                latitude: location.latitude,
                longitude: location.longitude,
                daily: [
                    "weather_code",
                    "temperature_2m_max",
                    "temperature_2m_min",
                    "precipitation_probability_max"
                ].join(","),
                forecast_days: "5",
                timezone: "auto"
            });

            const response = await fetch(url);

            if (!response.ok) {
                throw new Error("Unable to fetch weather forecast.");
            }

            const data = await response.json();

            if (!data.daily || !data.daily.time) {
                throw new Error("Forecast information unavailable.");
            }

            const forecast = data.daily.time.map((date, index) => {
                const details = getWeatherDetails(
                    data.daily.weather_code[index]
                );

                const forecastDate = new Date(date + "T12:00:00");

                return {
                    date,
                    day: index === 0
                        ? "Today"
                        : forecastDate.toLocaleDateString("en-IN", {
                            weekday: "long"
                        }),
                    icon: details.icon,
                    description: details.description,
                    maxTemperature:
                        data.daily.temperature_2m_max[index],
                    minTemperature:
                        data.daily.temperature_2m_min[index],
                    rainProbability:
                        data.daily.precipitation_probability_max[index]
                };
            });

            res.json({
                city,
                country: "India",
                dataType: "Live weather forecast",
                forecast
            });

        } catch (error) {
            console.error("Forecast Error:", error);

            res.status(500).json({
                message: error.message || "Unable to fetch forecast."
            });
        }
    }
);

// ------------------------------------
// WEATHER SEARCH HISTORY
// ------------------------------------

app.get(
    "/api/weather/history",
    authenticateToken,
    async (req, res) => {
        try {
            const history = await Weather.find({
                userId: req.user.id
            })
                .sort({ _id: -1 })
                .limit(50);

            res.json(history);

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// ------------------------------------
// CLEAR WEATHER HISTORY
// ------------------------------------

app.delete(
    "/api/weather/history",
    authenticateToken,
    async (req, res) => {
        try {
            await Weather.deleteMany({
                userId: req.user.id
            });

            res.json({
                message: "Weather history cleared successfully"
            });

        } catch (error) {
            res.status(500).json({
                message: error.message
            });
        }
    }
);

// ------------------------------------
// START SERVER
// ------------------------------------

connectDB()
    .then(() => {
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
            console.log(`Supported cities: ${indianCities.length}`);
            console.log("Live weather powered by Open-Meteo");
        });
    })
    .catch(error => {
        console.log("Database connection failed:", error.message);
    });
