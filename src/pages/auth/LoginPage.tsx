import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { ApiError } from "@/lib/api";
import { loginUser } from "@/lib/auth";
import AuthLayout from "./AuthLayout";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldError, setFieldError] = useState<"email" | "password" | "">("");
  const [formError, setFormError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFieldError("");
    setFormError("");
    setStatusMessage("");

    const normalizedEmail = email.trim();

    if (!/\S+@\S+\.\S+/.test(normalizedEmail)) {
      setFieldError("email");
      return;
    }

    if (password.length < 6) {
      setFieldError("password");
      return;
    }

    setIsSubmitting(true);
    try {
      const tokens = await loginUser({
        email: normalizedEmail,
        password,
      });

      setStatusMessage(
        `Signed in successfully. Tokens saved locally (expires at ${tokens.expiresAt}).`,
      );
    } catch (error) {
      if (error instanceof ApiError) {
        setFormError(error.message);
      } else {
        setFormError("Unable to sign in right now. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthLayout activeTab="login">
      <div className="mb-4 text-center">
        <h1 className="text-[22px] leading-tight font-bold">Welcome back</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sign in to manage your tickets and conferences.
        </p>
      </div>

      <button
        type="button"
        disabled={isSubmitting}
        onClick={() => {
          setFieldError("");
          setFormError("");
          setStatusMessage(
            "Google sign-in will be connected in the Google OAuth step.",
          );
        }}
        className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-[1.5px] border-border bg-transparent px-4 py-2.5 text-sm font-semibold text-foreground transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-60"
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.13-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96Z"
          />
        </svg>
        Continue with Google
      </button>

      <div className="my-3.5 flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" />
        <span>or use email</span>
        <span className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label
            className={`flex flex-col gap-1 rounded-[10px] border-[1.5px] bg-card px-3 py-1.5 transition focus-within:border-primary focus-within:ring-3 focus-within:ring-secondary ${
              fieldError === "email" ? "border-destructive" : "border-border"
            }`}
          >
            <span className="text-[11px] font-semibold text-muted-foreground">
              Email
            </span>
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border-0 bg-transparent text-sm outline-none"
              disabled={isSubmitting}
              required
            />
          </label>
          {fieldError === "email" && (
            <div className="mt-1 text-xs font-semibold text-destructive">
              Enter a valid email address.
            </div>
          )}
        </div>

        <div>
          <label
            className={`flex flex-col gap-1 rounded-[10px] border-[1.5px] bg-card px-3 py-1.5 transition focus-within:border-primary focus-within:ring-3 focus-within:ring-secondary ${
              fieldError === "password" ? "border-destructive" : "border-border"
            }`}
          >
            <span className="text-[11px] font-semibold text-muted-foreground">
              Password
            </span>
            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              className="w-full border-0 bg-transparent text-sm outline-none"
              disabled={isSubmitting}
              required
            />
          </label>
          {fieldError === "password" && (
            <div className="mt-1 text-xs font-semibold text-destructive">
              Password must be at least 6 characters.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-0.5 text-xs">
          <Link
            to="/confirm-email"
            className="font-semibold text-muted-foreground hover:text-primary"
          >
            Need email verification?
          </Link>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setFormError("");
              setStatusMessage(
                "Password recovery flow will be added in a later step.",
              );
            }}
            className="cursor-pointer font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-60"
          >
            Forgot password?
          </button>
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
          className="mt-1 inline-flex w-full cursor-pointer items-center justify-center rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground transition hover:bg-[#5E3FC9] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </AuthLayout>
  );
}