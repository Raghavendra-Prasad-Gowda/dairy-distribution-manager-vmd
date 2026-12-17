'use strict';

const LABELS = {
  superadmin: 'Super Admin',
  admin: 'Admin',
  accountant: 'Accountant',
  dispatcher: 'Dispatcher',
};

/** Human label for an AdminUser role, used in Slack cards. Unknown roles read as 'Admin'. */
function labelForRole(role) {
  return LABELS[role] ?? 'Admin';
}

module.exports = { labelForRole };
