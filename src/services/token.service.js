import jwt from "jsonwebtoken";
import crypto from "crypto";
import config from "../config/config.js";
import { AppError } from "../utils/AppError.js";

const ACCESS = "access";
const REFRESH = "refresh";

function signToken(payload, secret, expiresIn) {
  return jwt.sign(payload, secret, {
    expiresIn,
    algorithm: "HS256",
  });
}

export function signAccessToken({ userId, sessionId, role }) {
  return signToken(
    {
      sub: String(userId),
      sid: String(sessionId),
      role,
      typ: ACCESS,
    },
    config.jwt.accessSecret,
    config.jwt.accessExpiresIn
  );
}

export function signRefreshToken({ userId, sessionId }) {
  return signToken(
    {
      sub: String(userId),
      sid: String(sessionId),
      typ: REFRESH,
      jti: crypto.randomUUID(),
    },
    config.jwt.refreshSecret,
    config.jwt.refreshExpiresIn
  );
}

export function verifyAccessToken(token) {
  try {
    const payload = jwt.verify(token, config.jwt.accessSecret, {
      algorithms: ["HS256"],
    });

    if (payload.typ !== ACCESS) {
      throw new AppError("Invalid access token", 401);
    }

    return payload;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Invalid or expired access token", 401);
  }
}

export function verifyRefreshToken(token) {
  try {
    const payload = jwt.verify(token, config.jwt.refreshSecret, {
      algorithms: ["HS256"],
    });

    if (payload.typ !== REFRESH) {
      throw new AppError("Invalid refresh token", 401);
    }

    return payload;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError("Invalid or expired refresh token", 401);
  }
}

export function getRefreshExpiryDate() {
  const ms = config.cookie.maxAgeMs;
  return new Date(Date.now() + ms);
}
