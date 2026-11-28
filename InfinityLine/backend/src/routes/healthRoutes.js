
import express from "express";
import mongoose from "mongoose";

const router = express.Router();

router.get("/", (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  res.status(isDatabaseConnected ? 200 : 503).json({
    success: isDatabaseConnected,
    message: isDatabaseConnected
      ? "Infinity Line API is healthy"
      : "Database is not connected",
    server: "running",
    database: isDatabaseConnected ? "connected" : "disconnected",
  });
});

export default router;
