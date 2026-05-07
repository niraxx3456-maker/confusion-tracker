import { SignIn, SignUp, useAuth } from "@clerk/react";
import { useState } from "react";
import { Redirect } from "wouter";
import { Brain } from "lucide-react";

export default function AuthPage() {
  const { isSignedIn } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  if (isSignedIn) return <Redirect to="/dashboard" />;

  return (
    <div className="min-h-screen bg-background flex">
      {/* Left — branding */}
      <div className="hidden lg:flex w-1/2 flex-col justify-between p-12 relative overflow-hidden bg-gradient-to-br from-background via-background to-primary/5">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent pointer-events-none" />
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center ring-1 ring-primary/30">
            <Brain className="w-6 h-6 text-primary" />
          </div>
          <span className="text-xl font-bold text-foreground">
            Confusion<span className="text-primary">Tracker</span>
          </span>
        </div>
        <div className="relative z-10">
          <h2 className="text-4xl font-bold text-foreground leading-tight mb-4">
            Turn confusion into<br />
            <span className="text-primary">clarity.</span>
          </h2>
          <p className="text-muted-foreground text-lg leading-relaxed mb-8">
            Track every doubt, resolve every confusion, and build unstoppable learning momentum.
          </p>
          <div className="space-y-4">
            {[
              { text: "Visual analytics to spot your weak areas" },
              { text: "Track and resolve confusions systematically" },
              { text: "Build daily study streaks and habits" },
            ].map(({ text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-muted-foreground">
                <div className="w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative z-10">
          <p className="text-xs text-muted-foreground">
            Trusted by students who take learning seriously.
          </p>
        </div>
      </div>

      {/* Right — auth form */}
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <div className="lg:hidden flex items-center gap-2 mb-8">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
            <Brain className="w-4 h-4 text-primary" />
          </div>
          <span className="font-bold text-foreground">
            Confusion<span className="text-primary">Tracker</span>
          </span>
        </div>

        <div className="w-full max-w-sm">
          <div className="flex rounded-lg border border-border p-1 mb-6 bg-muted/30">
            <button
              onClick={() => setMode("signin")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                mode === "signin"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setMode("signup")}
              className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${
                mode === "signup"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              Sign Up
            </button>
          </div>

          {mode === "signin" ? (
            <SignIn
              routing="hash"
              forceRedirectUrl="/dashboard"
              appearance={{
                elements: {
                  rootBox: "w-full",
                  card: "bg-card border border-border shadow-none rounded-xl p-0",
                  headerTitle: "text-foreground font-bold",
                  headerSubtitle: "text-muted-foreground",
                  socialButtonsBlockButton: "border-border bg-muted/30 text-foreground hover:bg-muted",
                  formFieldInput: "bg-input border-border text-foreground",
                  formFieldLabel: "text-foreground",
                  footerActionLink: "text-primary",
                  formButtonPrimary: "bg-primary hover:bg-primary/90 text-primary-foreground",
                },
              }}
            />
          ) : (
            <SignUp
              routing="hash"
              forceRedirectUrl="/dashboard"
              appearance={{
                elements: {
                  rootBox: "w-full",
                  card: "bg-card border border-border shadow-none rounded-xl p-0",
                  headerTitle: "text-foreground font-bold",
                  headerSubtitle: "text-muted-foreground",
                  socialButtonsBlockButton: "border-border bg-muted/30 text-foreground hover:bg-muted",
                  formFieldInput: "bg-input border-border text-foreground",
                  formFieldLabel: "text-foreground",
                  footerActionLink: "text-primary",
                  formButtonPrimary: "bg-primary hover:bg-primary/90 text-primary-foreground",
                },
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
