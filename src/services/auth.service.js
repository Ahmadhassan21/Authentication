import bcrypt from "bcrypt";
import mongoose from "mongoose";
import config from "../config/config.js";
import User from "../models/user.model.js";
import { AppError } from "../utils/AppError.js";
import { issueEmailVerificationOtp, issuePasswordResetOtp, verifyEmailOtp, verifyPasswordResetOtp } from "./otp.service.js";
import {
  createSession,
  findActiveSessionById,
  listUserSessions,
  matchesRefreshToken,
  revokeAllUserSessions,
  revokeSession,
  rotateSessionRefreshToken,
} from "./session.service.js";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "./token.service.js";
import Session from "../models/session.model.js";

function publicUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
    isVerified: user.isVerified,
  };
}

async function issueAuthTokens(user, { ip, userAgent }) {
  const sessionId = new mongoose.Types.ObjectId();
  const refreshToken = signRefreshToken({
    userId: user._id,
    sessionId,
  });
  const accessToken = signAccessToken({
    userId: user._id,
    sessionId,
    role: user.role,
  });

  await createSession({
    sessionId,
    userId: user._id,
    refreshToken,
    ip,
    userAgent,
  });

  return { accessToken, refreshToken, sessionId };
}

export async function registerUser({ username, email, password }) {
  const existing = await User.findOne({
    $or: [{ username }, { email: email.toLowerCase() }],
  });

  if (existing) {
    throw new AppError("Username or email is already registered", 409);
  }

  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);

  const user = await User.create({
    username,
    email: email.toLowerCase(),
    password: passwordHash,
    isVerified: false,
  });

  const otpMeta = await issueEmailVerificationOtp(user.email);

  return {
    user: publicUser(user),
    otp: otpMeta,
  };
}

export async function verifyRegistrationOtp({ email, otp }) {
  await verifyEmailOtp(email, otp);

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    throw new AppError("User not found", 404);
  }

  if (user.isVerified) {
    throw new AppError("Email is already verified", 400);
  }

  user.isVerified = true;
  await user.save();

  return { user: publicUser(user) };
}

export async function resendRegistrationOtp(email) {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    // Avoid account enumeration
    return {
      expiresInMinutes: config.otp.expiresInMinutes,
    };
  }

  if (user.isVerified) {
    throw new AppError("Email is already verified", 400);
  }

  return issueEmailVerificationOtp(user.email);
}

export async function loginUser({ email, password, ip, userAgent }) {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }

  const passwordOk = await bcrypt.compare(password, user.password);
  if (!passwordOk) {
    throw new AppError("Invalid email or password", 401);
  }

  if (!user.isVerified) {
    throw new AppError("Please verify your email before logging in", 403);
  }

  const tokens = await issueAuthTokens(user, { ip, userAgent });

  return {
    user: publicUser(user),
    accessToken: tokens.accessToken,
    refreshToken: tokens.refreshToken,
  };
}

export async function refreshAuthTokens(refreshToken, { ip, userAgent }) {
  const payload = verifyRefreshToken(refreshToken);

  const session = await Session.findById(payload.sid);
  if (!session) {
    throw new AppError("Session not found", 401);
  }

  if (String(session.user) !== String(payload.sub)) {
    throw new AppError("Invalid refresh token", 401);
  }

  if (session.revoked) {
    throw new AppError("Session has been revoked", 401);
  }

  if (session.expiresAt.getTime() < Date.now()) {
    throw new AppError("Session expired", 401);
  }

  if (!matchesRefreshToken(session, refreshToken)) {
    await revokeAllUserSessions(session.user);
    throw new AppError("Refresh token reuse detected. All sessions revoked.", 401);
  }

  const user = await User.findById(session.user);
  if (!user) {
    throw new AppError("User not found", 401);
  }

  const newRefreshToken = signRefreshToken({
    userId: user._id,
    sessionId: session._id,
  });
  const accessToken = signAccessToken({
    userId: user._id,
    sessionId: session._id,
    role: user.role,
  });

  await rotateSessionRefreshToken(session, newRefreshToken);

  if (ip) session.ip = ip;
  if (userAgent) session.userAgent = userAgent;
  await session.save();

  return {
    accessToken,
    refreshToken: newRefreshToken,
    user: publicUser(user),
  };
}

export async function logoutCurrentSession(refreshToken) {
  if (!refreshToken) return;

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch {
    return;
  }

  const session = await Session.findById(payload.sid);
  if (session && matchesRefreshToken(session, refreshToken) && !session.revoked) {
    await revokeSession(session);
  }
}

export async function logoutEverySession(userId) {
  await revokeAllUserSessions(userId);
}

export async function getCurrentUser(userId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return publicUser(user);
}

export async function getSessions(userId) {
  return listUserSessions(userId);
}

export async function revokeSessionForUser(userId, sessionId) {
  const session = await findActiveSessionById(sessionId);
  if (!session || String(session.user) !== String(userId)) {
    throw new AppError("Session not found", 404);
  }
  await revokeSession(session);
}

export async function requestPasswordReset(email) {
  const user = await User.findOne({ email: email.toLowerCase() });

  // Avoid account enumeration
  if (!user || !user.isVerified) {
    return {
      expiresInMinutes: config.otp.expiresInMinutes,
    };
  }

  return issuePasswordResetOtp(user.email);
}

export async function resetPasswordWithOtp({ email, otp, password }) {
  await verifyPasswordResetOtp(email, otp);

  const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
  if (!user) {
    throw new AppError("User not found", 404);
  }

  user.password = await bcrypt.hash(password, config.bcryptRounds);
  await user.save();
  await revokeAllUserSessions(user._id);

  return { user: publicUser(user) };
}
