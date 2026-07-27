import Session from "../models/session.model.js";
import { hashToken } from "../utils/crypto.js";
import { getRefreshExpiryDate } from "./token.service.js";

export async function createSession({ sessionId, userId, refreshToken, ip, userAgent }) {
  return Session.create({
    ...(sessionId ? { _id: sessionId } : {}),
    user: userId,
    refreshTokenHash: hashToken(refreshToken),
    ip: ip || "unknown",
    userAgent: userAgent || "unknown",
    expiresAt: getRefreshExpiryDate(),
  });
}

export async function findActiveSessionById(sessionId) {
  return Session.findOne({
    _id: sessionId,
    revoked: false,
    expiresAt: { $gt: new Date() },
  });
}

export async function rotateSessionRefreshToken(session, refreshToken) {
  session.refreshTokenHash = hashToken(refreshToken);
  session.expiresAt = getRefreshExpiryDate();
  session.revoked = false;
  await session.save();
  return session;
}

export async function revokeSession(session) {
  session.revoked = true;
  await session.save();
  return session;
}

export async function revokeAllUserSessions(userId) {
  await Session.updateMany(
    { user: userId, revoked: false },
    { $set: { revoked: true } }
  );
}

export async function listUserSessions(userId) {
  return Session.find({ user: userId, revoked: false, expiresAt: { $gt: new Date() } })
    .select("_id ip userAgent createdAt updatedAt expiresAt")
    .sort({ createdAt: -1 })
    .lean();
}

export function matchesRefreshToken(session, refreshToken) {
  return session.refreshTokenHash === hashToken(refreshToken);
}
