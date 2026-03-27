import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Report, ReportStats, Status } from "../backend";
import { useActor } from "./useActor";

export function useStats() {
  const { actor, isFetching } = useActor();
  return useQuery<ReportStats>({
    queryKey: ["stats"],
    queryFn: async () => {
      if (!actor)
        return { total: 0n, pending: 0n, completed: 0n, inReview: 0n };
      return actor.getStats();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useAllReports() {
  const { actor, isFetching } = useActor();
  return useQuery<Report[]>({
    queryKey: ["allReports"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllReports();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useMyReports() {
  const { actor, isFetching } = useActor();
  return useQuery<Report[]>({
    queryKey: ["myReports"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getMyReports();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useIsAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useClaimFirstAdmin() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      if (!actor) throw new Error("Not connected");
      return actor.claimFirstAdmin();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["isAdmin"] });
    },
  });
}

export function useUserProfile() {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["userProfile"],
    queryFn: async () => {
      if (!actor) return null;
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useUpdateReportStatus() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, status }: { id: bigint; status: Status }) => {
      if (!actor) throw new Error("Not connected");
      await actor.updateReportStatus(id, status);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["allReports"] });
      qc.invalidateQueries({ queryKey: ["myReports"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}

export function useDeleteReport() {
  const { actor } = useActor();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: bigint) => {
      if (!actor) throw new Error("Not connected");
      await actor.deleteReport(id);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["myReports"] });
      qc.invalidateQueries({ queryKey: ["stats"] });
    },
  });
}
