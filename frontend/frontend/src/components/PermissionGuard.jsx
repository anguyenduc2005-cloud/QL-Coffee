import React from 'react';
import { getCurrentUser, hasPermission } from '../utils/permissions';

const PermissionGuard = ({ 
  children, 
  permission, 
  action = 'view',
  fallback = null 
}) => {
  const user = getCurrentUser();
  
  if (!user) {
    return fallback || null;
  }
  
  const canAccess = hasPermission(user.role, permission, action);
  
  if (!canAccess) {
    return fallback || null;
  }
  
  return children;
};

export default PermissionGuard;