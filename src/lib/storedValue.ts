// Lógica pura del guardado local (sin AsyncStorage), para poder probarla sin el teléfono.

/** Resultado de leer el dispositivo: `ok: false` = no se pudo leer y NO hay que sobrescribir. */
export type StoredRead<T> = { ok: true; value: T } | { ok: false };

/** Lo leído de AsyncStorage: null (nunca se guardó) usa el valor inicial; texto dañado no es "vacío". */
export function parseStored<T>(raw: string | null, fallback: T): StoredRead<T> {
  if (raw === null) return { ok: true, value: fallback };
  try {
    return { ok: true, value: JSON.parse(raw) as T };
  } catch {
    return { ok: false };
  }
}

export type Update<T> = T | ((previous: T) => T);

/** Aplica, en orden, los cambios que llegaron mientras se leía el dispositivo. */
export function applyUpdates<T>(value: T, updates: readonly Update<T>[]): T {
  return updates.reduce<T>((acc, u) => (typeof u === "function" ? (u as (p: T) => T)(acc) : u), value);
}
