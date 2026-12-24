// Para las pruebas con node --test: resuelve el alias "@/" a src/ y cambia AsyncStorage por uno falso en memoria.
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
const SRC = fileURLToPath(new URL("../../src/", import.meta.url));
const FALSO = new URL("./falso-async-storage.mjs", import.meta.url).href;
export async function resolve(esp, ctx, sig) {
  if (esp === "@react-native-async-storage/async-storage") return { url: FALSO, shortCircuit: true };
  if (esp.startsWith("@/")) {
    const p = SRC + esp.slice(2);
    for (const c of [p + ".ts", p]) if (existsSync(c)) return { url: pathToFileURL(c).href, shortCircuit: true };
  }
  return sig(esp, ctx);
}
