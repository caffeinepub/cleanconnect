import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { motion } from "motion/react";
import { useEffect, useRef } from "react";
import { type Report, Status } from "../backend";
import { useAllReports } from "../hooks/useQueries";

// Leaflet types (loaded from CDN)
declare global {
  interface Window {
    L: any;
  }
}

function getMarkerColor(status: Status): string {
  switch (status) {
    case Status.pending:
      return "#F59E0B";
    case Status.inReview:
      return "#3B82F6";
    case Status.completed:
      return "#22C55E";
    default:
      return "#6B7280";
  }
}

function formatTs(ts: bigint) {
  return new Date(Number(ts / 1_000_000n)).toLocaleString();
}

function statusLabel(s: Status) {
  return s === Status.pending
    ? "Pending"
    : s === Status.inReview
      ? "In Review"
      : "Completed";
}

async function loadLeaflet(): Promise<any> {
  if (window.L) return window.L;

  // Load CSS
  if (!document.querySelector("link[data-leaflet-css]")) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    link.setAttribute("data-leaflet-css", "true");
    document.head.appendChild(link);
  }

  // Load JS
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.onload = () => resolve(window.L);
    script.onerror = reject;
    document.head.appendChild(script);
  });
}

export default function MapPage() {
  const mapRef = useRef<any>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const { data: reports, isLoading } = useAllReports();

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    let cancelled = false;

    loadLeaflet().then((L) => {
      if (cancelled || !containerRef.current || mapRef.current) return;

      // Fix default icon
      (L.Icon.Default.prototype as any)._getIconUrl = undefined;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
        iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
        shadowUrl:
          "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
      });

      const map = L.map(containerRef.current, { center: [20, 0], zoom: 2 });
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      mapRef.current = map;
    });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const L = window.L;
    if (!map || !L || !reports) return;

    map.eachLayer((layer: any) => {
      if (layer instanceof L.Marker) map.removeLayer(layer);
    });

    if (reports.length === 0) return;

    const bounds: [number, number][] = [];

    for (const report of reports as Report[]) {
      const color = getMarkerColor(report.status);
      const icon = L.divIcon({
        className: "",
        html: `<div style="width:24px;height:24px;border-radius:50% 50% 50% 0;background:${color};border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.4);transform:rotate(-45deg);"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 24],
        popupAnchor: [0, -24],
      });

      const marker = L.marker([report.latitude, report.longitude], { icon });
      const imageUrl = report.image.getDirectURL();
      marker.bindPopup(`
        <div style="width:200px;font-family:sans-serif">
          <img src="${imageUrl}" style="width:100%;height:100px;object-fit:cover;border-radius:6px;margin-bottom:8px" />
          <p style="font-size:12px;color:#374151;margin:4px 0">${report.description}</p>
          ${report.address ? `<p style="font-size:11px;color:#6B7280;margin:2px 0">&#128205; ${report.address}</p>` : ""}
          <span style="display:inline-block;padding:2px 8px;border-radius:999px;font-size:11px;font-weight:600;background:${color}20;color:${color};margin-top:4px">${statusLabel(report.status)}</span>
          <p style="font-size:10px;color:#9CA3AF;margin:4px 0 0">${formatTs(report.timestamp)}</p>
        </div>
      `);
      marker.addTo(map);
      bounds.push([report.latitude, report.longitude]);
    }

    if (bounds.length > 0) {
      try {
        map.fitBounds(bounds, { padding: [40, 40], maxZoom: 14 });
      } catch {
        // ignore fitBounds errors
      }
    }
  }, [reports]);

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl font-bold text-foreground">Map View</h1>
        <p className="text-muted-foreground text-sm mt-1">
          See all reported waste locations on the map.
        </p>
      </motion.div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mb-4">
        {[
          { label: "Pending", color: "#F59E0B" },
          { label: "In Review", color: "#3B82F6" },
          { label: "Completed", color: "#22C55E" },
        ].map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-sm">
            <div
              className="w-3 h-3 rounded-full"
              style={{ background: item.color }}
            />
            <span className="text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>

      <Card className="shadow-card overflow-hidden">
        {isLoading ? (
          <Skeleton
            className="h-[500px] w-full"
            data-ocid="map.loading_state"
          />
        ) : (
          <div
            ref={containerRef}
            className="h-[500px] w-full"
            data-ocid="map.canvas_target"
          />
        )}
      </Card>

      {reports && (
        <p className="text-sm text-muted-foreground mt-3">
          Showing {reports.length} report{reports.length !== 1 ? "s" : ""} on
          the map.
        </p>
      )}
    </div>
  );
}
