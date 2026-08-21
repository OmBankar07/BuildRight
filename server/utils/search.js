export const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const buildSearchFilter = (q) => {
  const safe = escapeRegex(q.trim());
  const re = new RegExp(safe, 'i');
  return { $or: [{ name: re }, { description: re }, { brand: re }] };
};