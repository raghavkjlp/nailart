import "./config/env.js";
import orderRoutes from "./routes/orders.js";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import authRoutes from "./routes/auth.js";
import productRoutes from "./routes/products.js";
import uploadRoutes from "./routes/upload.js";
import spinLeadRoutes from "./routes/spinLeads.js";
import jewelleryRoutes from "./routes/jewellery.js";
import settingsRoutes from "./routes/settings.js";
import reviewRoutes from "./routes/reviews.js";

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;
const STOP_WITHIN_MS = 25000; // Render ends the process after 30 seconds

// Middlewares
app.use(cors());
app.use(express.json({ limit: "1mb" })); // photos don't come this way, see routes/upload.js

// Routes
app.use("/api/orders", orderRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/admin", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/spin-leads", spinLeadRoutes);
app.use("/api/admin/spin-leads", spinLeadRoutes);
app.use("/api/jewellery", jewelleryRoutes);
app.use("/api/admin/jewellery", jewelleryRoutes);
app.use("/api/settings", settingsRoutes);
app.use("/api/admin/settings", settingsRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/admin/reviews", reviewRoutes);

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    service: "Games of Gloss Luxury Press-On Atelier API",
    database: mongoose.connection.readyState === 1 ? "connected" : "connecting/disconnected",
    imagekit: !!process.env.IMAGEKIT_PUBLIC_KEY,
    timestamp: new Date().toISOString()
  });
});

// Errors no route handled, such as a request that is too big
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  if (status >= 500) console.error("Unhandled error:", err);
  return res.status(status).json({
    success: false,
    message: status === 413 ? "That's too much to save at once." : "Something went wrong. Please try again."
  });
});

// Connect to MongoDB and start server
async function startServer() {
  try {
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is missing. Please define it in your .env or Render Environment Variables.");
    }
    console.log("Connecting to MongoDB Atlas...");
    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB Atlas connected successfully!");

    const server = app.listen(PORT, () => {
      console.log(`Games of Gloss Atelier API running on port ${PORT}`);
    });

    // Render sends this when a new version takes over: finish uploads, saves and emails, then stop
    process.once("SIGTERM", () => {
      console.log("Stopping: finishing the requests in progress...");
      setTimeout(() => process.exit(0), STOP_WITHIN_MS).unref();
      server.close(() => mongoose.disconnect());
    });
  } catch (err) {
    console.error("Failed to connect to MongoDB Atlas:", err.message);
    process.exit(1);
  }
}

startServer();
