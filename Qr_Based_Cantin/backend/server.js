import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "path";
import http from "http";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { dirname } from "path";

import CronService from "./services/cronService.js";
import OrderAutomationService from "./services/orderAutomation.js";

// Import routes
import authRoutes from "./routes/auth.js";
import menuRoutes from "./routes/menu.js";
import orderRoutes from "./routes/order.js";
import adminRoutes from "./routes/admin.js";
import paymentRoutes from "./routes/payment.js";
import feedbackRoutes from "./routes/feedback.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ✅ Database connection (safe for Vercel)
if (!mongoose.connection.readyState) {
  mongoose
    .connect(
      process.env.MONGODB_URI || "mongodb://localhost:27017/qr-food-ordering",
      {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      }
    )
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => console.error("❌ MongoDB connection error:", err));
}

// ✅ Routes
app.get("/", (req, res) => {
  res.json({ message: "Server Started Successfully 🚀", Status: 200 });
});

app.use("/api/auth", authRoutes);
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/feedback", feedbackRoutes);

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

// 🧩 Optional Services (only run if not on Vercel)
if (process.env.VERCEL !== "1") {
  const server = http.createServer(app);

  const io = new Server(server, {
    cors: {
      origin: [
        "https://qr-based-canteen-7avh.vercel.app",
        "https://campuscraving.vercel.app",
        "http://localhost:5173",
      ],
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("join-admin", () => {
      socket.join("admin-room");
    });

    socket.on("join-order", (orderId) => {
      socket.join(`order-${orderId}`);
      console.log(`User joined order room: order-${orderId}`);
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
    });
  });

  // Make io accessible
  app.use((req, res, next) => {
    req.io = io;
    next();
  });

  // Start services
  CronService.init();

  // Simple automation (safe loop)
  setInterval(() => {
    console.log("Order automation running...");
  }, 60000);

  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
}

// ✅ Export for Vercel (no listen)
export default app;
