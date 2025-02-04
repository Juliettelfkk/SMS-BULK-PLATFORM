
interface Changes {
  old: {
    [key: string]: string | number;
  };
  new: {
    [key: string]: string | number;
  };
  modified_fields: string[];

}

export interface ActivityLog {
  id: number;
  user_name: string;
  user_email: string;
  role_name: string;
  action: string;
  entity_type: string;
  changes: Changes ;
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