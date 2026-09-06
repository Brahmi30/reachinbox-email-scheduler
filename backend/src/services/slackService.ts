import { WebClient } from "@slack/web-api";
import { pool } from "../config/db";

export async function sendSlackNotification(message: string) {
  try {
    // Get the saved Slack installation
    const result = await pool.query(
      `
      SELECT installation_data
      FROM slack_installations
      ORDER BY created_at DESC
      LIMIT 1
      `
    );

    if (result.rows.length === 0) {
      console.log("No Slack installation found.");
      return;
    }

    const installation = result.rows[0].installation_data;

    // Create Slack client using the saved bot token
    const slack = new WebClient(
      installation.bot?.token
    );

    // Send message to configured channel
    await slack.chat.postMessage({
      channel: process.env.SLACK_CHANNEL_ID!,
      text: message,
    });

    console.log("Slack notification sent successfully!");
  } catch (error) {
    console.error(
      "Slack notification failed:",
      error
    );
  }
}