import { Router } from "express";
import { google } from "googleapis";
import {
  googleOAuth2Client,
  getGoogleAuthUrl,
} from "../services/googleAuthService";

const router = Router();

router.get("/google", (req, res) => {
  const url = getGoogleAuthUrl();

  res.redirect(url);
});

router.get("/google/callback", async (req, res) => {
  try {
    const code = String(req.query.code || "");

    if (!code) {
      return res.status(400).json({
        message: "Google authorization code missing",
      });
    }

    const { tokens } =
      await googleOAuth2Client.getToken(code);

    googleOAuth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({
      auth: googleOAuth2Client,
      version: "v2",
    });

    const { data } = await oauth2.userinfo.get();

    console.log("Google user:", data);

    const frontendUrl =
      process.env.FRONTEND_URL ||
      "http://localhost:5173";

    res.redirect(
      `${frontendUrl}/?login=success`
    );
  } catch (error) {
    console.error(
      "Google OAuth error:",
      error
    );

    res.status(500).json({
      message: "Google login failed",
    });
  }
});

export default router;