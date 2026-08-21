// multipart/form-data always sends nested objects (address, specifications, etc.)
// as plain strings — this safely parses them back into objects, returning
// undefined (so callers can skip the field) if parsing fails.
export const parseJSONField = (raw) => {
  if (raw === undefined || raw === null) return undefined;
  if (typeof raw === 'object') return raw; // already parsed (e.g. JSON request body)
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
};
