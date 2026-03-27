import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Status } from "../backend";
import ReportCard from "../components/ReportCard";
import StatusBadge from "../components/StatusBadge";
import {
  useAllReports,
  useIsAdmin,
  useUpdateReportStatus,
} from "../hooks/useQueries";

const STATUS_OPTIONS = [
  { value: "all", label: "All Reports" },
  { value: Status.pending, label: "Pending" },
  { value: Status.inReview, label: "In Review" },
  { value: Status.completed, label: "Completed" },
];

export default function ReportsListPage() {
  const [filter, setFilter] = useState<string>("all");
  const { data: reports, isLoading } = useAllReports();
  const { data: isAdmin } = useIsAdmin();
  const updateStatus = useUpdateReportStatus();

  const filtered =
    reports?.filter((r) => filter === "all" || r.status === filter) ?? [];

  async function handleStatusChange(id: bigint, status: Status) {
    try {
      await updateStatus.mutateAsync({ id, status });
      toast.success("Status updated");
    } catch {
      toast.error("Failed to update status");
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <motion.div
        className="flex items-center justify-between mb-6"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground">All Reports</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {reports
              ? `${filtered.length} report${filtered.length !== 1 ? "s" : ""}`
              : "Loading..."}
          </p>
        </div>
        <Select value={filter} onValueChange={setFilter}>
          <SelectTrigger className="w-40" data-ocid="reports.select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="reports.loading_state"
        >
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i}>
              <Skeleton className="aspect-video" />
              <CardContent className="p-4 space-y-2">
                <Skeleton className="h-4" />
                <Skeleton className="h-3 w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <Card data-ocid="reports.empty_state">
          <CardContent className="py-16 text-center">
            <AlertTriangle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">
              No reports found for this filter.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((report, idx) => (
            <motion.div
              key={report.id.toString()}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.03 }}
            >
              <ReportCard
                report={report}
                index={idx + 1}
                actions={
                  isAdmin ? (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs text-muted-foreground">
                        Update status:
                      </span>
                      <Select
                        value={report.status}
                        onValueChange={(v) =>
                          handleStatusChange(report.id, v as Status)
                        }
                      >
                        <SelectTrigger
                          className="h-8 text-xs w-36"
                          data-ocid="reports.select"
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={Status.pending}>
                            <StatusBadge status={Status.pending} />
                          </SelectItem>
                          <SelectItem value={Status.inReview}>
                            <StatusBadge status={Status.inReview} />
                          </SelectItem>
                          <SelectItem value={Status.completed}>
                            <StatusBadge status={Status.completed} />
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  ) : null
                }
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
