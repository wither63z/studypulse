// Lógica pura del guardado local (sin AsyncStorage), para poder probarla sin el teléfono.

/**
 * Resultado de leer el dispositivo:
 * - ok: true → valor listo para usar y se puede guardar encima.
 * - ok: false con `corrupt` → el texto guardado está dañado; hay que respaldarlo antes de sobrescribir.
 * - ok: false sin `corrupt` → no se pudo leer o respaldar; NO hay que sobrescribir. Si trae `value`,
 *   es lo que sí se pudo recuperar, para mostrarlo sin guardarlo.
 */
export type StoredRead<T> = { ok: true; value: T } | { ok: false; corrupt?: string; value?: T };

/** Lo leído de AsyncStorage: null (nunca se guardó) usa el valor inicial; texto dañado no es "vacío". */
export function parseStored<T>(raw: string | null, fallback: T): StoredRead<T> {
  if (raw === null) return { ok: true, value: fallback };
  try {
    return { ok: true, value: JSON.parse(raw) as T };
  } catch {
    return { ok: false, corrupt: raw };
  }
}

export type Update<T> = T | ((previous: T) => T);

/** Aplica, en orden, los cambios que llegaron mientras se leía el dispositivo. */
export function applyUpdates<T>(value: T, updates: readonly Update<T>[]): T {
  return updates.reduce<T>((acc, u) => (typeof u === "function" ? (u as (p: T) => T)(acc) : u), value);
}

/** Limpia lo leído: devuelve el valor usable y si se descartó algo (lossy). */
export type Sanitize<T> = (raw: unknown) => { value: T; lossy: boolean };

/** Lista: conserva solo los elementos válidos y avisa si descartó alguno o si no era una lista. */
export function sanitizeList<T>(check: (x: unknown) => x is T): Sanitize<T[]> {
  return (raw) => {
    if (!Array.isArray(raw)) return { value: [], lossy: raw !== null && raw !== undefined };
    const value = raw.filter(check);
    return { value, lossy: value.length !== raw.length };
  };
}

/**
 * Clave donde se guarda una copia del texto dañado antes de volver a escribir. Lleva la hora
 * para que un segundo problema no pise la copia anterior: «studypulse:tasks.dañado.1766620000000».
 */
export const corruptBackupKey = (key: string, now: number = Date.now()) => `${key}.dañado.${now}`;
