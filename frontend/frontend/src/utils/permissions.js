// Định nghĩa các vai trò
export const ROLES = {
  ADMIN: 'admin',
  MANAGER: 'manager',
  STAFF: 'staff'
};

// Phân quyền chi tiết
export const PERMISSIONS = {
  [ROLES.ADMIN]: {
    dashboard: { view: true, edit: true },
    tables: { view: true, create: true, edit: true, delete: true },
    menu: { view: true, create: true, edit: true, delete: true },
    orders: { view: true, create: true, edit: true, delete: true },
    bills: { view: true, create: true, edit: true, delete: true, export: true },
    inventory: { view: true, create: true, edit: true, delete: true },
    promotions: { view: true, create: true, edit: true, delete: true },
    customers: { view: true, create: true, edit: true, delete: true },
    reports: { view: true, export: true },
    settings: { view: true, edit: true },
    users: { view: true, create: true, edit: true, delete: true },
    'change-password': { view: true }
  },
  [ROLES.MANAGER]: {
    // ❌ MANAGER KHÔNG XEM ĐƯỢC
    dashboard: { view: false, edit: false },
    reports: { view: false, export: false },
    'change-password': { view: false },
    
    // ✅ MANAGER XEM ĐƯỢC
    tables: { view: true, create: true, edit: true, delete: false },
    menu: { view: true, create: false, edit: true, delete: false },
    orders: { view: true, create: true, edit: true, delete: false },
    bills: { view: true, create: true, edit: false, delete: false, export: false },
    inventory: { view: true, create: true, edit: true, delete: false },
    promotions: { view: true, create: false, edit: false, delete: false },
    customers: { view: true, create: true, edit: true, delete: false },
    settings: { view: false, edit: false },
    users: { view: false, create: false, edit: false, delete: false }
  },
  [ROLES.STAFF]: {
    dashboard: { view: false, edit: false },
    tables: { view: true, create: false, edit: false, delete: false },
    menu: { view: true, create: false, edit: false, delete: false },
    orders: { view: true, create: true, edit: false, delete: false },
    bills: { view: true, create: true, edit: false, delete: false, export: false },
    inventory: { view: false, create: false, edit: false, delete: false },
    promotions: { view: false, create: false, edit: false, delete: false },
    customers: { view: true, create: false, edit: false, delete: false },
    reports: { view: false, export: false },
    settings: { view: false, edit: false },
    users: { view: false, create: false, edit: false, delete: false },
    'change-password': { view: false }
  }
};

// Kiểm tra quyền
export const hasPermission = (role, feature, action) => {
  const userPermissions = PERMISSIONS[role];
  if (!userPermissions) return false;
  
  const featurePermissions = userPermissions[feature];
  if (!featurePermissions) return false;
  
  return featurePermissions[action] === true;
};

// Kiểm tra có thể xem menu không
export const canViewMenu = (role, menuId) => {
  const menuPermissions = {
    'dashboard': hasPermission(role, 'dashboard', 'view'),
    'tables': hasPermission(role, 'tables', 'view'),
    'menu': hasPermission(role, 'menu', 'view'),
    'orders': hasPermission(role, 'orders', 'view'),
    'bills': hasPermission(role, 'bills', 'view'),
    'inventory': hasPermission(role, 'inventory', 'view'),
    'promotions': hasPermission(role, 'promotions', 'view'),
    'customers': hasPermission(role, 'customers', 'view'),
    'reports': hasPermission(role, 'reports', 'view'),
    'settings': hasPermission(role, 'settings', 'view'),
    'users': hasPermission(role, 'users', 'view'),
    'change-password': hasPermission(role, 'change-password', 'view')
  };
  
  return menuPermissions[menuId] === true;
};

// Lấy user hiện tại
export const getCurrentUser = () => {
  const user = localStorage.getItem('user');
  if (!user) return null;
  return JSON.parse(user);
};

// Kiểm tra role
export const isRole = (role) => {
  const user = getCurrentUser();
  return user?.role === role;
};

export const isAdmin = () => isRole(ROLES.ADMIN);
export const isManager = () => isRole(ROLES.MANAGER);
export const isStaff = () => isRole(ROLES.STAFF);