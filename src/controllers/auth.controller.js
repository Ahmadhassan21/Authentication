import * as authService from "../services/auth.service.js";
import {
  clearRefreshTokenCookie,
  getRefreshTokenFromRequest,
  setRefreshTokenCookie,
} from "../utils/cookies.js";
import { sendSuccess } from "../utils/response.js";
import { asyncHandler } from "../utils/asyncHandler.js";

function clientMeta(req) {
  return {
    ip: req.ip,
    userAgent: req.get("user-agent"),
  };
}

export const register = asyncHandler(async (req, res) => {
  const result = await authService.registerUser(req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Registration successful. Please verify your email with the OTP sent.",
    data: result,
  });
});

export const verifyOtp = asyncHandler(async (req, res) => {
  const result = await authService.verifyRegistrationOtp(req.body);

  return sendSuccess(res, {
    message: "Email verified successfully. You can now log in.",
    data: result,
  });
});

export const resendOtp = asyncHandler(async (req, res) => {
  const otp = await authService.resendRegistrationOtp(req.body.email);

  return sendSuccess(res, {
    message: "If the account exists and is unverified, a new OTP has been sent.",
    data: { otp },
  });
});

export const login = asyncHandler(async (req, res) => {
  const result = await authService.loginUser({
    ...req.body,
    ...clientMeta(req),
  });

  setRefreshTokenCookie(res, result.refreshToken);

  return sendSuccess(res, {
    message: "Login successful",
    data: {
      user: result.user,
      accessToken: result.accessToken,
    },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const refreshToken = getRefreshTokenFromRequest(req);
  if (!refreshToken) {
    clearRefreshTokenCookie(res);
    return res.status(401).json({
      success: false,
      message: "Refresh token not found",
    });
  }

  try {
    const result = await authService.refreshAuthTokens(refreshToken, clientMeta(req));
    setRefreshTokenCookie(res, result.refreshToken);

    return sendSuccess(res, {
      message: "Token refreshed successfully",
      data: {
        user: result.user,
        accessToken: result.accessToken,
      },
    });
  } catch (error) {
    clearRefreshTokenCookie(res);
    throw error;
  }
});

export const logout = asyncHandler(async (req, res) => {
  const refreshToken = getRefreshTokenFromRequest(req);
  await authService.logoutCurrentSession(refreshToken);
  clearRefreshTokenCookie(res);

  return sendSuccess(res, {
    message: "Logged out successfully",
  });
});

export const logoutAll = asyncHandler(async (req, res) => {
  await authService.logoutEverySession(req.auth.userId);
  clearRefreshTokenCookie(res);

  return sendSuccess(res, {
    message: "Logged out from all devices",
  });
});

export const me = asyncHandler(async (req, res) => {
  const user = await authService.getCurrentUser(req.auth.userId);

  return sendSuccess(res, {
    message: "User fetched successfully",
    data: { user },
  });
});

export const listSessions = asyncHandler(async (req, res) => {
  const sessions = await authService.getSessions(req.auth.userId);

  return sendSuccess(res, {
    message: "Sessions fetched successfully",
    data: {
      sessions,
      currentSessionId: req.auth.sessionId,
    },
  });
});

export const revokeSession = asyncHandler(async (req, res) => {
  await authService.revokeSessionForUser(req.auth.userId, req.params.sessionId);

  if (String(req.params.sessionId) === String(req.auth.sessionId)) {
    clearRefreshTokenCookie(res);
  }

  return sendSuccess(res, {
    message: "Session revoked successfully",
  });
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const otp = await authService.requestPasswordReset(req.body.email);

  return sendSuccess(res, {
    message: "If an account exists for that email, a reset code has been sent.",
    data: { otp },
  });
});

export const resetPassword = asyncHandler(async (req, res) => {
  const result = await authService.resetPasswordWithOtp(req.body);

  return sendSuccess(res, {
    message: "Password reset successful. You can now log in.",
    data: result,
  });
});
