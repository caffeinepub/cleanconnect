import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import { AlertTriangle, PlusCircle, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { Status } from "../backend";
import ReportCard from "../components/ReportCard";
import { useDeleteReport, useMyReports } from "../hooks/useQueries";

const STATUS_OPTIONS = [
  { value: "all", label: "All" },
  { value: Status.pending, label: "Pending" },
  { value: Status.inReview, label: "In Review" },
  { value: Status.completed, label: "Completed" },
];

export default function MyReportsPage() {
  const [filter, setFilter] = useState<string>("all");
  const { data: reports, isLoading } = useMyReports();
  const deleteReport = useDeleteReport();

  const filtered =
    reports?.filter((r) => filter === "all" || r.status === filter) ?? [];

  async function handleDelete(id: bigint) {
    try {
      await deleteReport.mutateAsync(id);
      toast.success("Report deleted");
    } catch {
      toast.error("Failed to delete");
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
          <h1 className="text-2xl font-bold text-foreground">My Reports</h1>
          <p className="text-muted-foreground text-sm mt-1">
            {reports
              ? `${filtered.length} report${filtered.length !== 1 ? "s" : ""}`
              : "Loading..."}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-36" data-ocid="myreports.select">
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
          <Link to="/report">
            <Button
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-ocid="myreports.primary_button"
            >
              <PlusCircle className="w-4 h-4 mr-2" />
              New Report
            </Button>
          </Link>
        </div>
      </motion.div>

      {isLoading ? (
        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
          data-ocid="myreports.loading_state"
        >
          {[1, 2, 3].map((i) => (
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
        <Card data-ocid="myreports.empty_state">
          <CardContent className="py-16 text-center">
            <AlertTriangle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground mb-4">
              You haven't submitted any reports yet.
            </p>
            <Link to="/report">
              <Button
                className="bg-primary text-primary-foreground"
                data-ocid="myreports.primary_button"
              >
                Submit Your First Report
              </Button>
            </Link>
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
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-destructive border-destructive hover:bg-destructive hover:text-destructive-foreground w-full"
                        data-ocid={`myreports.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent data-ocid="myreports.dialog">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Report?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel data-ocid="myreports.cancel_button">
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(report.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                          data-ocid="myreports.confirm_button"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                }
              />
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
