const express = require("express");
const cors = require("cors");
const cookieParser = require('cookie-parser');
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/errorHandler");
const userRoutes = require("./routes/user.routes");



const app = express();

// middlewares
app.use(cors({
  origin: "http://localhost:5173",// front 
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// salah hena fih ghadi tbqa tzide ok;


//Abdellah
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Route not found" },
  });
});

app.use(errorHandler);

module.exports = app;