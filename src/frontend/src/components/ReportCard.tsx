import { Card, CardContent } from "@/components/ui/card";
import { Clock, MapPin } from "lucide-react";
import { type Report, Status } from "../backend";
import StatusBadge from "./StatusBadge";

interface Props {
  report: Report;
  index: number;
  actions?: React.ReactNode;
}

function formatTs(ts: bigint) {
  const ms = Number(ts / 1_000_000n);
  return new Date(ms).toLocaleString();
}

export default function ReportCard({ report, index, actions }: Props) {
  return (
    <Card
      data-ocid={`reports.item.${index}`}
      className="shadow-card hover:shadow-card-hover transition-shadow overflow-hidden"
    >
      <div className="aspect-video relative bg-muted overflow-hidden">
        <img
          src={report.image.getDirectURL()}
          alt="Report"
          className="w-full h-full object-cover"
          loading="lazy"
        />
        <div className="absolute top-2 right-2">
          <StatusBadge status={report.status} />
        </div>
      </div>
      <CardContent className="p-4">
        <p className="text-sm text-foreground font-medium line-clamp-2 mb-3">
          {report.description}
        </p>
        <div className="space-y-1.5">
          {report.address && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <MapPin className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{report.address}</span>
            </div>
          )}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>
              {report.latitude.toFixed(4)}, {report.longitude.toFixed(4)}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{formatTs(report.timestamp)}</span>
          </div>
        </div>
        {actions && (
          <div className="mt-3 pt-3 border-t border-border">{actions}</div>
        )}
      </CardContent>
    </Card>
  );
}
