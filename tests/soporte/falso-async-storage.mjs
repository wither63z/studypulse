// AsyncStorage falso para las pruebas: datos en memoria y fallos a pedido.
export const datos = new Map(); export const control = { fallarLectura: false, fallarEscritura: false }
export default {
  async getItem(k) { if (control.fallarLectura) throw new Error('lectura'); return datos.has(k) ? datos.get(k) : null },
  async setItem(k, v) { if (control.fallarEscritura) throw new Error('escritura'); datos.set(k, v) },
}
