import { Worker } from "bullmq";
import IORedis from "ioredis";
import { transporter } from "../services/mailer";
import { pool } from "../config/db";
import { emailQueue } from "../services/emailService";
import { sendSlackNotification } from "../services/slackService";
import { indexEmail } from "../services/elasticsearchService";

const redisUrl = process.env.REDIS_URL;

const connection = redisUrl
  ? new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
    })
  : new IORedis({
      host: "localhost",
      port: 6379,
      maxRetriesPerRequest: null,
    });

const limiterConnection = redisUrl
  ? new IORedis(redisUrl, {
      maxRetriesPerRequest: null,
    })
  : new IORedis({
      host: "localhost",
      port: 6379,
      maxRetriesPerRequest: null,
    });

const getISTDate = (): Date => {
  return new Date(
    Date.now() + 5.5 * 60 * 60 * 1000
  );
};

const getRateLimitKey = (): string => {
  const ist = getISTDate();

  const year = ist.getUTCFullYear();

  const month = String(
    ist.getUTCMonth() + 1
  ).padStart(2, "0");

  const day = String(
    ist.getUTCDate()
  ).padStart(2, "0");

  const hour = String(
    ist.getUTCHours()
  ).padStart(2, "0");

  return `email-rate:${year}-${month}-${day}-${hour}`;
};

const getSlackNotificationKey = (): string => {
  return `slack-limit-notified:${getRateLimitKey()}`;
};

const checkAndIncrementLimit = async (
  hourlyLimit: number
): Promise<boolean> => {
  const key = getRateLimitKey();

  const currentCount =
    await limiterConnection.incr(key);

  if (currentCount === 1) {
    await limiterConnection.expire(
      key,
      3700
    );
  }

  if (currentCount > hourlyLimit) {
    await limiterConnection.decr(key);
    return false;
  }

  return true;
};

const getDelayUntilNextHour = (): number => {
  const now = new Date();

  const ist = getISTDate();

  const nextHourIST = new Date(ist);

  nextHourIST.setUTCMinutes(60, 0, 0);

  const nextHourUTC = new Date(
    nextHourIST.getTime() -
      5.5 * 60 * 60 * 1000
  );

  return Math.max(
    nextHourUTC.getTime() -
      now.getTime(),
    1000
  );
};

const emailWorker = new Worker(
  "emailQueue",

  async (job) => {
    console.log(
      "Processing email job:",
      job.id
    );

    const {
      emailId,
      to,
      subject,
      body,
      hourlyLimit,
    } = job.data;

    /*
     * Check if email exists
     * and whether it was already sent.
     */
    const existingEmail =
      await pool.query(
        `SELECT status
         FROM emails
         WHERE id = $1`,
        [emailId]
      );

    if (
      existingEmail.rows.length === 0 ||
      existingEmail.rows[0].status === "sent"
    ) {
      console.log(
        `Email ${emailId} already processed. Skipping.`
      );

      return {
        skipped: true,
      };
    }

    /*
     * Check hourly limit.
     */
    const allowed =
      await checkAndIncrementLimit(
        Number(hourlyLimit) || 50
      );

    /*
     * Hourly limit reached.
     */
    if (!allowed) {
      const delay =
        getDelayUntilNextHour();

      console.log(
        `Hourly limit reached for email ${emailId}.`
      );

      /*
       * Only one Slack notification
       * per hour.
       */
      const slackKey =
        getSlackNotificationKey();

      const alreadyNotified =
        await limiterConnection.set(
          slackKey,
          "1",
          "EX",
          3700,
          "NX"
        );

      if (alreadyNotified === "OK") {
        await sendSlackNotification(
          `🚨 Hourly email limit reached!\n\n` +
            `The hourly limit of ${hourlyLimit} emails has been reached. ` +
            `Email ${emailId} to ${to} has been rescheduled for the next hour.`
        );
      }

      console.log(
        `Rescheduling email in ${Math.ceil(
          delay / 1000
        )} seconds.`
      );

      await emailQueue.add(
        "send-email",
        {
          emailId,
          to,
          subject,
          body,
          hourlyLimit,
        },
        {
          delay,

          jobId:
            `email-${emailId}-next-hour-${Date.now()}`,
        }
      );

      return {
        rescheduled: true,
      };
    }

    /*
     * Send email through Ethereal.
     */
    const info =
      await transporter.sendMail({
        from: process.env.SMTP_USER,
        to,
        subject,
        text: body,
      });

    /*
     * Mark email as sent.
     */
    await pool.query(
      `UPDATE emails
       SET status = 'sent'
       WHERE id = $1`,
      [emailId]
    );

    /*
     * Get updated email.
     */
    const updatedEmail =
      await pool.query(
        `SELECT *
         FROM emails
         WHERE id = $1`,
        [emailId]
      );

    const sentEmail =
      updatedEmail.rows[0];

    /*
     * Update Elasticsearch.
     */
    await indexEmail({
      id: sentEmail.id,
      to: sentEmail.to_email,
      subject: sentEmail.subject,
      body: sentEmail.body,
      scheduledAt:
        sentEmail.scheduled_at,
      status: sentEmail.status,
      createdAt:
        sentEmail.created_at,
    });

    console.log(
      "Email sent:",
      info.messageId
    );

    console.log(
      `Email ${emailId} indexed in Elasticsearch`
    );

    return {
      messageId: info.messageId,
    };
  },

  {
    connection,

    concurrency:
      Number(process.env.WORKER_CONCURRENCY) || 5,
  }
);

emailWorker.on(
  "completed",
  (job) => {
    console.log(
      `Job ${job.id} completed`
    );
  }
);

emailWorker.on(
  "failed",
  (job, err) => {
    console.error(
      `Job ${job?.id} failed:`,
      err.message
    );
  }
);

console.log(
  "Email worker is running..."
);