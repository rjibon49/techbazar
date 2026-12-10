"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  type FormEvent,
  type InputHTMLAttributes,
} from "react";

import Link from "next/link";

import { useRouter } from "next/navigation";

import {
  UserRound,
  MailCheck,
  Eye,
  EyeOff,
  ShieldCheck,
  AlertCircle,
  CheckCircle2,
  LoaderCircle,
} from "lucide-react";

import Button from "@/components/ui/Button";

import { AUTH_CONFIG } from "@/lib/auth/config";

import { AUTH_UI_CONFIG } from "@/lib/auth/ui-config";

import {
  loginSchema,
  registerSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  pendingRegistrationContextResponseSchema,
} from "@/lib/auth/schemas";

import {
  useAuthStore,
  type AuthOperationResult,
} from "@/stores/auth-store";

// ==========================================
// Component Types
// ==========================================

export type AuthFormMode =
  | "login"
  | "register"
  | "verify"
  | "forgot"
  | "reset";

interface CustomerAuthFormProps {
  mode: AuthFormMode;
}

interface FieldProps
  extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
}

type PendingState =
  | "loading"
  | "ready"
  | "missing"
  | "error";

// ==========================================
// Authentication Form Configuration
// ==========================================

const FORM_CONFIG = {
  login: {
    title: "Sign In",
    description:
      "Sign in to your TechBazar account.",
    button: "Sign In",
  },

  register: {
    title: "Create Account",
    description:
      "Create your TechBazar customer account.",
    button: "Create Account",
  },

  verify: {
    title: "Verify Email",
    description:
      "Enter the six-digit verification code sent to your email address.",
    button: "Verify Email",
  },

  forgot: {
    title: "Forgot Password",
    description:
      "Request a password reset token using your registered email address.",
    button: "Send Reset Token",
  },

  reset: {
    title: "Reset Password",
    description:
      "Enter the reset token from your email and choose a new password.",
    button: "Reset Password",
  },
} as const;

// ==========================================
// Reusable Form Field
// ==========================================

function Field({
  label,
  ...props
}: FieldProps) {
  return (
    <label className="block space-y-2">

      <span className="text-sm font-medium">
        {label}
      </span>

      <input
        {...props}
        className="h-11 w-full rounded-md border border-border bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-50 read-only:bg-slate-50"
      />

    </label>
  );
}

// ==========================================
// Authentication Feature Availability
// ==========================================

function modeEnabled(
  mode: AuthFormMode,
): boolean {
  switch (mode) {
    case "login":
      return AUTH_UI_CONFIG.loginEnabled;

    case "register":
      return (
        AUTH_UI_CONFIG.registrationEnabled &&

        AUTH_UI_CONFIG.verificationEnabled &&

        AUTH_UI_CONFIG.termsUrl.trim().length > 0
      );

    case "verify":
      return (
        AUTH_UI_CONFIG.registrationEnabled &&

        AUTH_UI_CONFIG.verificationEnabled
      );

    case "forgot":
    case "reset":
      return AUTH_UI_CONFIG.recoveryEnabled;
  }
}

// ==========================================
// Customer Authentication Form
// ==========================================

export default function CustomerAuthForm({
  mode,
}: CustomerAuthFormProps) {
  const router = useRouter();

  const termsId = useId();

  const activeOperation = useAuthStore(
    (state) => state.activeOperation,
  );

  const authStatus = useAuthStore(
    (state) => state.status,
  );

  const initialized = useAuthStore(
    (state) => state.initialized,
  );

  const customer = useAuthStore(
    (state) => state.customer,
  );

  // ========================================
  // Form State
  // ========================================

  const [firstName, setFirstName] =
    useState("");

  const [lastName, setLastName] =
    useState("");

  const [email, setEmail] =
    useState("");

  const [identifier, setIdentifier] =
    useState("");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [code, setCode] =
    useState("");

  const [resetToken, setResetToken] =
    useState("");

  const [rememberMe, setRememberMe] =
    useState(false);

  const [acceptTerms, setAcceptTerms] =
    useState(false);

  const [showPassword, setShowPassword] =
    useState(false);

  const [working, setWorking] =
    useState(false);

  const [error, setError] =
    useState<string | null>(null);

  const [notice, setNotice] =
    useState<string | null>(null);

  const [completed, setCompleted] =
    useState(false);

  // ========================================
  // Registration Verification State
  // ========================================

  const [pendingState, setPendingState] =
    useState<PendingState>("loading");

  const [contextAttempt, setContextAttempt] =
    useState(0);

  const [resendAfter, setResendAfter] =
    useState(0);

  const operationRef = useRef(false);

  const config = FORM_CONFIG[mode];

  const enabled = modeEnabled(mode);

  const busy =
    working || activeOperation !== null;

  // Verification no longer requires a password.

  const needsPassword =
    mode === "login" ||
    mode === "register" ||
    mode === "reset";

  const needsConfirmation =
    mode === "register" ||
    mode === "reset";

  const verificationReady =
    mode !== "verify" ||
    pendingState === "ready";

  const showForm =
    enabled &&
    !completed &&
    verificationReady;

  // ========================================
  // Retrieve Pending Registration Context
  // ========================================

  useEffect(() => {
    if (
      mode !== "verify" ||
      !enabled
    ) {
      return;
    }

    const controller =
      new AbortController();

    async function loadContext() {
      try {
        const response = await fetch(
          "/api/auth/verify-email",
          {
            method: "GET",

            credentials: "same-origin",

            cache: "no-store",

            redirect: "error",

            headers: {
              Accept: "application/json",

              "X-TechBazar-Auth": "1",
            },

            signal: AbortSignal.any([
              controller.signal,

              AbortSignal.timeout(
                AUTH_CONFIG.request.clientTimeoutMs,
              ),
            ]),
          },
        );

        if (!response.ok) {
          throw new Error(
            "Registration context unavailable",
          );
        }

        const payload: unknown =
          await response.json();

        const parsed =
          pendingRegistrationContextResponseSchema.safeParse(
            payload,
          );

        if (!parsed.success) {
          throw new Error(
            "Invalid registration context",
          );
        }

        if (controller.signal.aborted) {
          return;
        }

        if (parsed.data.email === null) {
          setPendingState("missing");

          return;
        }

        // Automatically prefill the email.

        setEmail(parsed.data.email);

        setResendAfter(
          parsed.data.resendAfter,
        );

        setPendingState("ready");

      } catch {
        if (!controller.signal.aborted) {
          setPendingState("error");
        }
      }
    }

    void loadContext();

    return () => {
      controller.abort();
    };
  }, [
    mode,
    enabled,
    contextAttempt,
  ]);

  // ========================================
  // Resend Verification Countdown
  // ========================================

  useEffect(() => {
    if (resendAfter <= 0) {
      return;
    }

    const timer = window.setTimeout(
      () => {
        setResendAfter(
          (seconds) =>
            Math.max(0, seconds - 1),
        );
      },
      1000,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [resendAfter]);

  // ========================================
  // Clear Sensitive Form Fields
  // ========================================

  function clearSensitiveFields() {
    setPassword("");

    setConfirmPassword("");

    setCode("");

    setResetToken("");

    setShowPassword(false);
  }

  // ========================================
  // Submit Authentication Form
  // ========================================

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    if (
      !showForm ||
      busy ||
      operationRef.current
    ) {
      return;
    }

    setError(null);

    setNotice(null);

    if (
      needsConfirmation &&
      password !== confirmPassword
    ) {
      setError(
        "Passwords do not match.",
      );

      return;
    }

    operationRef.current = true;

    setWorking(true);

    try {
      const auth =
        useAuthStore.getState();

      let result: AuthOperationResult;

      switch (mode) {

        // ==================================
        // Customer Login
        // ==================================

        case "login": {
          const parsed =
            loginSchema.safeParse({
              identifier,

              password,

              rememberMe,
            });

          if (!parsed.success) {
            setError(
              "Enter a valid email or username and password.",
            );

            return;
          }

          result =
            await auth.login(parsed.data);

          break;
        }

        // ==================================
        // Customer Registration
        // ==================================

        case "register": {
          const parsed =
            registerSchema.safeParse({
              firstName,

              lastName,

              email,

              password,

              acceptTerms,
            });

          if (!parsed.success) {
            setError(
              "Check your name, email, password and terms acceptance.",
            );

            return;
          }

          result =
            await auth.register(parsed.data);

          break;
        }

        // ==================================
        // Password-Free Email Verification
        // ==================================

        case "verify": {
          const parsed =
            verifyEmailSchema.safeParse({
              email,

              code,
            });

          if (!parsed.success) {
            setError(
              "Enter a valid six-digit verification code.",
            );

            return;
          }

          result =
            await auth.verifyEmail(parsed.data);

          break;
        }

        // ==================================
        // Forgot Password
        // ==================================

        case "forgot": {
          const parsed =
            forgotPasswordSchema.safeParse({
              email,
            });

          if (!parsed.success) {
            setError(
              "Enter a valid email address.",
            );

            return;
          }

          result =
            await auth.forgotPassword(
              parsed.data,
            );

          break;
        }

        // ==================================
        // Reset Password
        // ==================================

        case "reset": {
          const parsed =
            resetPasswordSchema.safeParse({
              token: resetToken.trim(),

              password,
            });

          if (!parsed.success) {
            setError(
              "Enter a valid reset token and new password.",
            );

            return;
          }

          result =
            await auth.resetPassword(
              parsed.data,
            );

          break;
        }
      }

      // ====================================
      // Handle Operation Result
      // ====================================

      if (!result.success) {
        setError(result.message);

        return;
      }

      clearSensitiveFields();

      if (mode === "login") {
        router.replace("/account");

        return;
      }

      setCompleted(true);

      switch (mode) {
        case "register":
          setNotice(
            "Your registration request has been received. " +
            "If this is a new account, check your email for a verification code. " +
            "If you already have an account, sign in or reset your password. " +
            "Remember to check your Spam or Junk folder.",
          );

          break;

        case "verify":
          setNotice(
            "Your email is verified and your account is ready. " +
            "Sign in using the password you selected during registration.",
          );

          break;

        case "forgot":
          setNotice(
            "If an eligible account exists, password reset instructions " +
            "will be sent to your email. " +
            "Check your inbox and Spam or Junk folder.",
          );

          break;

        case "reset":
          setNotice(
            "Your password has been reset. " +
            "Sign in with your new password.",
          );

          break;
      }

    } catch {
      setError(
        "The request could not be completed. Please try again.",
      );

    } finally {
      operationRef.current = false;

      setWorking(false);
    }
  }

  // ========================================
  // Resend Verification Code
  // ========================================

  async function handleResend() {
    if (
      mode !== "verify" ||

      !showForm ||

      busy ||

      operationRef.current ||

      resendAfter > 0
    ) {
      return;
    }

    const parsed =
      resendVerificationSchema.safeParse({
        email,
      });

    if (!parsed.success) {
      setError(
        "Restart registration to request a new verification code.",
      );

      return;
    }

    operationRef.current = true;

    setWorking(true);

    setError(null);

    setNotice(null);

    try {
      const result =
        await useAuthStore
          .getState()
          .resendVerification(parsed.data);

      if (!result.success) {
        setError(result.message);

        if (result.code === "RATE_LIMITED") {
          setResendAfter(60);
        }

        return;
      }

      // The previously entered code is no
      // longer valid when a new code is issued.

      setCode("");

      setResendAfter(60);

      setNotice(
        "If your registration is eligible, a new verification code " +
        "will be sent. Check your inbox and Spam or Junk folder.",
      );

    } catch {
      setError(
        "Unable to request another verification code.",
      );

    } finally {
      operationRef.current = false;

      setWorking(false);
    }
  }

  // ========================================
  // Existing Customer Session
  // ========================================

  if (
    initialized &&

    activeOperation === null &&

    authStatus === "authenticated" &&

    customer !== null &&

    (
      mode === "login" ||
      mode === "register"
    )
  ) {
    return (
      <div className="space-y-4 rounded-xl border border-border bg-surface p-6 text-center">

        <CheckCircle2
          size={36}
          className="mx-auto text-success"
        />

        <h2 className="text-xl font-semibold">
          You are already signed in
        </h2>

        <Link
          href="/account"
          className="inline-flex rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          Go to My Account
        </Link>

      </div>
    );
  }

  // ========================================
  // Authentication Form Presentation
  // ========================================

  return (
    <div className="space-y-6 rounded-xl border border-border bg-surface p-5 sm:p-7">

      {/* Form Header */}

      <div className="space-y-2 text-center">

        <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">

          {mode === "verify" ? (
            <MailCheck
              size={30}
              strokeWidth={1.5}
            />
          ) : (
            <UserRound
              size={30}
              strokeWidth={1.5}
            />
          )}

        </div>

        <h1 className="text-2xl font-bold">
          {config.title}
        </h1>

        <p className="text-sm leading-6 text-muted">
          {config.description}
        </p>

      </div>

      {/* Feature Unavailable */}

      {!enabled && (
        <div
          role="alert"
          className="rounded-md border border-border p-4 text-sm text-muted"
        >
          This account service is currently unavailable.
        </div>
      )}

      {/* Error Feedback */}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle
            size={18}
            className="mt-0.5 shrink-0"
          />

          {error}
        </div>
      )}

      {/* Success Feedback */}

      {notice && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-md border border-green-200 bg-green-50 p-3 text-sm leading-6 text-green-800"
        >
          <CheckCircle2
            size={18}
            className="mt-0.5 shrink-0"
          />

          {notice}
        </div>
      )}

      {/* Registration Context Loading */}

      {enabled &&
        mode === "verify" &&
        !completed &&
        pendingState === "loading" && (
          <div
            role="status"
            className="flex items-center justify-center gap-2 py-6 text-sm text-muted"
          >
            <LoaderCircle
              size={18}
              className="animate-spin"
            />

            Checking registration...

          </div>
        )}

      {/* Missing Registration Session */}

      {enabled &&
        mode === "verify" &&
        !completed &&
        pendingState === "missing" && (
          <div className="space-y-3 rounded-md border border-border p-4 text-sm">

            <p role="alert">
              Your registration session is missing
              or has expired. Start registration
              again in this browser.
            </p>

            <Link
              href="/register"
              className="block text-center font-semibold text-primary hover:underline"
            >
              Restart Registration
            </Link>

          </div>
        )}

      {/* Registration Context Error */}

      {enabled &&
        mode === "verify" &&
        !completed &&
        pendingState === "error" && (
          <div className="space-y-3 rounded-md border border-border p-4 text-sm">

            <p role="alert">
              Unable to retrieve your registration session.
            </p>

            <Button
              fullWidth
              variant="outline"
              onClick={() => {
                setPendingState("loading");

                setContextAttempt(
                  (value) => value + 1,
                );
              }}
            >
              Try Again
            </Button>

          </div>
        )}

      {/* Authentication Form */}

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >

          {/* Registration Name Fields */}

          {mode === "register" && (
            <div className="grid gap-3 sm:grid-cols-2">

              <Field
                label="First name"
                name="firstName"
                autoComplete="given-name"
                required
                maxLength={100}
                disabled={busy}
                value={firstName}
                onChange={(event) =>
                  setFirstName(event.target.value)
                }
              />

              <Field
                label="Last name"
                name="lastName"
                autoComplete="family-name"
                required
                maxLength={100}
                disabled={busy}
                value={lastName}
                onChange={(event) =>
                  setLastName(event.target.value)
                }
              />

            </div>
          )}

          {/* Login Identifier */}

          {mode === "login" && (
            <Field
              label="Email or username"
              name="identifier"
              autoComplete="username"
              required
              maxLength={254}
              disabled={busy}
              value={identifier}
              onChange={(event) =>
                setIdentifier(event.target.value)
              }
            />
          )}

          {/* Email Address */}

          {mode !== "login" &&
            mode !== "reset" && (
              <Field
                label="Email address"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                readOnly={mode === "verify"}
                disabled={busy}
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
              />
            )}

          {/* Verification Code */}

          {mode === "verify" && (
            <>

              <Field
                label="Verification code"
                name="code"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                required
                maxLength={6}
                disabled={busy}
                value={code}
                placeholder="Enter 6-digit code"
                onChange={(event) =>
                  setCode(
                    event.target.value
                      .replace(/\D/g, "")
                      .slice(0, 6),
                  )
                }
              />

              <p className="text-xs leading-5 text-muted">
                The code expires after 15 minutes.
                Check your inbox and Spam or Junk folder.
              </p>

            </>
          )}

          {/* Password Reset Token */}

          {mode === "reset" && (
            <Field
              label="Password reset token"
              name="resetToken"
              autoComplete="off"
              spellCheck={false}
              required
              maxLength={76}
              disabled={busy}
              value={resetToken}
              onChange={(event) =>
                setResetToken(event.target.value)
              }
            />
          )}

          {/* Password Field */}

          {needsPassword && (
            <div className="space-y-2">

              <Field
                label={
                  mode === "login"
                    ? "Password"
                    : "Choose password"
                }
                name="password"
                type={
                  showPassword
                    ? "text"
                    : "password"
                }
                autoComplete={
                  mode === "login"
                    ? "current-password"
                    : "new-password"
                }
                required
                minLength={
                  mode === "login"
                    ? 1
                    : AUTH_CONFIG.password.minimumLength
                }
                maxLength={
                  AUTH_CONFIG.password.maximumLength
                }
                disabled={busy}
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
              />

              <div className="flex items-center justify-between gap-2">

                <span className="text-xs text-muted">
                  {mode !== "login"
                    ? `Use at least ${AUTH_CONFIG.password.minimumLength} characters.`
                    : ""}
                </span>

                <button
                  type="button"
                  disabled={busy}
                  aria-pressed={showPassword}
                  onClick={() =>
                    setShowPassword(
                      (value) => !value,
                    )
                  }
                  className="inline-flex items-center gap-1 text-xs text-muted hover:text-primary"
                >
                  {showPassword
                    ? <EyeOff size={16} />
                    : <Eye size={16} />}

                  {showPassword
                    ? "Hide password"
                    : "Show password"}

                </button>

              </div>

            </div>
          )}

          {/* Confirm Password */}

          {needsConfirmation && (
            <Field
              label="Confirm password"
              name="confirmPassword"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              autoComplete="new-password"
              required
              maxLength={
                AUTH_CONFIG.password.maximumLength
              }
              disabled={busy}
              value={confirmPassword}
              onChange={(event) =>
                setConfirmPassword(event.target.value)
              }
            />
          )}

          {/* Remember Me */}

          {mode === "login" && (
            <div className="flex flex-wrap items-center justify-between gap-3">

              <label className="flex items-center gap-2 text-sm">

                <input
                  type="checkbox"
                  name="rememberMe"
                  checked={rememberMe}
                  disabled={busy}
                  onChange={(event) =>
                    setRememberMe(event.target.checked)
                  }
                  className="accent-primary"
                />

                Remember me

              </label>

              {AUTH_UI_CONFIG.recoveryEnabled && (
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              )}

            </div>
          )}

          {/* Terms Acceptance */}

          {mode === "register" && (
            <div className="flex items-start gap-2 text-xs leading-5">

              <input
                id={termsId}
                type="checkbox"
                checked={acceptTerms}
                required
                disabled={busy}
                onChange={(event) =>
                  setAcceptTerms(event.target.checked)
                }
                className="mt-1 accent-primary"
              />

              <div>

                <label htmlFor={termsId}>
                  I accept the{" "}
                </label>

                <a
                  href={AUTH_UI_CONFIG.termsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline"
                >
                  Terms &amp; Conditions
                </a>

              </div>

            </div>
          )}

          {/* Submit Button */}

          <Button
            type="submit"
            fullWidth
            loading={working}
            disabled={busy}
          >
            {config.button}
          </Button>

          {/* Resend Verification Button */}

          {mode === "verify" && (
            <Button
              type="button"
              variant="outline"
              fullWidth
              disabled={
                busy || resendAfter > 0
              }
              onClick={() =>
                void handleResend()
              }
            >
              {resendAfter > 0
                ? `Resend Code in ${resendAfter}s`
                : "Resend Verification Code"}
            </Button>
          )}

        </form>
      )}

      {/* Authentication Navigation */}

      <div className="space-y-3 border-t border-border pt-4 text-center text-sm">

        {mode === "login" &&
          AUTH_UI_CONFIG.registrationEnabled && (
            <p>

              New to TechBazar?{" "}

              <Link
                href="/register"
                className="font-semibold text-primary hover:underline"
              >
                Create an account
              </Link>

            </p>
          )}

        {mode === "login" &&
          AUTH_UI_CONFIG.verificationEnabled && (
            <Link
              href="/verify-email"
              className="block text-primary hover:underline"
            >
              Verify your email
            </Link>
          )}

        {mode === "register" &&
          completed && (
            <>

              <Link
                href="/verify-email"
                className="inline-flex w-full justify-center rounded-md bg-primary px-4 py-3 font-semibold text-primary-foreground"
              >
                Continue to Email Verification
              </Link>

              <Link
                href="/login"
                className="inline-flex w-full justify-center rounded-md border border-border px-4 py-3 font-semibold hover:text-primary"
              >
                Already Registered? Sign In
              </Link>

              {AUTH_UI_CONFIG.recoveryEnabled && (
                <Link
                  href="/forgot-password"
                  className="block font-medium text-primary hover:underline"
                >
                  Forgot Your Password?
                </Link>
              )}

            </>
          )}

        {mode === "forgot" && (
          <Link
            href="/reset-password"
            className="block font-semibold text-primary hover:underline"
          >
            Already have a reset token?
          </Link>
        )}

        {mode !== "login" &&
          !(mode === "register" && completed) && (
            <Link
              href="/login"
              className="block font-medium text-primary hover:underline"
            >
              {mode === "verify" && completed
                ? "Sign In to Your Account"
                : "Back to Sign In"}
            </Link>
          )}

      </div>

      {/* Security Information */}

      <p className="flex items-center justify-center gap-2 text-xs text-muted">

        <ShieldCheck
          size={16}
          aria-hidden="true"
        />

        Secure customer authentication

      </p>

    </div>
  );
}