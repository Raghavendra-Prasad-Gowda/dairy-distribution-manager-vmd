export function busyMessage({ savingBrand, editingBrand, togglingBrand, archivingBrand }) {
  if (savingBrand) return editingBrand ? 'Renaming brand…' : 'Adding brand…';
  if (togglingBrand) return 'Updating brand…';
  return archivingBrand ? 'Archiving brand…' : '';
}
