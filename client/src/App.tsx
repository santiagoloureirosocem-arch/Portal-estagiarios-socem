import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { useAuth } from "@/_core/hooks/useAuth";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";
import Plans from "./pages/Plans";
import PlanDetail from "./pages/PlanDetail";
import AssignPlan from "./pages/AssignPlan";
import Profile from "./pages/Profile";
import Help from "./pages/Help";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";

function ProtectedRoute({ component: Component, adminOnly = false }: { component: any; adminOnly?: boolean }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-border border-t-primary rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <NotFound />;
  }

  if (adminOnly && user.role !== 'admin') {
    return <NotFound />;
  }

  return <Component />;
}

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/dashboard"} component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path={"/users"} component={() => <ProtectedRoute component={Users} adminOnly />} />
      <Route path={"/plans"} component={() => <ProtectedRoute component={Plans} />} />
      <Route path={"/plans/:id"} component={() => <ProtectedRoute component={PlanDetail} />} />
      <Route path={"/assign-plan"} component={() => <ProtectedRoute component={AssignPlan} adminOnly />} />
      <Route path={"/profile"} component={() => <ProtectedRoute component={Profile} />} />
      <Route path={"/help"} component={() => <ProtectedRoute component={Help} />} />
      <Route path={"/reports"} component={() => <ProtectedRoute component={Reports} adminOnly />} />
      <Route path={"/settings"} component={() => <ProtectedRoute component={Settings} />} />
      <Route path={"/calendar"} component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path={"/tasks"} component={() => <ProtectedRoute component={Dashboard} />} />
      <Route path={"/404"} component={NotFound} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider
        defaultTheme="light"
        switchable
      >
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
