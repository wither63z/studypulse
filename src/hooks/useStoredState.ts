import { useCallback, useEffect, useRef, useState } from "react";
import { loadJSON, saveJSON } from "@/lib/storage";
import { applyUpdates, type Sanitize, type Update } from "@/lib/storedValue";

/**
 * useState que se guarda automáticamente en el dispositivo.
 * - Si la lectura falla, la app sigue en memoria pero NUNCA sobrescribe lo guardado
 *   (antes se guardaba [] encima y se perdían todas las tareas).
 * - Los cambios hechos antes de terminar la lectura se aplican sobre lo leído.
 * - Cada estado (cargado, se puede guardar) pertenece a una clave: si la clave cambia,
 *   no se guarda nada hasta leer la nueva.
 */
export function useStoredState<T>(key: string, initial: T, sanitize?: Sanitize<T>) {
  const [value, setValue] = useState<T>(initial);
  const [loadedKey, setLoadedKey] = useState<string | null>(null);
  const [saveKey, setSaveKey] = useState<string | null>(null);
  const readyKey = useRef<string | null>(null);
  // Cada cambio pendiente recuerda su clave, para no aplicarlo nunca a los datos de otra.
  const pending = useRef<{ key: string; next: Update<T> }[]>([]);
  const loaded = loadedKey === key;

  useEffect(() => {
    let active = true;
    readyKey.current = null;
    loadJSON(key, initial, sanitize).then((read) => {
      if (!active) return;
      const mine = pending.current.filter((p) => p.key === key).map((p) => p.next);
      pending.current = pending.current.filter((p) => p.key !== key);
      setValue(applyUpdates(read.ok ? read.value : (read.value ?? initial), mine));
      readyKey.current = key;
      setSaveKey(read.ok ? key : null);
      setLoadedKey(key);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (loaded && saveKey === key) saveJSON(key, value);
  }, [key, value, loaded, saveKey]);

  const update = useCallback(
    (next: Update<T>) => {
      if (readyKey.current === key) setValue(next);
      else pending.current.push({ key, next });
    },
    [key],
  );

  return [value, update, loaded] as const;
}
