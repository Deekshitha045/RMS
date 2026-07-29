function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    const userRole = req.user.role || 'Admin';

    // Super Admin has full permission across all modules
    if (userRole === 'Super Admin') {
      return next();
    }

    if (allowedRoles.includes(userRole)) {
      return next();
    }

    return res.status(403).json({
      message: `Access Denied: Your role (${userRole}) is not permitted to perform this action.`
    });
  };
}

module.exports = { authorizeRoles };
