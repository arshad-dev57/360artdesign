require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/contact", require("./routes/contactRoutes"));

const projectRoutes = require("./routes/projectRoutes");
app.use("/api/projects", projectRoutes);

const pricingRoutes = require("./routes/pricingRoutes");
app.use("/api/pricing", pricingRoutes);

const comboPackageRoutes = require("./routes/comboPackageRoutes");
app.use("/api/combo-packages", comboPackageRoutes);

const testimonialRoutes = require("./routes/testimonialRoutes");
app.use("/api/testimonials", testimonialRoutes);

const settingsRoutes = require("./routes/settingsRoutes");
app.use("/api/settings", settingsRoutes);

const shopifyRoutes = require("./routes/shopifyRoutes");
app.use("/api/shopify", shopifyRoutes);

app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "Server is working!"
  });
});

app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "360 Art Design Backend API Running"
  });
});

module.exports = app;