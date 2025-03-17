//  Roles Data
export const Roles = [
  {
    id: 1,
    name: 'Content Creator',
    description: 'Can create and edit content'
  },
  {
    id: 2,
    name: 'Campaign Manager',
    description: 'Manages marketing campaigns'
  },
  {
    id: 3,
    name: 'Admin',
    description: 'Full system access'
  },
  {
    id: 4,
    name: 'Viewer',
    description: 'Read-only access'
  }
];

// Permissions Data
const Permissions = [
  {
    id: 1,
    name: 'create_content',
    description: 'Ability to create new content'
  },
  {
    id: 2,
    name: 'edit_content',
    description: 'Ability to edit existing content'
  },
  {
    id: 3,
    name: 'delete_content',
    description: 'Ability to delete content'
  },
  {
    id: 4,
    name: 'create_campaign',
    description: 'Ability to create new marketing campaigns'
  },
  {
    id: 5,
    name: 'manage_users',
    description: 'Ability to manage system users'
  }
];

// Mock Users Data
const Users = [
  {
    id: 1,
    name: 'John Doe',
    email: 'john.doe@example.com',
    is_active: true,
    roles: [Roles[0]],
    permissions: [
      Permissions[0], 
      Permissions[1]
    ]
  },
  {
    id: 2,
    name: 'Jane Smith',
    email: 'jane.smith@example.com',
    is_active: true,
    roles: [Roles[1]],
    permissions: [
      Permissions[3]
    ]
  },
  {
    id: 3,
    name: 'Mike Johnson',
    email: 'mike.johnson@example.com',
    is_active: false,
    roles: [Roles[2]],
    permissions: [
      Permissions[0],
      Permissions[1],
      Permissions[2],
      Permissions[3],
      Permissions[4]
    ]
  },
  {
    id: 4,
    name: 'Sarah Williams',
    email: 'sarah.williams@example.com',
    is_active: true,
    roles: [Roles[3]],
    permissions: []
  }
];

