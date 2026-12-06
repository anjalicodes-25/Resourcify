
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("CampusLoop AI Backend is running!");
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Backend connected successfully!"
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`CampusLoop AI backend running at http://localhost:${PORT}`);
});
