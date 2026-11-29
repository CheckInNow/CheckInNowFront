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

export default function LoginPage() {
  const [message, setMessage] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(
      "Your details are valid. Login and session handling will be connected in a later step.",
    );
  }

  return (
    <AuthLayout
      eyebrow="Welcome back"
      title="Sign in to CheckInNow"
      description="Enter your account details to continue to your conferences."
    >
      <Card className="border-border/80 border-t-2 border-t-accent shadow-sm">
        <CardHeader className="pb-2">
          <CardTitle className="text-lg">Account details</CardTitle>
          <CardDescription>
            Sign in with the email address associated with your account.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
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
                autoComplete="current-password"
                className="h-11 rounded-lg bg-background"
                required
              />
            </div>

            {message && (
              <p
                className="rounded-lg border border-accent/40 bg-accent/10 p-3 text-sm text-foreground"
                role="status"
              >
                {message}
              </p>
            )}

            <Button className="h-11 w-full rounded-lg" size="lg" type="submit">
              Sign in
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link
              className="font-medium text-foreground underline decoration-accent underline-offset-4 transition-colors hover:decoration-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              to="/register"
            >
              Create an account
            </Link>
          </p>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
