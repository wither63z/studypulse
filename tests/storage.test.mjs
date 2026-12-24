// loadJSON con un AsyncStorage falso (tests/soporte): nunca se pierde lo guardado.
import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { datos, control } from "./soporte/falso-async-storage.mjs";
import { loadJSON } from "../src/lib/storage.ts";
import { sanitizeList } from "../src/lib/storedValue.ts";

const limpiar = sanitizeList((t) => Boolean(t) && typeof t.id === "string");
beforeEach(() => { datos.clear(); control.fallarLectura = false; control.fallarEscritura = false; });

test("dato válido y sin dato", async () => {
  datos.set("k", '[{"id":"a"}]');
  assert.deepEqual(await loadJSON("k", [], limpiar), { ok: true, value: [{ id: "a" }] });
  assert.deepEqual(await loadJSON("otra", [], limpiar), { ok: true, value: [] });
  assert.equal(datos.has("k.dañado"), false);
});
test("fallo de lectura: ok false y no toca lo guardado", async () => {
  datos.set("k", '[{"id":"a"}]');
  control.fallarLectura = true;
  assert.deepEqual(await loadJSON("k", []), { ok: false });
  assert.equal(datos.get("k"), '[{"id":"a"}]');
});
test("JSON dañado: se respalda y se sigue con el valor inicial", async () => {
  datos.set("k", "[{roto");
  assert.deepEqual(await loadJSON("k", []), { ok: true, value: [] });
  assert.equal(datos.get("k.dañado"), "[{roto");
});
test("forma inesperada: se respalda el original y se usa lo válido", async () => {
  datos.set("k", '[{"id":"a"},{"viejo":1}]');
  assert.deepEqual(await loadJSON("k", [], limpiar), { ok: true, value: [{ id: "a" }] });
  assert.equal(datos.get("k.dañado"), '[{"id":"a"},{"viejo":1}]');
});
test("si el respaldo no se puede guardar, ok false (no se sobrescribe)", async () => {
  control.fallarEscritura = true;
  datos.set("k", "[{roto");
  assert.deepEqual(await loadJSON("k", []), { ok: false });
  datos.set("k", '{"x":1}');
  assert.deepEqual(await loadJSON("k", [], limpiar), { ok: false });
});
