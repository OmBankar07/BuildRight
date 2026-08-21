// Simple slug generator — lowercases, strips non-alphanumerics, adds a short
// random suffix so slugs stay unique even for duplicate names.
export const slugify = (text = '') =>
  text
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const uniqueSlug = (text) => `${slugify(text)}-${Math.random().toString(36).slice(2, 7)}`;
