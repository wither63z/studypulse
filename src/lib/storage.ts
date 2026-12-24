import AsyncStorage from "@react-native-async-storage/async-storage";
import { corruptBackupKey, parseStored, type Sanitize, type StoredRead } from "@/lib/storedValue";

/**
 * Lee un valor guardado.
 * - Dato dañado o con forma inesperada (algo que `sanitize` descarta): copia el texto original a
 *   `<clave>.dañado.<hora>` y, si la copia se guardó, sigue con lo que sí sirve.
 * - Fallo de lectura (o la copia no se pudo guardar): ok: false, para no sobrescribir nada; si algo
 *   se pudo recuperar, va en `value` para mostrarlo.
 */
export async function loadJSON<T>(key: string, fallback: T, sanitize?: Sanitize<T>): Promise<StoredRead<T>> {
  try {
    const raw = await AsyncStorage.getItem(key);
    const read = parseStored<unknown>(raw, fallback);
    if (!read.ok) {
      if (read.corrupt === undefined) return { ok: false };
      await AsyncStorage.setItem(corruptBackupKey(key), read.corrupt);
      return { ok: true, value: fallback };
    }
    if (!sanitize) return { ok: true, value: read.value as T };
    const clean = sanitize(read.value);
    if (!clean.lossy || raw === null) return { ok: true, value: clean.value };
    try {
      await AsyncStorage.setItem(corruptBackupKey(key), raw);
      return { ok: true, value: clean.value };
    } catch {
      return { ok: false, value: clean.value };
    }
  } catch {
    return { ok: false };
  }
}

export async function saveJSON<T>(key: string, value: T): Promise<void> {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Si falla el guardado, la app sigue funcionando en memoria.
  }
}
