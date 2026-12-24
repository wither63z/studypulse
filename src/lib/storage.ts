import AsyncStorage from "@react-native-async-storage/async-storage";
import { corruptBackupKey, parseStored, type StoredRead } from "@/lib/storedValue";

/**
 * Lee un valor guardado.
 * - Dato dañado: copia el texto a `<clave>.dañado` y, si la copia se guardó, sigue con el valor inicial.
 * - Fallo de lectura (o la copia no se pudo guardar): ok: false, para no sobrescribir nada.
 */
export async function loadJSON<T>(key: string, fallback: T): Promise<StoredRead<T>> {
  try {
    const read = parseStored(await AsyncStorage.getItem(key), fallback);
    if (read.ok || read.corrupt === undefined) return read;
    await AsyncStorage.setItem(corruptBackupKey(key), read.corrupt);
    return { ok: true, value: fallback };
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
