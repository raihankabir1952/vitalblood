import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";

// Environment variables
dotenv.config();

// Express app
const app = express();

// Middlewares
app.use(cors({
    origin: "http://localhost:3000",
    credentials: true,
}));

app.use(express.json());

// Test route
app.get("/", (req, res) => {
    res.send("VitalBlood API is running!");
});

// Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        app.listen(PORT, () => {
            console.log(`VitalBlood API running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error);
        process.exit(1);
    }
};

startServer();
