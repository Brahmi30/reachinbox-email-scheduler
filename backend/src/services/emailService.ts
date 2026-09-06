import { Queue } from "bullmq";
import { pool } from "../config/db";
import IORedis from "ioredis";
import {
  ensureEmailIndex,
  indexEmail,
} from "./elasticsearchService";

const connection = new IORedis({
  host: "localhost",
  port: 6379,
  maxRetriesPerRequest: null,
});

export const emailQueue = new Queue("emailQueue", {
  connection,
});

export interface CreateEmailData {
  to: string;
  subject: string;
  body: string;
  scheduledAt: string;
  delaySeconds: number;
  hourlyLimit: number;
}

export async function createEmail(data: CreateEmailData) {
  /*
   * Make sure Elasticsearch index exists.
   */
  await ensureEmailIndex();

  /*
   * Convert comma-separated recipients
   * into an array.
   */
  const recipients = data.to
    .split(",")
    .map((email) => email.trim())
    .filter(Boolean);

  const createdEmails = [];

  /*
   * Calculate delay until the scheduled time.
   */
  const baseDelay = Math.max(
    new Date(data.scheduledAt).getTime() - Date.now(),
    0
  );

  /*
   * Create one database record and one BullMQ job
   * for every recipient.
   */
  for (let i = 0; i < recipients.length; i++) {
    const recipient = recipients[i];

    /*
     * Save email in PostgreSQL.
     */
    const result = await pool.query(
      `INSERT INTO emails
        (to_email, subject, body, scheduled_at, hourly_limit)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [
        recipient,
        data.subject,
        data.body,
        data.scheduledAt,
        data.hourlyLimit,
      ]
    );

    const email = result.rows[0];

    /*
     * Add delay between recipients.
     *
     * Example:
     * Email 1 → scheduled time
     * Email 2 → scheduled time + delay
     * Email 3 → scheduled time + 2 × delay
     */
    const recipientDelay =
      baseDelay +
      i * data.delaySeconds * 1000;

    /*
     * Add email to BullMQ.
     */
    await emailQueue.add(
      "send-email",
      {
        emailId: email.id,
        to: email.to_email,
        subject: email.subject,
        body: email.body,
        hourlyLimit: email.hourly_limit,
      },
      {
        delay: recipientDelay,

        /*
         * Unique job ID prevents duplicate jobs
         * for the same email.
         */
        jobId: `email-${email.id}`,
      }
    );

    /*
     * Index scheduled email in Elasticsearch.
     */
    await indexEmail({
      id: email.id,
      to: email.to_email,
      subject: email.subject,
      body: email.body,
      scheduledAt: email.scheduled_at,
      status: email.status,
      createdAt: email.created_at,
    });

    createdEmails.push(email);
  }

  return createdEmails;
}