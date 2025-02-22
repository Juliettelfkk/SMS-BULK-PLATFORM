interface BaseChanges {
  ip_address?: string;
  user_agent?: string;
  reason?: string | null;
  old?: Record<string, any>;
  new?: Record<string, any> | null;
  modified_fields?: string[];
}
export interface ModifiedEntity {
  id ?: number;
  name ?: string;
  email ?: string;
  role_name ?: string;
}

export interface ActivityLog {
  id: number;
  user_name: string;
  user_email: string;
  role_name: string;
  action: string;
  entity_type: string;
  entity ?: ModifiedEntity;
  changes: BaseChanges;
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
export const getActivityMessage = (log: ActivityLog): string => {
  const entityName = log.entity_type.split('\\').pop(); // Extract the entity name (e.g., "Post")
  const userName = log.user_name;
  const userEmail = log.user_email;
  switch(log.action) {
    case 'created': 
      return `${userName} with email ${userEmail} created ${entityName}  `;
    case 'deleted': 
      return `${userName} with email ${userEmail} deleted ${entityName}  `;
    case 'updated': 
      return `${userName} with email ${userEmail} updated ${entityName}  `;
    default: 
    return `${userName} performed an action on the ${entityName} .`;
  }
} ;