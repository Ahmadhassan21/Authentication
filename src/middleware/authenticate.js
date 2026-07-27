import User from "../models/user.model.js";
import { findActiveSessionById } from "../services/session.service.js";
import { verifyAccessToken } from "../services/token.service.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const authenticate = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    throw new AppError("Authentication required", 401);
  }

  const token = header.slice(7).trim();
  if (!token) {
    throw new AppError("Authentication required", 401);
  }

  const payload = verifyAccessToken(token);

  const session = await findActiveSessionById(payload.sid);
  if (!session) {
    throw new AppError("Session is invalid or expired", 401);
  }

  if (String(session.user) !== String(payload.sub)) {
    throw new AppError("Invalid access token", 401);
  }

  const user = await User.findById(payload.sub);
  if (!user) {
    throw new AppError("User not found", 401);
  }

  if (!user.isVerified) {
    throw new AppError("Email is not verified", 403);
  }

  req.user = user;
  req.session = session;
  req.auth = {
    userId: user._id,
    sessionId: session._id,
    role: user.role,
  };

  next();
});

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new AppError("Authentication required", 401));
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return next(new AppError("You do not have permission to perform this action", 403));
    }

    next();
  };
}
