export const ROLE_LABEL = { admin: 'Admin', superadmin: 'Super Admin', accountant: 'Accountant', dispatcher: 'Dispatcher' };

export const ROLE_BADGE = {
  admin:      'bg-slate-100 text-slate-700',
  superadmin: 'bg-amber-100 text-amber-700',
  accountant: 'bg-emerald-100 text-emerald-700',
  dispatcher: 'bg-blue-100 text-blue-700',
};

export const TABS = [
  { id: 'users', label: 'Admin Users' },
  { id: 'pin',   label: 'Edit PIN'    },
  { id: 'mfa',   label: 'MFA'         },
];

export const PIN_LENGTH = 6;
export const emptyPin = () => Array(PIN_LENGTH).fill('');
