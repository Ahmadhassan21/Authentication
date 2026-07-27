import crypto from "crypto";

export function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function generateOtp(length = 6) {
  const max = 10 ** length;
  const num = crypto.randomInt(0, max);
  return String(num).padStart(length, "0");
}

export function hashToken(token) {
  return sha256(token);
}
