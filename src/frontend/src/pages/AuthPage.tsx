import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useNavigate } from "@tanstack/react-router";
import { Loader2, MapPin, ShieldCheck } from "lucide-react";
import { useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, isLoading } = useAuth();
  const { login, isLoggingIn } = useInternetIdentity();

  // Redirect once authenticated
  useEffect(() => {
    if (user) navigate({ to: "/" });
  }, [user, navigate]);

  if (isLoading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        {/* Logo / branding */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mb-3 shadow-card">
            <MapPin className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">CleanConnect</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Community Waste Reporting
          </p>
        </div>

        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-xl">Welcome</CardTitle>
            <CardDescription>
              Sign in securely using Internet Identity
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-4 pb-6 space-y-4">
            <p className="text-sm text-muted-foreground">
              CleanConnect uses{" "}
              <span className="font-medium text-foreground">
                Internet Identity
              </span>{" "}
              — a privacy-preserving, password-free login. No email or password
              needed.
            </p>

            <Button
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="auth.submit_button"
            >
              {isLoggingIn ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4 mr-2" />
              )}
              {isLoggingIn
                ? "Opening Internet Identity..."
                : "Sign in with Internet Identity"}
            </Button>

            <p className="text-xs text-center text-muted-foreground">
              First time? Internet Identity will create a new account for you
              automatically.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
