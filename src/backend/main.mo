import Map "mo:core/Map";
import Time "mo:core/Time";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Option "mo:core/Option";
import Iter "mo:core/Iter";
import Runtime "mo:core/Runtime";
import Principal "mo:core/Principal";
import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";

actor {
  // External state
  let storage = Map.empty<Text, Storage.ExternalBlob>();
  include MixinStorage();

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Internal state
  var nextReportId = 0;
  let reports = Map.empty<Nat, Report>();

  // User profiles
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  // Data Structures
  type ReportId = Nat;
  type Report = {
    id : Nat;
    image : Storage.ExternalBlob;
    latitude : Float;
    longitude : Float;
    timestamp : Int;
    status : Status;
    userId : Principal;
    description : Text;
    address : ?Text;
  };

  public type ReportInput = {
    image : Storage.ExternalBlob;
    latitude : Float;
    longitude : Float;
    description : Text;
    address : ?Text;
  };

  public type Status = {
    #pending;
    #inReview;
    #completed;
  };

  public type ReportStats = {
    total : Nat;
    pending : Nat;
    inReview : Nat;
    completed : Nat;
  };

  // Helper functions
  func requireReport(reportId : ReportId) : Report {
    switch (reports.get(reportId)) {
      case (null) { Runtime.trap("Report does not exist") };
      case (?report) { report };
    };
  };

  // User Profile Functions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Claim admin: the first authenticated user to call this becomes admin.
  // Returns true if admin was successfully claimed, false if already assigned.
  public shared ({ caller }) func claimFirstAdmin() : async Bool {
    if (caller.isAnonymous()) { return false };
    if (accessControlState.adminAssigned) { return false };
    accessControlState.userRoles.add(caller, #admin);
    accessControlState.adminAssigned := true;
    true;
  };

  // 1. Submit a garbage report (authenticated users only)
  public shared ({ caller }) func submitReport(input : ReportInput) : async ReportId {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can submit reports");
    };

    let reportId = nextReportId;
    nextReportId += 1;

    let report : Report = {
      id = reportId;
      image = input.image;
      latitude = input.latitude;
      longitude = input.longitude;
      timestamp = Time.now();
      status = #pending;
      userId = caller;
      description = input.description;
      address = input.address;
    };
    reports.add(reportId, report);
    reportId;
  };

  // 2. Get all reports (public)
  public query ({ caller }) func getAllReports() : async [Report] {
    reports.values().toArray();
  };

  // 3. Get reports by current user
  public query ({ caller }) func getMyReports() : async [Report] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can view their reports");
    };
    reports.values().toArray().filter(func(report : Report) : Bool { report.userId == caller });
  };

  // 4. Update report (admin only)
  public shared ({ caller }) func updateReport(reportId : ReportId, input : ReportInput) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    let existing = requireReport(reportId);
    let updated : Report = {
      existing with
      image = input.image;
      latitude = input.latitude;
      longitude = input.longitude;
      description = input.description;
      address = input.address;
    };
    reports.add(reportId, updated);
  };

  // 5. Update report status (admin only)
  public shared ({ caller }) func updateReportStatus(reportId : ReportId, status : Status) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    let existing = requireReport(reportId);
    let updated : Report = { existing with status };
    reports.add(reportId, updated);
  };

  // 6. Delete report (admin or owner)
  public shared ({ caller }) func deleteReport(reportId : ReportId) : async () {
    let report = requireReport(reportId);
    if (caller != report.userId and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only delete your own report");
    };
    reports.remove(reportId);
  };

  // 7. Get stats (public)
  public query ({ caller }) func getStats() : async ReportStats {
    var pending = 0;
    var inReview = 0;
    var completed = 0;

    for (report in reports.values()) {
      switch (report.status) {
        case (#pending) { pending += 1 };
        case (#inReview) { inReview += 1 };
        case (#completed) { completed += 1 };
      };
    };

    {
      total = reports.size();
      pending;
      inReview;
      completed;
    };
  };

  // 8. Get reports by status filter (public)
  public query ({ caller }) func getReportsByStatus(status : ?Status) : async [Report] {
    switch (status) {
      case (null) { reports.values().toArray() };
      case (?st) {
        reports.values().toArray().filter(func(report : Report) : Bool { report.status == st });
      };
    };
  };

  // 9. Get report by ID (public)
  public query ({ caller }) func getReport(id : ReportId) : async Report {
    requireReport(id);
  };
};
