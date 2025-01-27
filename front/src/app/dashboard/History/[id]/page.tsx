"use client";
import { getActivityLog } from "@/services/api/activity-logs";
import { ActivityLog } from "@/types/activityLogs";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function HistoryLog() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [activityLog, setActivityLog] = useState<ActivityLog | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchActivityLog = async () => {
      try {
        const response = await getActivityLog(Number(id));
        setActivityLog(response);
      } catch (error: any) {
        setError(error.message || "Something went wrong. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchActivityLog();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  if (!activityLog) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-yellow-100 border border-yellow-400 text-yellow-700 px-4 py-3 rounded">
          Activity log not found.
        </div>
      </div>
    );
  }

  // Helper function to format values
  const formatValue = (value: any) => {
    if (value === null || value === undefined) return "N/A";
    if (typeof value === "object") return JSON.stringify(value);
    return String(value);
  };

  // Render changes in a table format
  const renderChangesTable = (log: ActivityLog) => {
    const { old: oldData, new: newData } = log.changes;

    // Handle cases where old or new data is null
    if (!oldData && !newData) {
      return (
        <span className="text-gray-600">
          {log.action} {log.entity} by {log.user_email}
        </span>
      );
    }

    // Handle creation (no old data)
    if (!oldData) {
      return (
        <div className="text-gray-600 space-y-2">
          <p className="text-sm font-medium">
            <strong>{log.user_email}</strong> has{" "}
            <span className="text-green-500">created</span> the {log.entity}.
         
          </p>
        </div>
      );
    }

    // Handle deletion (no new data)
    if (!newData) {
      return (
        <div className="text-gray-600 space-y-2">
          <p className="text-sm font-medium">
            <strong>{log.user_email}</strong> has{" "}
            <span className="text-red-500">deleted</span> the {log.entity}.
          </p>
        </div>
      );
    }

    // Compare old and new data, highlighting changes
    const changedFields = Object.keys(newData).filter((key) => {
      // Exclude timestamp fields
      const excludedFields = ["updated_at", "created_at"];
      if (excludedFields.includes(key)) return false;

      // Compare values
      const oldValue = oldData[key as keyof typeof oldData];
      const newValue = newData[key as keyof typeof newData];
      return JSON.stringify(oldValue) !== JSON.stringify(newValue);
    });

    // If no significant changes found
    if (changedFields.length === 0) {
      return (
        <span className="text-gray-600">
          No significant changes in {log.entity}.
        </span>
      );
    }

    // Render the changes in a table
    return (
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Field
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Old Value
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              New Value
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {changedFields.map((field) => {
            const oldValue = oldData[field as keyof typeof oldData];
            const newValue = newData[field as keyof typeof newData];

            return (
              <tr key={field}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {field}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {field === "password" ? "Password changed" : formatValue(oldValue)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                  {field === "password" ? "Password changed" : formatValue(newValue)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    );
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <button
              onClick={() => router.back()}
              className="text-blue-500 hover:text-blue-700 flex items-center"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 mr-2"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fillRule="evenodd"
                  d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z"
                  clipRule="evenodd"
                />
              </svg>
              Back
            </button>
          </div>
          <div className="p-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-6">Activity Log Details</h1>
            <div className="space-y-6">
              <div>
                <label className="text-sm font-medium text-gray-500">User Name</label>
                <p className="mt-1 text-lg text-gray-900">{activityLog.user_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">User Email</label>
                <p className="mt-1 text-lg text-gray-900">{activityLog.user_email}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Role</label>
                <p className="mt-1 text-lg text-gray-900">{activityLog.role_name}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Action</label>
                <p className="mt-1 text-lg text-gray-900">{activityLog.action}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Entity</label>
                <p className="mt-1 text-lg text-gray-900">{activityLog.entity}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Performed At</label>
                <p className="mt-1 text-lg text-gray-900">{activityLog.performed_at}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-500">Changes</label>
                <div className="mt-2 overflow-x-auto">
                  {renderChangesTable(activityLog)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}