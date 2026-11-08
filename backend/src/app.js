const express = require("express");
const cors = require("cors");
const cookieParser = require('cookie-parser');
const authRoutes = require("./routes/auth.routes");
const errorHandler = require("./middleware/errorHandler");
const userRoutes = require("./routes/user.routes");
const { metricsMiddleware, metricsHandler } = require("./config/metrics");
const { statusHandler } = require("./config/status");
const gdprRoutes = require("./routes/gdpr.routes");
const recommendationRoutes = require("./routes/recommendation.routes");
const productRoutes =  require("./routes/products.routes");
const categoryRoutes = require("./routes/category.routes");
const path = require("path");



const app = express();

// middlewares
app.use(cors({
  origin: "http://localhost:5173",// front 
  credentials: true
}));
// Six 5 MB images expand to roughly 40 MB when encoded as base64.
app.use('/api/products', express.json({ limit: '42mb' }));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));
app.use(metricsMiddleware);
app.set('trust proxy', 1);

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/gdpr", gdprRoutes);
app.use("/api/recommendations", recommendationRoutes);

// salah hena fih ghadi tbqa tzide ok;
app.use("/api/products", productRoutes);
app.use("/api/category", categoryRoutes);
//Abdelilah
//  wire  the  status to apps 

app.get("/api/status", statusHandler);
app.use("/uploads", express.static(
  path.join(__dirname, "../uploads")
));


 // hadi a sidi entrypoint  dyal l health li  kayn f __test__/healthtest
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});
// APi endpoint  for  metrics we can take  metrics usage ect from there .
app.get("/api/metrics", metricsHandler);
// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: { code: "NOT_FOUND", message: "Route not found" },
  });
});
app.use(errorHandler);

module.exports = app;
