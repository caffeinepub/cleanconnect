import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  PlusCircle,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import StatusBadge from "../components/StatusBadge";
import {
  useAllReports,
  useClaimFirstAdmin,
  useIsAdmin,
  useMyReports,
  useStats,
  useUserProfile,
} from "../hooks/useQueries";

function formatTs(ts: bigint) {
  return new Date(Number(ts / 1_000_000n)).toLocaleDateString();
}

export default function DashboardPage() {
  const { data: profile } = useUserProfile();
  const { data: stats, isLoading: statsLoading } = useStats();
  const { data: myReports, isLoading: myLoading } = useMyReports();
  const { data: allReports, isLoading: allLoading } = useAllReports();
  const { data: isAdmin } = useIsAdmin();
  const claimAdmin = useClaimFirstAdmin();

  const userName = profile?.name ?? "there";

  const kpiCards = [
    {
      label: "Total Reports",
      value: stats?.total ?? 0n,
      icon: TrendingUp,
      color: "text-primary",
      bg: "bg-green-50",
    },
    {
      label: "Pending",
      value: stats?.pending ?? 0n,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
    {
      label: "Completed",
      value: stats?.completed ?? 0n,
      icon: CheckCircle2,
      color: "text-primary",
      bg: "bg-green-50",
    },
    {
      label: "My Reports",
      value: BigInt(myReports?.length ?? 0),
      icon: AlertTriangle,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
  ];

  async function handleClaimAdmin() {
    try {
      const result = await claimAdmin.mutateAsync();
      if (result) {
        toast.success("You are now an admin!");
      } else {
        toast.error("Admin role is already taken.");
      }
    } catch {
      toast.error("Failed to claim admin role.");
    }
  }

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8">
      <motion.h1
        className="text-3xl font-bold text-foreground mb-6"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        Dashboard
      </motion.h1>

      <motion.div
        className="rounded-xl bg-secondary p-6 mb-8 flex items-center justify-between"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
      >
        <div>
          <h2 className="text-xl font-bold text-secondary-foreground">
            Welcome back, {userName}! 👋
          </h2>
          <p className="text-sm text-secondary-foreground/70 mt-1">
            Help keep your community clean by reporting garbage issues.
          </p>
        </div>
        <Link to="/report">
          <Button
            className="bg-primary text-primary-foreground hover:bg-primary/90 hidden sm:flex"
            data-ocid="dashboard.primary_button"
          >
            <PlusCircle className="w-4 h-4 mr-2" />
            Submit Report
          </Button>
        </Link>
      </motion.div>

      {isAdmin === false && (
        <motion.div
          className="rounded-xl border border-amber-200 bg-amber-50 p-5 mb-8 flex items-center justify-between gap-4"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.07 }}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-800">
                Claim Admin Access
              </p>
              <p className="text-xs text-amber-700 mt-0.5">
                Be the first to claim admin access and manage report statuses.
              </p>
            </div>
          </div>
          <Button
            onClick={handleClaimAdmin}
            disabled={claimAdmin.isPending}
            className="bg-amber-600 hover:bg-amber-700 text-white shrink-0"
            data-ocid="dashboard.primary_button"
          >
            {claimAdmin.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Claiming...
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4 mr-2" />
                Claim Admin
              </>
            )}
          </Button>
        </motion.div>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {kpiCards.map((kpi, i) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.04 }}
          >
            <Card className="shadow-card">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium text-muted-foreground">
                    {kpi.label}
                  </span>
                  <div
                    className={`w-9 h-9 rounded-lg ${kpi.bg} flex items-center justify-center`}
                  >
                    <kpi.icon className={`w-5 h-5 ${kpi.color}`} />
                  </div>
                </div>
                {statsLoading || myLoading ? (
                  <Skeleton className="h-9 w-16" />
                ) : (
                  <p className={`text-3xl font-bold ${kpi.color}`}>
                    {kpi.value.toString()}
                  </p>
                )}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="mb-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-foreground">Recent Reports</h2>
          <Link
            to="/reports"
            className="text-sm text-primary hover:underline"
            data-ocid="dashboard.link"
          >
            View all →
          </Link>
        </div>

        {allLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <Card
                key={i}
                className="shadow-card"
                data-ocid="dashboard.loading_state"
              >
                <Skeleton className="aspect-video w-full" />
                <CardContent className="p-4 space-y-2">
                  <Skeleton className="h-4 w-full" />
                  <Skeleton className="h-3 w-2/3" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : allReports && allReports.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {allReports.slice(0, 6).map((report, idx) => (
              <motion.div
                key={report.id.toString()}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + idx * 0.04 }}
              >
                <Card
                  className="shadow-card hover:shadow-card-hover transition-shadow overflow-hidden"
                  data-ocid={`dashboard.item.${idx + 1}`}
                >
                  <div className="aspect-video bg-muted relative overflow-hidden">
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
                    <p className="text-sm font-medium line-clamp-2 mb-2">
                      {report.description}
                    </p>
                    {report.address && (
                      <p className="text-xs text-muted-foreground truncate">
                        {report.address}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      {formatTs(report.timestamp)}
                    </p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        ) : (
          <Card className="shadow-card" data-ocid="dashboard.empty_state">
            <CardContent className="py-12 text-center">
              <AlertTriangle className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">
                No reports yet. Be the first to report an issue!
              </p>
              <Link to="/report">
                <Button
                  className="mt-4 bg-primary text-primary-foreground"
                  data-ocid="dashboard.primary_button"
                >
                  Submit Report
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
