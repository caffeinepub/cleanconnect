import { Button } from "@/components/ui/button";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { LogOut, MapPin, Menu, User, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useUserProfile } from "../hooks/useQueries";

const NAV_LINKS = [
  { to: "/" as const, label: "Home" },
  { to: "/report" as const, label: "Report Waste" },
  { to: "/my-reports" as const, label: "My Reports" },
  { to: "/reports" as const, label: "All Reports" },
  { to: "/map" as const, label: "Map" },
];

export default function NavBar() {
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { data: profile } = useUserProfile();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname.startsWith(to);

  return (
    <header className="sticky top-0 z-50 bg-card border-b border-border shadow-xs">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <div className="flex items-center h-16 gap-4">
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0"
            data-ocid="nav.link"
          >
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <MapPin className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="font-bold text-lg text-foreground">
              CleanConnect
            </span>
          </Link>

          {user && (
            <nav className="hidden md:flex items-center gap-1 flex-1 ml-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  data-ocid="nav.link"
                  className={`relative px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive(link.to)
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted"
                  }`}
                >
                  {link.label}
                  {isActive(link.to) && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 bg-primary rounded-full" />
                  )}
                </Link>
              ))}
            </nav>
          )}

          <div className="flex items-center gap-2 ml-auto">
            {user ? (
              <>
                <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="w-4 h-4" />
                  <span>{profile?.name ?? "My Account"}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={logout}
                  data-ocid="nav.button"
                  className="hidden sm:flex border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  <LogOut className="w-4 h-4 mr-1" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => navigate({ to: "/auth" })}
                  data-ocid="nav.link"
                  className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                >
                  Login
                </Button>
                <Button
                  size="sm"
                  onClick={() => navigate({ to: "/auth" })}
                  data-ocid="nav.link"
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                >
                  Register
                </Button>
              </>
            )}

            {user && (
              <button
                type="button"
                className="md:hidden p-2 rounded-md text-muted-foreground hover:bg-muted"
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? (
                  <X className="w-5 h-5" />
                ) : (
                  <Menu className="w-5 h-5" />
                )}
              </button>
            )}
          </div>
        </div>

        {mobileOpen && user && (
          <div className="md:hidden border-t border-border py-3 space-y-1">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                data-ocid="nav.link"
                className={`block px-3 py-2 text-sm font-medium rounded-md ${
                  isActive(link.to)
                    ? "bg-secondary text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-border">
              <button
                type="button"
                onClick={() => {
                  logout();
                  setMobileOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm font-medium text-destructive hover:bg-muted rounded-md"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
