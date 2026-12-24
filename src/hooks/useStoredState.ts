import { useCallback, useEffect, useRef, useState } from "react";
import { loadJSON, saveJSON } from "@/lib/storage";
import { applyUpdates, type Update } from "@/lib/storedValue";

/**
 * useState que se guarda automáticamente en el dispositivo.
 * - Si la lectura falla, la app sigue en memoria pero NUNCA sobrescribe lo guardado
 *   (antes se guardaba [] encima y se perdían todas las tareas).
 * - Los cambios hechos antes de terminar la lectura se aplican sobre lo leído.
 */
export function useStoredState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  const [canSave, setCanSave] = useState(false);
  const loadedRef = useRef(false);
  const pending = useRef<Update<T>[]>([]);

  useEffect(() => {
    let active = true;
    loadedRef.current = false;
    loadJSON(key, initial).then((read) => {
      if (!active) return;
      const base = read.ok ? read.value : initial;
      setValue(applyUpdates(base, pending.current));
      pending.current = [];
      loadedRef.current = true;
      setCanSave(read.ok);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  useEffect(() => {
    if (loaded && canSave) saveJSON(key, value);
  }, [key, value, loaded, canSave]);

  const update = useCallback((next: Update<T>) => {
    if (loadedRef.current) setValue(next);
    else pending.current.push(next);
  }, []);

  return [value, update, loaded] as const;
}
