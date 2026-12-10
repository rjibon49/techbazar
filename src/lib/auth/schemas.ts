import { z } from "zod";

import { AUTH_CONFIG } from "./config";

// ==========================================
// Common Authentication Fields
// ==========================================

export const emailSchema = z
  .string()
  .trim()
  .max(254)
  .pipe(z.email());

export const loginPasswordSchema = z
  .string()
  .min(1)
  .max(AUTH_CONFIG.password.maximumLength)
  .refine(
    (value) => !value.includes("\u0000"),
    "Invalid password",
  );

export const newPasswordSchema = z
  .string()
  .min(AUTH_CONFIG.password.minimumLength)
  .max(AUTH_CONFIG.password.maximumLength)
  .refine(
    (value) => !value.includes("\u0000"),
    "Invalid password",
  )
  .refine(
    (value) => value.trim() === value,
    "Password cannot start or end with whitespace",
  );

const customerNameSchema = z
  .string()
  .trim()
  .min(1)
  .max(100)
  .refine(
    (value) =>
      !/[\u0000-\u001F\u007F]/.test(value),
    "Invalid name",
  );

const customerIdSchema = z
  .number()
  .int()
  .positive()
  .max(Number.MAX_SAFE_INTEGER);

// ==========================================
// Customer Login
// ==========================================

export const loginSchema = z
  .object({
    identifier: z
      .string()
      .trim()
      .min(1)
      .max(254)
      .refine(
        (value) =>
          !/[\u0000-\u001F\u007F]/.test(value),
        "Invalid login identifier",
      ),

    password: loginPasswordSchema,

    rememberMe: z
      .boolean()
      .default(false),
  })
  .strict();

// ==========================================
// Customer Registration
// ==========================================

export const registerSchema = z
  .object({
    firstName: customerNameSchema,

    lastName: customerNameSchema,

    email: emailSchema,

    password: newPasswordSchema,

    acceptTerms: z.literal(true),
  })
  .strict();

// ==========================================
// Email Verification Code
// ==========================================

export const verificationCodeSchema = z
  .string()
  .regex(
    /^[0-9]{6}$/,
    "Enter a valid six-digit verification code",
  );

// ==========================================
// Password-Free Email Verification
// ==========================================

export const verifyEmailSchema = z
  .object({
    email: emailSchema,

    code: verificationCodeSchema,
  })
  .strict();

// ==========================================
// Resend Verification Code
// ==========================================

export const resendVerificationSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

// ==========================================
// Pending Registration Context
// ==========================================

export const pendingRegistrationContextResponseSchema =
  z
    .object({
      email: emailSchema.nullable(),

      resendAfter: z
        .number()
        .int()
        .min(0)
        .max(60),
    })
    .strict();

// ==========================================
// Forgot Password
// ==========================================

export const forgotPasswordSchema = z
  .object({
    email: emailSchema,
  })
  .strict();

// ==========================================
// Password Reset
// ==========================================

export const passwordResetTokenSchema = z
  .string()
  .regex(
    /^[a-f0-9]{32}_[A-Za-z0-9_-]{43}$/,
    "Invalid password reset token",
  );

export const resetPasswordSchema = z
  .object({
    token: passwordResetTokenSchema,

    password: newPasswordSchema,
  })
  .strict();

// ==========================================
// Change Password
// ==========================================

export const changePasswordSchema = z
  .object({
    currentPassword: loginPasswordSchema,

    newPassword: newPasswordSchema,
  })
  .strict()
  .refine(
    (value) =>
      value.currentPassword !==
      value.newPassword,
    {
      path: ["newPassword"],

      message:
        "Choose a different password.",
    },
  );

// ==========================================
// Session Token Format
// ==========================================

export const authSessionTokenSchema = z
  .string()
  .regex(/^[A-Za-z0-9_-]{43}$/);

// ==========================================
// Public Customer Information
// ==========================================

export const customerSchema = z.object({
  id: customerIdSchema,

  email: emailSchema,

  firstName: z.string().max(100),

  lastName: z.string().max(100),

  displayName: z.string().max(250),

  emailVerified: z.boolean(),

  role: z.literal("customer"),
});

// ==========================================
// Authentication Session Response
// ==========================================

export const authSessionResponseSchema =
  z.discriminatedUnion(
    "authenticated",
    [
      z.object({
        authenticated: z.literal(true),

        customer: customerSchema,

        expiresAt: z.iso.datetime(),
      }),

      z.object({
        authenticated: z.literal(false),

        customer: z.null(),
      }),
    ],
  );

// ==========================================
// Customer Registration Response
// ==========================================

export const registerResponseSchema =
  z.object({
    accepted: z.literal(true),

    verificationRequired: z.literal(true),
  });

// ==========================================
// Private WordPress Login Response
// ==========================================

export const wordpressLoginResponseSchema =
  z.object({
    token: authSessionTokenSchema,

    rememberMe: z.boolean(),

    expiresAt: z.iso.datetime(),

    customer: customerSchema,
  });

// ==========================================
// Public Customer Login Response
// ==========================================

export const loginResponseSchema =
  z.object({
    authenticated: z.literal(true),

    customer: customerSchema,

    expiresAt: z.iso.datetime(),
  });

// ==========================================
// Customer Logout Response
// ==========================================

export const logoutResponseSchema =
  z.object({
    success: z.literal(true),
  });

// ==========================================
// Common Authentication Responses
// ==========================================

export const authAcceptedResponseSchema =
  z.object({
    accepted: z.literal(true),
  });

export const authSuccessResponseSchema =
  z.object({
    success: z.literal(true),
  });

// ==========================================
// Verification and Recovery Responses
// ==========================================

export const verifyEmailResponseSchema =
  authSuccessResponseSchema;

export const resendVerificationResponseSchema =
  authAcceptedResponseSchema;

export const forgotPasswordResponseSchema =
  authAcceptedResponseSchema;

export const resetPasswordResponseSchema =
  authSuccessResponseSchema;

// ==========================================
// Authentication Input Types
// ==========================================

export type LoginInput =
  z.input<typeof loginSchema>;

export type RegisterInput =
  z.input<typeof registerSchema>;

export type VerifyEmailInput =
  z.input<typeof verifyEmailSchema>;

export type ResendVerificationInput =
  z.input<typeof resendVerificationSchema>;

export type ForgotPasswordInput =
  z.input<typeof forgotPasswordSchema>;

export type ResetPasswordInput =
  z.input<typeof resetPasswordSchema>;

export type ChangePasswordInput =
  z.input<typeof changePasswordSchema>;

// ==========================================
// Customer Information
// ==========================================

export type Customer =
  z.infer<typeof customerSchema>;

// ==========================================
// Authentication Response Types
// ==========================================

export type AuthSessionResponse =
  z.infer<typeof authSessionResponseSchema>;

export type RegisterResponse =
  z.infer<typeof registerResponseSchema>;

export type WordPressLoginResponse =
  z.infer<typeof wordpressLoginResponseSchema>;

export type LoginResponse =
  z.infer<typeof loginResponseSchema>;

export type LogoutResponse =
  z.infer<typeof logoutResponseSchema>;

export type VerifyEmailResponse =
  z.infer<typeof verifyEmailResponseSchema>;

export type ResendVerificationResponse =
  z.infer<typeof resendVerificationResponseSchema>;

export type ForgotPasswordResponse =
  z.infer<typeof forgotPasswordResponseSchema>;

export type ResetPasswordResponse =
  z.infer<typeof resetPasswordResponseSchema>;

export type PendingRegistrationContextResponse =
  z.infer<
    typeof pendingRegistrationContextResponseSchema
  >;
