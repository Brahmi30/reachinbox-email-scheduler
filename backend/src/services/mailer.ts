// mailer.ts (replace the old nodemailer code)
type MailOptions = {
  from?: string; // ignored: Brevo uses your verified sender
  to: string | string[];
  subject: string;
  text?: string;
  html?: string;
};

export const transporter = {
  async sendMail(opts: MailOptions) {
    const recipients = Array.isArray(opts.to) ? opts.to : [opts.to];

    const res = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": process.env.BREVO_API_KEY as string,
        "content-type": "application/json",
        accept: "application/json",
      },
      body: JSON.stringify({
        sender: { email: process.env.MAIL_FROM },
        to: recipients.map((email) => ({ email })),
        subject: opts.subject,
        textContent: opts.text,
        htmlContent: opts.html,
      }),
    });

    if (!res.ok) {
      throw new Error(`Brevo error ${res.status}: ${await res.text()}`);
    }
    return res.json();
  },
};
