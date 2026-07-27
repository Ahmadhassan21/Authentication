import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { authenticate } from "../middleware/authenticate.js";
import {
  authRateLimiter,
  otpRateLimiter,
  refreshRateLimiter,
} from "../middleware/rateLimiter.js";
import { validate } from "../middleware/validate.js";
import {
  loginSchema,
  registerSchema,
  resendOtpSchema,
  sessionIdSchema,
  verifyOtpSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "../validators/auth.schema.js";

const authRouter = Router();

authRouter.post(
  "/register",
  authRateLimiter,
  validate(registerSchema),
  authController.register
);

authRouter.post(
  "/verify-otp",
  otpRateLimiter,
  validate(verifyOtpSchema),
  authController.verifyOtp
);

authRouter.post(
  "/resend-otp",
  otpRateLimiter,
  validate(resendOtpSchema),
  authController.resendOtp
);

authRouter.post(
  "/login",
  authRateLimiter,
  validate(loginSchema),
  authController.login
);

authRouter.post(
  "/forgot-password",
  authRateLimiter,
  validate(forgotPasswordSchema),
  authController.forgotPassword
);

authRouter.post(
  "/reset-password",
  authRateLimiter,
  validate(resetPasswordSchema),
  authController.resetPassword
);

authRouter.post(
  "/refresh",
  refreshRateLimiter,
  authController.refresh
);

authRouter.post("/logout", authController.logout);

authRouter.post("/logout-all", authenticate, authController.logoutAll);

authRouter.get("/me", authenticate, authController.me);

authRouter.get("/sessions", authenticate, authController.listSessions);

authRouter.delete(
  "/sessions/:sessionId",
  authenticate,
  validate(sessionIdSchema),
  authController.revokeSession
);

export default authRouter;
