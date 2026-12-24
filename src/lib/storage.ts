import AsyncStorage from "@react-native-async-storage/async-storage";
import { parseStored, type StoredRead } from "@/lib/storedValue";

/** Lee un valor guardado. Si el dispositivo falla o el dato está dañado, devuelve ok: false. */
export async function loadJSON<T>(key: string, fallback: T): Promise<StoredRead<T>> {
  try {
    return parseStored(await AsyncStorage.getItem(key), fallback);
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
