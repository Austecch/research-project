require("dotenv/config");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");

const authRoutes = require("./routes/auth");
const projectRoutes = require("./routes/projects");
const chapterRoutes = require("./routes/chapters");
const sectionRoutes = require("./routes/sections");
const aiRoutes = require("./routes/ai");
const paymentRoutes = require("./routes/payments");
const subscriptionRoutes = require("./routes/subscriptions");
const uploadRoutes = require("./routes/upload");
const exportRoutes = require("./routes/export");
const { errorHandler } = require("./middleware/errorHandler");

const app = express();
const PORT = process.env.PORT || 4000;

// ── MIDDLEWARE ──────────────────────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.FRONTEND_URL || "http://localhost:3000",
  credentials: true,
}));
app.use(morgan("dev"));
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ── HEALTH CHECK ────────────────────────────────────────────────────────
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// ── ROUTES ──────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/chapters", chapterRoutes);
app.use("/api/sections", sectionRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/export", exportRoutes);

// ── 404 ─────────────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: "Route not found" });
});

// ── ERROR HANDLER ───────────────────────────────────────────────────────
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 ProjectGenie API running on http://localhost:${PORT}`);
  console.log(`📖 API docs: http://localhost:${PORT}/health`);
});

module.exports = app;
