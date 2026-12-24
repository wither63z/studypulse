// Pruebas sin dependencias: node --test tests/ (Node 22.18+ lee el .ts directamente).
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyUpdates, corruptBackupKey, parseStored } from "../src/lib/storedValue.ts";

test("sin datos guardados usa el valor inicial y permite guardar", () => {
  assert.deepEqual(parseStored(null, []), { ok: true, value: [] });
});

test("datos guardados se recuperan tal cual", () => {
  const tareas = [{ id: "1", title: "Leer cap. 3", dueDate: "2026-12-26" }];
  assert.deepEqual(parseStored(JSON.stringify(tareas), []), { ok: true, value: tareas });
});

test("datos dañados NO se tratan como lista vacía: se devuelven para respaldarlos", () => {
  assert.deepEqual(parseStored("[{roto", []), { ok: false, corrupt: "[{roto" });
  assert.equal(corruptBackupKey("studypulse:tasks"), "studypulse:tasks.dañado");
});

test("los cambios hechos antes de terminar la lectura se suman a lo leído", () => {
  const leido = [{ id: "a" }, { id: "b" }];
  const pendientes = [(l) => [...l, { id: "nueva" }], (l) => l.filter((t) => t.id !== "a")];
  assert.deepEqual(applyUpdates(leido, pendientes), [{ id: "b" }, { id: "nueva" }]);
  assert.deepEqual(applyUpdates(leido, []), leido);
  assert.deepEqual(applyUpdates(leido, [[{ id: "z" }]]), [{ id: "z" }]);
});
