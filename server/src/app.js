import express from "express";
import cors from "cors";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import errorHandler from "./middlewares/errorHandler.js";
import recommendationRoutes from "./routes/recommendationRoutes.js";

const app = express();

const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
  }),
);
app.use(express.json());

app.get("/api/v1/health", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT NOW() AS server_time");
    return res.status(200).json({
      status: "success",
      message: "Server dan PostgreSQL terhubung dengan baik.",
      data: {
        server_time: result.rows[0].server_time,
      },
    });
  } catch (err) {
    return next(err);
  }
});

app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/menus", menuRoutes);
app.use("/api/v1/orders", orderRoutes);
app.use("/api/v1/recommendations", recommendationRoutes);

app.use((req, res) => {
  return res.status(404).json({
    status: "fail",
    message: `Rute ${req.method} ${req.originalUrl} tidak ditemukan.`,
  });
});

app.use(errorHandler);

export default app;
