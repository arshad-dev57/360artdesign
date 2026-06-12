require("dotenv").config();

const express = require("express");
const cors = require("cors");  // ✅ Make sure cors is installed
const connectDB = require("./config/db");

const app = express();

connectDB();

app.use(cors({
  origin: '*',  // Allow all origins (for testing only)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use('/api/contact', require('./routes/contactRoutes'));
// Add this after other routes
const projectRoutes = require('./routes/projectRoutes');
app.use('/api/projects', projectRoutes);
// Add with other routes
const pricingRoutes = require('./routes/pricingRoutes');
app.use('/api/pricing', pricingRoutes);
// Add with other routes
const comboPackageRoutes = require('./routes/comboPackageRoutes');
app.use('/api/combo-packages', comboPackageRoutes);
// Add with other routes
const testimonialRoutes = require('./routes/testimonialRoutes');
app.use('/api/testimonials', testimonialRoutes);
// Add with other routes
const settingsRoutes = require('./routes/settingsRoutes');
app.use('/api/settings', settingsRoutes);
// ✅ Test route to check if server is working
app.get('/api/test', (req, res) => {
  res.json({ message: 'Server is working!' });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`📝 Test API: http://localhost:${PORT}/api/test`);
  console.log(`📞 Contact API: http://localhost:${PORT}/api/contact`);
});