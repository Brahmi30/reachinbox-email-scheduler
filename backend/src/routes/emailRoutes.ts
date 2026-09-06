import { Router } from "express";
import { createEmail } from "../services/emailService";
import { searchEmails } from "../services/elasticsearchService";
import { pool } from "../config/db";

const router = Router();

/* ===============================
   GET ALL EMAILS
================================ */

router.get("/", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT *
       FROM emails
       ORDER BY created_at DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error(
      "Failed to fetch emails:",
      error
    );

    res.status(500).json({
      message: "Failed to fetch emails",
    });
  }
});

/* ===============================
   SCHEDULE EMAIL
================================ */

router.post("/schedule", async (req, res) => {
  try {
    const {
      to,
      subject,
      body,
      scheduledAt,
      delaySeconds,
      hourlyLimit,
    } = req.body;

    if (
      !to ||
      !subject ||
      !body ||
      !scheduledAt
    ) {
      return res.status(400).json({
        message:
          "to, subject, body and scheduledAt are required",
      });
    }

    const emails = await createEmail({
      to,
      subject,
      body,
      scheduledAt,
      delaySeconds:
        Number(delaySeconds) || 0,
      hourlyLimit:
        Number(hourlyLimit) || 50,
    });

    res.status(201).json(emails);
  } catch (error) {
    console.error(
      "Schedule email error:",
      error
    );

    res.status(500).json({
      message: "Failed to schedule email",
    });
  }
});

/* ===============================
   ELASTICSEARCH SEARCH
================================ */

router.get("/search", async (req, res) => {
  try {
    const query = String(
      req.query.q || ""
    ).trim();

    if (!query) {
      return res.json([]);
    }

    const results =
      await searchEmails(query);

    const emails = results.map(
      (result: any) => result._source
    );

    res.json(emails);
  } catch (error) {
    console.error(
      "Elasticsearch search error:",
      error
    );

    res.status(500).json({
      message:
        "Failed to search emails",
    });
  }
});

export default router;