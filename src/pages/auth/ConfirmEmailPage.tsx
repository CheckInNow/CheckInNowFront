import { Link, useSearchParams } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import AuthLayout from "./AuthLayout";

export default function ConfirmEmailPage() {
  const [searchParams] = useSearchParams();
  const hasConfirmationData = Boolean(
    searchParams.get("userId") && searchParams.get("token"),
  );

  return (
    <AuthLayout
      eyebrow="Email verification"
      title={hasConfirmationData ? "Your link is ready" : "Check your email link"}
      description={
        hasConfirmationData
          ? "We received the information needed to confirm your email."
          : "Open the confirmation link from the email sent to your address."
      }
    >
      <Card className="border-border/80 border-t-2 border-t-accent shadow-sm">
        <CardHeader>
          <CardTitle>
            {hasConfirmationData
              ? "Confirmation link received"
              : "Confirmation details missing"}
          </CardTitle>
          <CardDescription>
            {hasConfirmationData
              ? "The link contains the required confirmation details."
              : "This page needs a valid confirmation link to continue."}
          </CardDescription>
        </CardHeader>

        <CardContent>
          {hasConfirmationData ? (
            <p className="rounded-lg border border-accent/40 bg-accent/10 p-4 text-sm leading-6 text-foreground">
              Component to be made.
            </p>
          ) : (
            <p
              className="rounded-lg border border-accent/50 bg-accent/10 p-4 text-sm leading-6 text-foreground"
              role="alert"
            >
              Component to be made.
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-4 text-sm">
            <Link
              className="font-medium text-foreground underline decoration-accent underline-offset-4 transition-colors hover:decoration-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              to="/login"
            >
              Go to sign in
            </Link>
            <Link
              className="font-medium text-foreground underline decoration-accent underline-offset-4 transition-colors hover:decoration-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              to="/register"
            >
              Create an account
            </Link>
          </div>
        </CardContent>
      </Card>
    </AuthLayout>
  );
}
