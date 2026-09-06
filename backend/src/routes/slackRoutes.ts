import { Router } from "express";
import { InstallProvider } from "@slack/oauth";
import { pool } from "../config/db";

const router = Router();

/*
 * Store Slack installation in PostgreSQL
 */
const installationStore = {
  storeInstallation: async (installation: any) => {
    if (!installation.team?.id) {
      throw new Error("Slack team ID not found");
    }

    await pool.query(
      `
      INSERT INTO slack_installations
        (team_id, installation_data)
      VALUES ($1, $2)
      ON CONFLICT (team_id)
      DO UPDATE SET
        installation_data = EXCLUDED.installation_data
      `,
      [
        installation.team.id,
        JSON.stringify(installation),
      ]
    );

    console.log(
      "Slack installation saved for team:",
      installation.team.id
    );
  },

  fetchInstallation: async (installQuery: any) => {
    if (!installQuery.teamId) {
      throw new Error("Slack team ID not provided");
    }

    const result = await pool.query(
      `
      SELECT installation_data
      FROM slack_installations
      WHERE team_id = $1
      `,
      [installQuery.teamId]
    );

    if (result.rows.length === 0) {
      throw new Error("Slack installation not found");
    }

    return result.rows[0].installation_data;
  },

  deleteInstallation: async (installQuery: any) => {
    if (!installQuery.teamId) {
      throw new Error("Slack team ID not provided");
    }

    await pool.query(
      `
      DELETE FROM slack_installations
      WHERE team_id = $1
      `,
      [installQuery.teamId]
    );
  },
};

const slackInstaller = new InstallProvider({
  clientId: process.env.SLACK_CLIENT_ID!,
  clientSecret: process.env.SLACK_CLIENT_SECRET!,
  stateSecret: "reachinbox-state-secret",

  // Local development compatibility
  legacyStateVerification: true,

  // Save Slack installation in PostgreSQL
  installationStore,
});


/*
 * Start Slack OAuth
 */
router.get("/oauth/start", async (req, res) => {
  try {
    const url = await slackInstaller.generateInstallUrl({
      scopes: ["chat:write"],
      redirectUri: process.env.SLACK_REDIRECT_URI,
    });

    res.redirect(url);
  } catch (error) {
    console.error("Slack OAuth start error:", error);

    res.status(500).json({
      message: "Failed to start Slack OAuth",
    });
  }
});


/*
 * Slack OAuth callback
 */
router.get("/oauth/callback", async (req, res) => {
  try {
    await slackInstaller.handleCallback(req, res);

    console.log("Slack OAuth completed successfully");
  } catch (error) {
    console.error("Slack OAuth callback error:", error);

    if (!res.headersSent) {
      res.status(500).json({
        message: "Slack OAuth failed",
      });
    }
  }
});

export default router;