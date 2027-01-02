export function busyMessage({ savingRoute, editingRoute, deletingRoute }) {
  if (savingRoute) return editingRoute ? 'Updating route…' : 'Adding route…';
  return deletingRoute ? 'Deleting route…' : '';
}
