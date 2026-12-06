// Storage can throw on access (blocked site data, private mode, a full quota).
export const withLocalStorage = <T>(
  fallback: T,
  apply: (storage: Storage) => T,
): T => {
  try {
    return apply(window.localStorage);
  } catch {
    return fallback;
  }
};
