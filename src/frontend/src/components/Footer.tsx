import { Link } from "@tanstack/react-router";
import { MapPin } from "lucide-react";

export default function Footer() {
  const year = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="bg-[oklch(0.25_0.08_142)] text-[oklch(0.9_0.02_142)] mt-auto">
      <div className="max-w-[1200px] mx-auto px-6 py-10">
        <div className="flex flex-col md:flex-row gap-8 justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
                <MapPin className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-lg text-white">CleanConnect</span>
            </div>
            <p className="text-sm opacity-70 max-w-xs">
              Community-driven waste reporting for cleaner neighborhoods.
            </p>
          </div>
          <div className="flex gap-12">
            <div>
              <p className="font-semibold text-white mb-3 text-sm">
                Quick Links
              </p>
              <div className="space-y-2">
                {[
                  { to: "/" as const, label: "Dashboard" },
                  { to: "/report" as const, label: "Report Waste" },
                  { to: "/reports" as const, label: "All Reports" },
                  { to: "/map" as const, label: "Map View" },
                ].map((l) => (
                  <Link
                    key={l.to}
                    to={l.to}
                    className="block text-sm opacity-70 hover:opacity-100 transition-opacity"
                  >
                    {l.label}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10 mt-8 pt-6 text-center text-sm opacity-60">
          © {year}. Built with ❤️ using{" "}
          <a
            href={utmLink}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:opacity-100"
          >
            caffeine.ai
          </a>
        </div>
      </div>
    </footer>
  );
}
