export function readMigratedStorage(key: string, previousKeys: readonly string[] = []): string | null {
  try {
    const current = localStorage.getItem(key);
    if (current !== null) return current;

    for (const previousKey of previousKeys) {
      const previous = localStorage.getItem(previousKey);
      if (previous === null) continue;

      try {
        localStorage.setItem(key, previous);
      } catch {
        // The legacy value is still usable for this visit if copying is unavailable.
      }
      return previous;
    }
  } catch {
    // Storage may be disabled by the browser or unavailable during server rendering.
  }
  return null;
}
