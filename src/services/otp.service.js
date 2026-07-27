import config from "../config/config.js";
import Otp from "../models/otp.model.js";
import { generateOtp, hashToken } from "../utils/crypto.js";
import { getOtpHtml } from "../utils/otpEmail.js";
import { AppError } from "../utils/AppError.js";
import { isEmailConfigured, sendEmail } from "./email.service.js";

async function deliverOtp(email, otp, purpose) {
  const subject =
    purpose === "password_reset"
      ? "OTP Verification - Password Reset"
      : "OTP Verification";

  const text = `Your OTP code is ${otp}`;
  const html = getOtpHtml(otp);

  if (!isEmailConfigured()) {
    console.info(`[OTP:${purpose}] Email not configured. Code for ${email}: ${otp}`);
    return false;
  }

  const result = await sendEmail(email, subject, text, html);
  if (!result.sent) {
    console.info(`[OTP:${purpose}] Email failed (${result.reason}). Code for ${email}: ${otp}`);
    return false;
  }

  return true;
}

async function issueOtp(email, purpose) {
  const normalizedEmail = email.toLowerCase().trim();

  const latest = await Otp.findOne({ email: normalizedEmail, purpose }).sort({
    createdAt: -1,
  });

  if (latest) {
    const elapsedMs = Date.now() - new Date(latest.createdAt).getTime();
    const cooldownMs = config.otp.resendCooldownSeconds * 1000;
    if (elapsedMs < cooldownMs) {
      const retryAfter = Math.ceil((cooldownMs - elapsedMs) / 1000);
      throw new AppError(`Please wait ${retryAfter}s before requesting another OTP`, 429);
    }
  }

  await Otp.deleteMany({ email: normalizedEmail, purpose });

  const otp = generateOtp(config.otp.length);
  const expiresAt = new Date(Date.now() + config.otp.expiresInMinutes * 60 * 1000);

  await Otp.create({
    email: normalizedEmail,
    otpHash: hashToken(otp),
    purpose,
    expiresAt,
  });

  const emailSent = await deliverOtp(normalizedEmail, otp, purpose);

  return {
    expiresInMinutes: config.otp.expiresInMinutes,
    emailSent,
    ...(!emailSent && !config.isProduction ? { debugOtp: otp } : {}),
  };
}

async function verifyOtpCode(email, otp, purpose) {
  const normalizedEmail = email.toLowerCase().trim();

  const record = await Otp.findOne({ email: normalizedEmail, purpose }).sort({
    createdAt: -1,
  });

  if (!record) {
    throw new AppError("OTP not found or expired", 400);
  }

  if (record.expiresAt.getTime() < Date.now()) {
    await record.deleteOne();
    throw new AppError("OTP has expired", 400);
  }

  if (record.attempts >= config.otp.maxAttempts) {
    await record.deleteOne();
    throw new AppError("Too many invalid OTP attempts. Request a new code.", 429);
  }

  const isValid = record.otpHash === hashToken(otp);

  if (!isValid) {
    record.attempts += 1;
    await record.save();
    const remaining = config.otp.maxAttempts - record.attempts;
    throw new AppError(
      remaining > 0
        ? `Invalid OTP. ${remaining} attempts remaining.`
        : "Too many invalid OTP attempts.",
      400
    );
  }

  await Otp.deleteMany({ email: normalizedEmail, purpose });
  return true;
}

export function issueEmailVerificationOtp(email) {
  return issueOtp(email, "email_verification");
}

export function verifyEmailOtp(email, otp) {
  return verifyOtpCode(email, otp, "email_verification");
}

export function issuePasswordResetOtp(email) {
  return issueOtp(email, "password_reset");
}

export function verifyPasswordResetOtp(email, otp) {
  return verifyOtpCode(email, otp, "password_reset");
}
