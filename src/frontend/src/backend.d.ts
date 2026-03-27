import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type ReportId = bigint;
export interface ReportInput {
    latitude: number;
    description: string;
    longitude: number;
    address?: string;
    image: ExternalBlob;
}
export interface ReportStats {
    total: bigint;
    pending: bigint;
    completed: bigint;
    inReview: bigint;
}
export interface Report {
    id: bigint;
    status: Status;
    latitude: number;
    userId: Principal;
    description: string;
    longitude: number;
    address?: string;
    timestamp: bigint;
    image: ExternalBlob;
}
export interface UserProfile {
    name: string;
}
export enum Status {
    pending = "pending",
    completed = "completed",
    inReview = "inReview"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    claimFirstAdmin(): Promise<boolean>;
    deleteReport(reportId: ReportId): Promise<void>;
    getAllReports(): Promise<Array<Report>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getMyReports(): Promise<Array<Report>>;
    getReport(id: ReportId): Promise<Report>;
    getReportsByStatus(status: Status | null): Promise<Array<Report>>;
    getStats(): Promise<ReportStats>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    submitReport(input: ReportInput): Promise<ReportId>;
    updateReport(reportId: ReportId, input: ReportInput): Promise<void>;
    updateReportStatus(reportId: ReportId, status: Status): Promise<void>;
}
