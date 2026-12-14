const express = require("express");
const cookieParser = require('cookie-parser');
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/errorHandler");
const userRoutes = require("./routes/user.routes");
const { metricsMiddleware, metricsHandler } = require("./config/metrics");
const { statusHandler } = require("./config/status");
const gdprRoutes = require("./routes/gdpr.routes");
const productRoutes =  require("./routes/products.routes");
const categoryRoutes = require("./routes/category.routes");
const friendRoutes = require("./routes/friends.routes.js");
const presenceRoutes = require("./routes/presence.routes");
const helmet = require("helmet");
const path = require("path");

const app = express();
app.use(helmet());

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(metricsMiddleware);
app.set("trust proxy", 1);
// Routes

//--------ali---------------------//
app.use("/api/auth", authRoutes);
app.use("/api/auth", presenceRoutes);

app.use("/api/users", userRoutes);
app.use("/api/friends", friendRoutes);

//--------salah---------------------//

app.use("/api/gdpr", gdprRoutes);
app.use("/api/products", productRoutes);
app.use("/api/category", categoryRoutes);
app.use("/uploads", express.static(
  path.join(__dirname, "../uploads")
));
//--------------------------------------//

//--------abdelilah---------------------//
app.get("/api/status", statusHandler);
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});
app.get("/api/metrics", metricsHandler);
//---------------------------------------//

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Requested endpoint not found",
    error: { code: "NOT_FOUND", message: "Requested endpoint not found" },
  });
});
app.use(errorHandler);
module.exports = app;
