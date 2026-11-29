import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import AuthLayout from "./AuthLayout";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");

    const formData = new FormData(event.currentTarget);
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setMessage(
      "Your details are valid. Account creation will be connected in a later step.",
    );
  }

  return (
    <AuthLayout
      eyebrow="Create your account"
      title="Join CheckInNow"
      description="Create an account to discover conferences and manage your event experience."
    >
      <Card className="border-border/80 border-t-2 border-t-accent shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Your details</CardTitle>
          <CardDescription>
            Fields marked as required must be completed.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="firstName">First name</Label>
                <Input
                  id="firstName"
                  name="firstName"
                  autoComplete="given-name"
                  placeholder="Alex"
                  className="h-11 rounded-lg bg-background"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="lastName">Last name</Label>
                <Input
                  id="lastName"
                  name="lastName"
                  autoComplete="family-name"
                  placeholder="Morgan"
                  className="h-11 rounded-lg bg-background"
                  required
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                className="h-11 rounded-lg bg-background"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete="new-password"
                minLength={6}
                className="h-11 rounded-lg bg-background"
                required
              />
              <p className="text-xs text-muted-foreground">
                Use at least 6 characters.
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirm password</Label>
              <Input
                id="confirmPassword"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                minLength={6}
                className="h-11 rounded-lg bg-background"
                required
              />
            </div>

            {error && (
              <p
                className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive"
                role="alert"
              >
                {error}
              </p>
            )}

            {message && (
              <p
                className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm text-foreground"
                role="status"
              >
                {message}
              </p>
            )}

            <Button className="h-11 w-full rounded-lg" size="lg" type="submit">
              Create account
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link
              className="font-medium text-foreground underline decoration-accent underline-offset-4 transition-colors hover:decoration-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              to="/login"
            >
              Log in
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
