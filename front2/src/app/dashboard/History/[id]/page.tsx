"use client";
import { ActivityLog } from "@/types/activityLogs";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { format, parseISO } from "date-fns";
import {
  CopyIcon,
  ArrowLeftIcon,
  ShieldAlertIcon,
  UserIcon,
  KeyIcon,
  PencilIcon,
  TrashIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { getActivityLog } from "@/services/api/activity-logs";
import { LockClosedIcon } from "@heroicons/react/24/outline";

export default function HistoryLog() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [activityLog, setActivityLog] = useState<ActivityLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showRawData, setShowRawData] = useState(false);

  useEffect(() => {
    const fetchActivityLog = async () => {
      try {
        const response = await getActivityLog(Number(id));
        setActivityLog(response);
      } catch (error: any) {
        setError(error.message || "Failed to load activity log");
      } finally {
        setLoading(false);
      }
    };

    fetchActivityLog();
  }, [id]);

  const formatDateTime = (dateString: string) => {
    try {
      return format(parseISO(dateString), "PPpp");
    } catch {
      return dateString;
    }
  };
  const formatFieldValue = (field: string, value: any, data?: any) => {
    if (field === "password") return "••••••••";
    if (value === null || value === undefined) return "N/A";

    // Special handling for role_id - display role_name instead
    if (field === "role_id") {
      return data?.role_name || "N/A";
    }

    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const renderActionIcon = () => {
    switch (activityLog?.action) {
      case "Deleted":
        return <TrashIcon className="w-6 h-6 text-red-600" />;
      case "Updated":
        return <PencilIcon className="w-6 h-6 text-yellow-600" />;
      case "Created":
        return <UserIcon className="w-6 h-6 text-green-600" />;
      case "Login_successful":
      case "login_successful":
      case "Logout":
      case "logout":
        return <LockClosedIcon className="w-6 h-6 text-blue-600" />;
      case "Password_reset_requested":
      case "password_reset_requested":
      case "Password_reset_attempted":
      case "password_reset_attempted":
      case "Password_reset_successful":
      case "password_reset_successful":
      case "Login_failed":
      case "login_failed":
        return <KeyIcon className="w-6 h-6 text-red-600" />;
      case "Password_reset_completed":
      case "password_reset_completed":
        return <KeyIcon className="w-6 h-6 text-purple-600" />;
      case "Password_reset_completed":
      case "password_reset_completed":
        return <KeyIcon className="w-6 h-6 text-purple-600" />;
      case "2FA_enabled":
      case "2fa_enabled":
        return <LockClosedIcon className="w-6 h-6 text-indigo-600" />;

      // New user registration
      case "Registered":
      case "registered":
        return <UserIcon className="w-6 h-6 text-green-600" />;

      // Account verification event
      case "Account_verified":
      default:
        return <ShieldAlertIcon className="w-6 h-6 text-gray-600" />;
    }
  };

  const renderActionDetails = () => {
    if (!activityLog) return null;

    switch (activityLog.action) {
      case "Login_successful":
      case "Logout":
      case "login_successful":
      case "logout":
        return renderLoginLogoutDetails();
      case "Password_reset_requested":
      case "password_reset_requested":
      case "Password_reset_attempted":
      case "password_reset_attempted":
      case "Password_reset_successful":
      case "password_reset_successful":
      case "Login_failed":
      case "login_failed":
      case "Password_reset_completed":
      case "password_reset_completed":
        return renderPasswordResetDetails();
      case "Updated":
        return renderUpdateDetails();
      case "Created":
        return renderCreationDetails();
      case "Deleted":
        return renderDeletionDetails();
      default:
        return renderGenericDetails();
    }
  };

  const renderLoginLogoutDetails = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="font-medium">IP Address:</span>
        <span className="font-mono">{activityLog?.changes.ip_address}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => copyToClipboard(activityLog?.changes.ip_address || "")}
        >
          <CopyIcon className="w-4 h-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-medium">User Agent:</span>
        <span className="text-gray-600">{activityLog?.changes.user_agent}</span>
      </div>
      {activityLog?.changes.reason && (
        <div className="p-3 bg-orange-50 rounded-lg">
          <span className="font-medium">Security Note:</span>
          <span className="ml-2 text-orange-700">
            {activityLog.changes.reason}
          </span>
        </div>
      )}
    </div>
  );

  const renderPasswordResetDetails = () => (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <span className="font-medium">Target Email:</span>
        <span className="text-gray-600">{activityLog?.user_email}</span>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-medium">IP Address:</span>
        <span className="font-mono">{activityLog?.changes.ip_address}</span>
      </div>
      <div className="p-3 bg-blue-50 rounded-lg">
        <span className="font-medium">Security Event:</span>
        <span className="ml-2 text-blue-700">
          Password reset initiated via email
        </span>
      </div>
    </div>
  );

  const renderUpdateDetails = () => {
    if (!activityLog) return null;
    const { changes } = activityLog;
    const modifiedFields = changes?.modified_fields || [];
    const oldData = changes?.old || {};
    const newData = changes?.new || {};

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 bg-red-50 rounded-lg">
            <h3 className="font-medium text-red-700 mb-2">Previous Values</h3>
            {modifiedFields.map((field) => (
              <div key={`old-${field}`} className="text-sm">
                <span className="font-medium">
                  {field === "role_id" ? "role" : field}:
                </span>{" "}
                <span className="text-red-600">
                  {formatFieldValue(field, oldData[field], oldData)}
                </span>
              </div>
            ))}
          </div>
          <div className="p-4 bg-green-50 rounded-lg">
            <h3 className="font-medium text-green-700 mb-2">New Values</h3>
            {modifiedFields.map((field) => (
              <div key={`new-${field}`} className="text-sm">
                <span className="font-medium">
                  {field === "role_id" ? "role" : field}:
                </span>{" "}
                <span className="text-green-600">
                  {formatFieldValue(field, newData[field], newData)}
                </span>
              </div>
            ))}
          </div>
        </div>
        {activityLog.changes.ip_address && (
          <div className="mt-4 text-sm text-gray-500">
            <span className="font-medium">Changed from:</span>{" "}
            {activityLog.changes.ip_address} ({activityLog.changes.user_agent})
          </div>
        )}
      </div>
    );
  };

  const renderCreationDetails = () => {
    if (!activityLog) return null;

    return (
      <div className="p-4 bg-green-50 rounded-lg">
        <h3 className="font-medium text-green-700 mb-2">New Entry Created</h3>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(activityLog.changes.new || {}).map(([key, value]) => (
            <div key={key} className="text-sm">
              <span className="font-medium">
                {key === "role_id" ? "role" : key}:
              </span>{" "}
              <span className="text-green-600">
                {formatFieldValue(key, value, activityLog.changes.new)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };
  const renderDeletionDetails = () => {
    if (!activityLog) return null;

    return (
      <div className="p-4 bg-red-50 rounded-lg">
        <h3 className="font-medium text-red-700 mb-2">Deleted Entry Details</h3>
        <div className="grid grid-cols-2 gap-4">
          {Object.entries(activityLog.changes.old || {}).map(([key, value]) => (
            <div key={key} className="text-sm">
              <span className="font-medium">
                {key === "role_id" ? "role" : key}:
              </span>{" "}
              <span className="text-red-600">
                {formatFieldValue(key, value, activityLog.changes.old)}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <Skeleton className="h-8 w-1/3 mb-6" />
        <div className="space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-1/4" />
              <Skeleton className="h-6 w-full" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="p-4 bg-red-50 rounded-lg text-red-700">
          <div className="flex items-center gap-2">
            <ShieldAlertIcon className="w-5 h-5" />
            <span className="font-medium">{error}</span>
          </div>
        </div>
      </div>
    );
  }

  if (!activityLog) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="p-4 bg-yellow-50 rounded-lg text-yellow-700">
          <div className="flex items-center gap-2">
            <ShieldAlertIcon className="w-5 h-5" />
            <span className="font-medium">Activity log not found</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="">
      <Button
        variant="ghost"
        onClick={() => router.back()}
        className="text-blue-500 font-bold hover:text-blue-700 flex items-center"
      >
        <ArrowLeftIcon className="w-5 h-5 mr-2" />
        Back to History
      </Button>

      <div className="bg-white rounded-xl border border-stroke shadow-sm p-4 sm:p-6 dark:border-strokedark dark:bg-boxdark">
        <div className="flex items-center gap-4 mb-6">
          {renderActionIcon()}
          <h1 className="text-2xl font-bold">{activityLog.action}</h1>
          <span className="text-sm text-gray-500 ml-auto">
            {formatDateTime(activityLog.performed_at)}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500">Performed By:</h3>
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="font-medium">Name : {activityLog.user_name}</p>
              <p className="text-gray-600">
                User's Email : {activityLog.user_email}
              </p>
              <p className=" text-gray-600">Role : {activityLog.role_name}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500">
              Performed On :
              <span className="text-gray-600"> {activityLog.entity_type}</span>
            </h3>
            <div className="p-4 bg-gray-50 rounded-lg space-y-1">
              {activityLog.entity_type === "User" && (
                <div>
                  <p className="font-medium">
                    Name :{" "}
                    {activityLog.entity?.name || activityLog.changes.old?.name}
                  </p>
                  <p className="text-gray-600">
                    User's Email :{" "}
                    {activityLog.entity?.email ||
                      activityLog.changes.old?.email}
                  </p>
                  <p className="text-gray-600">
                    Role :{" "}
                    {activityLog.entity?.role_name ||
                      activityLog.changes.old?.role_name}
                  </p>
                </div>
              )}

              <p className="text-gray-600">
                Entity : {activityLog.entity_type}
              </p>

              <div className="flex items-center gap-2">
                <span className="font-medium">IP Address:</span>
                <span className="font-mono text-gray-600">
                  {activityLog.changes.ip_address}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    copyToClipboard(activityLog.changes.ip_address || "")
                  }
                >
                  <CopyIcon className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Action Details</h2>

          {renderActionDetails() ?? <div>No action details available</div>}
        </div>

        <div className="mt-6 border-t pt-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowRawData(!showRawData)}
          >
            {showRawData ? "Hide Raw Data" : "Show Raw Data"}
          </Button>
          {showRawData && (
            <pre className="mt-4 p-4 bg-gray-50 rounded-lg overflow-x-auto text-sm">
              {JSON.stringify(activityLog, null, 2)}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
}

const renderGenericDetails = () => {
  return (
    <div className="p-4 bg-gray-50 rounded-lg">
      <h3 className="font-medium text-gray-700 mb-2">Event Details</h3>
      <div className="text-sm text-gray-600">
        No specific details available for this action type.
      </div>
    </div>
  );
};
