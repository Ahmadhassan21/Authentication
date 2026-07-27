import nodemailer from "nodemailer";
import config from "../config/config.js";

let transporter;

export function isEmailConfigured() {
  const oauthReady = Boolean(
    config.google.user &&
      config.google.clientId &&
      config.google.clientSecret &&
      config.google.refreshToken
  );

  const appPasswordReady = Boolean(config.smtp.user && config.smtp.pass);

  return oauthReady || appPasswordReady;
}

function createTransporter() {
  // Same approach as Sheryians yt-auth video: Gmail OAuth2
  if (
    config.google.user &&
    config.google.clientId &&
    config.google.clientSecret &&
    config.google.refreshToken
  ) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        type: "OAuth2",
        user: config.google.user,
        clientId: config.google.clientId,
        clientSecret: config.google.clientSecret,
        refreshToken: config.google.refreshToken,
      },
    });
  }

  // Simpler alternative: Gmail App Password
  if (config.smtp.user && config.smtp.pass) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: config.smtp.user,
        pass: config.smtp.pass,
      },
    });
  }

  return null;
}

function getTransporter() {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
}

export async function verifyEmailServer() {
  const mailer = getTransporter();
  if (!mailer) {
    console.warn(
      "Email not configured. Set GOOGLE_* OAuth vars (video method) or SMTP_USER/SMTP_PASS (App Password)."
    );
    return false;
  }

  try {
    await mailer.verify();
    console.log("Email server is ready to send messages");
    return true;
  } catch (error) {
    console.error("Error connecting to email server:", error.message);
    return false;
  }
}

export async function sendEmail(to, subject, text, html) {
  const mailer = getTransporter();
  if (!mailer) {
    return { sent: false, reason: "not_configured" };
  }

  const fromUser = config.google.user || config.smtp.user;

  try {
    const info = await mailer.sendMail({
      from: `"Aura" <${fromUser}>`,
      to,
      subject,
      text,
      html,
    });

    console.log("OTP email sent:", info.messageId);
    return { sent: true, messageId: info.messageId };
  } catch (error) {
    console.error("Error sending email:", error.message);
    return { sent: false, reason: error.message };
  }
}
