
const mongoose = require("mongoose");

const weatherSchema = new mongoose.Schema({

    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    city: {
        type: String,
        required: true
    },

    temperature: Number,
    feelsLike: Number,
    description: String,
    humidity: Number,
    windSpeed: Number,
    icon: String,

    searchedAt: {
        type: Date,
        default: Date.now
    }

});

module.exports = mongoose.model("Weather", weatherSchema);
