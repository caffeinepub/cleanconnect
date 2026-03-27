import {
  Outlet,
  createRootRoute,
  createRoute,
  createRouter,
  useNavigate,
} from "@tanstack/react-router";
import { useEffect } from "react";
import Footer from "./components/Footer";
import NavBar from "./components/NavBar";
import { useAuth } from "./hooks/useAuth";
import AuthPage from "./pages/AuthPage";
import DashboardPage from "./pages/DashboardPage";
import MapPage from "./pages/MapPage";
import MyReportsPage from "./pages/MyReportsPage";
import ReportWastePage from "./pages/ReportWastePage";
import ReportsListPage from "./pages/ReportsListPage";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate({ to: "/auth" });
    }
  }, [user, isLoading, navigate]);

  if (isLoading || !user) return null;
  return <>{children}</>;
}

function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <NavBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

const rootRoute = createRootRoute({
  component: RootLayout,
});

const authRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/auth",
  component: AuthPage,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => (
    <ProtectedRoute>
      <DashboardPage />
    </ProtectedRoute>
  ),
});

const reportRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/report",
  component: () => (
    <ProtectedRoute>
      <ReportWastePage />
    </ProtectedRoute>
  ),
});

const reportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/reports",
  component: () => (
    <ProtectedRoute>
      <ReportsListPage />
    </ProtectedRoute>
  ),
});

const myReportsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/my-reports",
  component: () => (
    <ProtectedRoute>
      <MyReportsPage />
    </ProtectedRoute>
  ),
});

const mapRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/map",
  component: () => (
    <ProtectedRoute>
      <MapPage />
    </ProtectedRoute>
  ),
});

const catchAllRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: () => {
    const navigate = useNavigate();
    useEffect(() => {
      navigate({ to: "/" });
    }, [navigate]);
    return null;
  },
});

const routeTree = rootRoute.addChildren([
  authRoute,
  indexRoute,
  reportRoute,
  reportsRoute,
  myReportsRoute,
  mapRoute,
  catchAllRoute,
]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
