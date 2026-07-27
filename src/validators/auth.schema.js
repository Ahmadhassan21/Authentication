import { z } from "zod";

const passwordSchema = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password must be at most 72 characters")
  .regex(/[A-Za-z]/, "Password must contain a letter")
  .regex(/[0-9]/, "Password must contain a number");

export const registerSchema = z.object({
  body: z.object({
    username: z
      .string()
      .trim()
      .min(3, "Username must be at least 3 characters")
      .max(30, "Username must be at most 30 characters")
      .regex(
        /^[a-zA-Z0-9]+(?:[ _-][a-zA-Z0-9]+)*$/,
        "Username can contain letters, numbers, spaces, hyphens, and underscores"
      )
      .transform((value) => value.replace(/\s+/g, " ")),
    email: z.string().trim().email("Invalid email address").toLowerCase(),
    password: passwordSchema,
  }),
});

export const verifyOtpSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address").toLowerCase(),
    otp: z.string().trim().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
  }),
});

export const resendOtpSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address").toLowerCase(),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address").toLowerCase(),
    password: z.string().min(1, "Password is required"),
  }),
});

export const sessionIdSchema = z.object({
  params: z.object({
    sessionId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid session id"),
  }),
});

export const forgotPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address").toLowerCase(),
  }),
});

export const resetPasswordSchema = z.object({
  body: z.object({
    email: z.string().trim().email("Invalid email address").toLowerCase(),
    otp: z.string().trim().regex(/^\d{6}$/, "OTP must be a 6-digit code"),
    password: passwordSchema,
  }),
});
