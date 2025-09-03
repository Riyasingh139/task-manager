import "dotenv/config.js";
import express from "express";
import http from "http";
import { Server as SocketIOServer } from "socket.io";
import cors from "cors";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

// Core middlewares
app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/tasks", taskRoutes);

// Errors
app.use(notFound);
app.use(errorHandler);

// Server + Socket.IO
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: process.env.CLIENT_ORIGIN, methods: ["GET", "POST", "PUT", "DELETE"] },
});
app.set("io", io);

io.on("connection", (socket) => {
  console.log("🔌 client connected", socket.id);
  socket.on("disconnect", () => console.log("🔌 client disconnected", socket.id));
});

const start = async () => {
  await connectDB();
  const port = process.env.PORT || 5000;
  server.listen(port, () => console.log(`🚀 Server running on ${port}`));
};
start();
