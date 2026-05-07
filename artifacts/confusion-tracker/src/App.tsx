import { Switch, Route, Router as WouterRouter, Redirect, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "sonner";
import { ClerkProvider, useAuth } from "@clerk/react";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Confusions from "@/pages/confusions";
import Analytics from "@/pages/analytics";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";
import AuthPage from "@/pages/auth";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
  },
});

// Stable named components — never define these inline inside render
function ProtectedRoute({ component: Component }: { component: React.ComponentType }) {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!isSignedIn) return <Redirect to="/auth" />;
  return <Component />;
}

function DashboardRoute() { return <ProtectedRoute component={Dashboard} />; }
function ConfusionsRoute() { return <ProtectedRoute component={Confusions} />; }
function AnalyticsRoute() { return <ProtectedRoute component={Analytics} />; }
function ProfileRoute() { return <ProtectedRoute component={Profile} />; }
function SettingsRoute() { return <ProtectedRoute component={Settings} />; }

function HomeRoute() {
  const { isSignedIn, isLoaded } = useAuth();
  if (!isLoaded) return null;
  return isSignedIn ? <Redirect to="/dashboard" /> : <Redirect to="/auth" />;
}

function Router() {
  return (
    <Switch>
      <Route path="/auth" component={AuthPage} />
      <Route path="/" component={HomeRoute} />
      <Route path="/dashboard" component={DashboardRoute} />
      <Route path="/confusions" component={ConfusionsRoute} />
      <Route path="/analytics" component={AnalyticsRoute} />
      <Route path="/profile" component={ProfileRoute} />
      <Route path="/settings" component={SettingsRoute} />
      <Route component={NotFound} />
    </Switch>
  );
}

function AppInner() {
  const [, setLocation] = useLocation();
  return (
    <ClerkProvider
      publishableKey={import.meta.env.VITE_CLERK_PUBLISHABLE_KEY}
      routerPush={(to: string) => setLocation(to)}
      routerReplace={(to: string) => setLocation(to)}
    >
      <Router />
    </ClerkProvider>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppInner />
          </WouterRouter>
          <Toaster richColors position="top-right" />
        </TooltipProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

export default App;
