import { configDotenv } from "dotenv";

configDotenv();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is not defined in environment variables`);
  }
  return value;
}

const isProduction = process.env.NODE_ENV === "production";

const accessSecret =
  process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET_KEY;
const refreshSecret =
  process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET_KEY;

if (!accessSecret || !refreshSecret) {
  throw new Error(
    "Set JWT_ACCESS_SECRET and JWT_REFRESH_SECRET (or legacy JWT_SECRET_KEY) in environment variables"
  );
}

if (isProduction && accessSecret === refreshSecret) {
  throw new Error(
    "JWT_ACCESS_SECRET and JWT_REFRESH_SECRET must be different in production"
  );
}

const config = {
  env: process.env.NODE_ENV || "development",
  isProduction,
  port: Number(process.env.PORT) || 3000,
  mongodbUri: required("MONGODB_URI"),
  jwt: {
    accessSecret,
    refreshSecret,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },
  bcryptRounds: Number(process.env.BCRYPT_ROUNDS) || 12,
  cookie: {
    name: process.env.REFRESH_COOKIE_NAME || "refreshToken",
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    httpOnly: true,
    path: "/api/auth",
    maxAgeMs: 7 * 24 * 60 * 60 * 1000,
  },
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:3001",
  otp: {
    length: 6,
    expiresInMinutes: Number(process.env.OTP_EXPIRES_MINUTES) || 10,
    maxAttempts: Number(process.env.OTP_MAX_ATTEMPTS) || 5,
    resendCooldownSeconds: Number(process.env.OTP_RESEND_COOLDOWN_SECONDS) || 60,
  },
  // Sheryians video method (Gmail OAuth2)
  google: {
    user: process.env.GOOGLE_USER,
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
  },
  // Easier alternative (Gmail App Password)
  smtp: {
    host: process.env.SMTP_HOST || "smtp.gmail.com",
    port: Number(process.env.SMTP_PORT) || 587,
    user: process.env.SMTP_USER || process.env.GOOGLE_USER,
    pass: process.env.SMTP_PASS,
    from: process.env.SMTP_FROM || "Aura <noreply@example.com>",
  },
};

export default config;
