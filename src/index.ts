import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { RateLimitController } from "./controllers/rate-limit-controller";
import Redis from "ioredis";
import authRouter from "./controllers/auth";

dotenv.config();

const app = express();

app.use((req, res, next) => {
  const ip =
    req.headers["x-real-ip"] ||
    req.headers["x-forwarded-for"]?.toString().split(",")[0] ||
    req.socket.remoteAddress;
  (req as any).clientIP = ip;
  next();
});

// Redis client setup with error handling
const redisClient = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
  enableReadyCheck: true,
  maxRetriesPerRequest: null,
  retryStrategy: (times) => {
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
});

const rateLimitController = new RateLimitController(redisClient);

redisClient.on("error", (err) => {
  console.error("Redis connection error:", err);
});

redisClient.on("connect", () => {
  console.log("Connected to Redis");
});

// Apply middleware
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(cors());

// Health check with Redis status
app.get("/health", async (req, res) => {
  try {
    await redisClient.ping();
    res.json({
      status: "OK",
      redis: "connected",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(503).json({
      status: "ERROR",
      redis: "disconnected",
      timestamp: new Date().toISOString(),
    });
  }
});

app.use(
  "/auth",
  rateLimitController.handleIPBlock,
  rateLimitController.handleRateLimit,
  authRouter
);

// Global error handler
app.use(
  (
    err: Error,
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    console.log(err);
    res.status(500).json({
      status: "ERROR",
      message: "Malformed request detected - Please check your request",
      timestamp: new Date().toISOString(),
    });
  }
);

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("Received SIGTERM, shutting down gracefully");
  await redisClient.quit();
  process.exit(0);
});

process.on("SIGINT", async () => {
  console.log("Received SIGINT, shutting down gracefully");
  await redisClient.quit();
  process.exit(0);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
