import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ApiError } from "@/lib/api";
import { confirmEmailAddress, resendVerificationEmail } from "@/lib/auth";
import AuthLayout from "./AuthLayout";

export default function ConfirmEmailPage() {
  const [searchParams] = useSearchParams();
  const userId = searchParams.get("userId")?.trim() ?? "";
  const token = searchParams.get("token")?.trim() ?? "";
  const hasConfirmationData = Boolean(userId && token);

  const [resendEmail, setResendEmail] = useState("");
  const [resendError, setResendError] = useState("");
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleConfirmClick() {
    if (!hasConfirmationData) {
      return;
    }

    setFormError("");
    setStatusMessage("");
    setIsSubmitting(true);

    try {
      await confirmEmailAddress({ userId, token });
      setIsConfirmed(true);
      setStatusMessage("Your email address has been confirmed. You can now sign in.");
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to confirm email right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleResendSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setResendError("");
    setFormError("");
    setStatusMessage("");

    const normalizedEmail = resendEmail.trim();

    if (!/\S+@\S+\.\S+/.test(normalizedEmail)) {
      setResendError("Enter the email address used during registration.");
      return;
    }

    setIsSubmitting(true);
    try {
      await resendVerificationEmail({ email: normalizedEmail });
      setStatusMessage(
        `If ${normalizedEmail} is registered and awaiting verification, a new confirmation email has been sent.`,
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError(
          "Unable to resend verification email right now. Please try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout maxWidthClass="max-w-[480px]">
      {hasConfirmationData ? (
        <div className="text-center">
          <div className="mx-auto mb-3.5 flex h-16 w-16 items-center justify-center rounded-full bg-[#DFF5EC] text-3xl font-bold text-[#1F9D6B] dark:bg-[#143A2D]">
            ✓
          </div>

          <span className="inline-block rounded-full bg-[#DFF5EC] px-3 py-0.5 text-[11px] font-semibold text-[#1F9D6B] dark:bg-[#143A2D]">
            {isEmailConfirmedLabel(isConfirmed)}
          </span>

          <h1 className="mt-2.5 text-[22px] leading-tight font-bold">
            Confirm your email
          </h1>
          <p className="mt-1.5 text-xs text-muted-foreground">
            Your verification link contains the required credentials to activate
            your Check In Now account.
          </p>

          <div className="mt-5 rounded-[14px] bg-secondary p-4 text-left">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">Account ID</span>
              <b className="truncate font-semibold text-primary">{userId}</b>
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-xs">
              <span className="text-muted-foreground">Verification token</span>
              <span className="rounded-full bg-card px-2.5 py-0.5 text-[11px] font-semibold text-foreground">
                Present
              </span>
            </div>
          </div>

          {formError && (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-left text-xs font-semibold text-destructive"
            >
              {formError}
            </div>
          )}

          {statusMessage && (
            <div
              role="status"
              className="mt-4 rounded-xl bg-secondary px-3.5 py-2.5 text-left text-xs font-semibold text-primary"
            >
              {statusMessage}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
            <Link
              to="/login"
              className="inline-flex flex-1 items-center justify-center rounded-xl bg-secondary px-4 py-2.5 text-sm font-semibold text-primary transition hover:opacity-90"
            >
              Go to sign in
            </Link>
            <button
              type="button"
              disabled={isSubmitting || isConfirmed}
              onClick={handleConfirmClick}
              className="inline-flex flex-1 cursor-pointer items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isConfirmed
                ? "Email confirmed"
                : isSubmitting
                  ? "Confirming..."
                  : "Confirm email"}
            </button>
          </div>
        </div>
      ) : (
        <div>
          <div className="text-center">
            <span className="inline-block rounded-full bg-[#FDF0DA] px-3 py-0.5 text-[11px] font-semibold text-[#C77A0A] dark:bg-[#40300F]">
              Missing verification link
            </span>

            <h1 className="mt-2.5 text-[22px] leading-tight font-bold">
              Check your inbox
            </h1>
            <p className="mt-1.5 text-xs text-muted-foreground">
              Open the verification link sent to your email address, or request
              a new confirmation message below.
            </p>
          </div>

          <form
            onSubmit={handleResendSubmit}
            noValidate
            className="mt-5 space-y-3"
          >
            <div>
              <label
                className={`flex flex-col gap-1 rounded-[10px] border-[1.5px] bg-card px-3 py-1.5 transition focus-within:border-primary focus-within:ring-3 focus-within:ring-secondary ${
                  resendError ? "border-destructive" : "border-border"
                }`}
              >
                <span className="text-[11px] font-semibold text-muted-foreground">
                  Registered email
                </span>
                <input
                  type="email"
                  autoComplete="email"
                  value={resendEmail}
                  onChange={(e) => setResendEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full border-0 bg-transparent text-sm outline-none"
                  disabled={isSubmitting}
                  required
                />
              </label>
              {resendError && (
                <div className="mt-1 text-xs font-semibold text-destructive">
                  {resendError}
                </div>
              )}
            </div>

            {formError && (
              <div
                role="alert"
                className="rounded-xl border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs font-semibold text-destructive"
              >
                {formError}
              </div>
            )}

            {statusMessage && (
              <div
                role="status"
                className="rounded-xl bg-secondary px-3.5 py-2.5 text-xs font-semibold text-primary"
              >
                {statusMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Sending..." : "Resend verification email"}
            </button>
          </form>

          <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs font-semibold">
            <Link to="/login" className="text-primary hover:underline">
              ← Go to sign in
            </Link>
            <Link
              to="/register"
              className="text-muted-foreground hover:text-primary"
            >
              Create an account
            </Link>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}

function isEmailConfirmedLabel(isConfirmed: boolean) {
  return isConfirmed ? "Email verified" : "Verification link detected";
}