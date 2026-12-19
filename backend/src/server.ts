import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool } from "./config/db";
import emailRoutes from "./routes/emailRoutes";
import slackRoutes from "./routes/slackRoutes";
import { bullBoardRouter } from "./bullBoard";
import authRoutes from "./routes/authRoutes";
import { initDb } from "./config/initDb";
dotenv.config();

import "./workers/emailWorker";

const app = express();

const PORT = Number(process.env.PORT) || 5000;
const HOST = "0.0.0.0";

app.use(cors());
app.use(express.json());

app.use("/api/emails", emailRoutes);
app.use("/api/slack", slackRoutes);
app.use("/api/auth", authRoutes);

/*
 * BullMQ Live Dashboard
 */
app.use(
  "/admin/queues",
  bullBoardRouter
);

app.get("/", (req, res) => {
  res.json({
    message: "ReachInbox backend is running!",
  });
});

app.get("/db-test", async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT NOW()"
    );

    res.json({
      message:
        "Database connected successfully!",
      time: result.rows[0].now,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message:
        "Database connection failed",
    });
  }
});
initDb().catch(console.error);
app.listen(PORT, HOST, () => {
  console.log(
    `Server running on port ${PORT}`
  );

  console.log(
    `BullMQ dashboard: /admin/queues`
  );
});
