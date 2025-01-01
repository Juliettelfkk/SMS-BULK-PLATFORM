// src/types/activityLogs.ts

export interface Changes {
  old: {
    name: string;
    email: string;
    // Add other fields you want to display
  } | null;
  new: {
    name: string;
    email: string;
    // Add other fields you want to display
  } | null;
}

export interface ActivityLog {
  id: number;
  user_name: string;
  role_name: string;
  action: string;
  entity: string;
  changes: Changes;
  performed_at: string;
  
}
export interface ActivityLogResponse {
  data: ActivityLog[]; // Array of activity logs
  pagination: {
    total: number;
    per_page: number;
    current_page: number;
    last_page: number;
  };
}