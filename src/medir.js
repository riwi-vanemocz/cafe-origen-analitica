/**
 * Medición de operaciones (MiniReto 5).
 * Ejecuta las funciones instrumentadas con n = 100, 1.000, 10.000 y 100.000
 * y muestra cuántas operaciones hace cada una.
 * Ejecutar: node src/medir.js
 */
const { generarVentas } = require("./generador");
const a = require("./analitica");
const {
  totalVendidoContado,
  ventaMayorContado,
  totalPorCiudadContado,
  primeraVentaContado,
} = require("./instrumentadas");

const TAMANOS = [100, 1000, 10000, 100000];
const FUNCIONES = {
  totalVendido: totalVendidoContado,
  ventaMayor: ventaMayorContado,
  totalPorCiudad: totalPorCiudadContado,
  primeraVenta: primeraVentaContado,
};

// Comprobación del generador
const prueba = generarVentas(1000);
const camposDia1 = ["id", "fecha", "cliente", "producto", "ciudad", "cantidad", "precio"];
const estructuraOk = prueba.every((v) => JSON.stringify(Object.keys(v)) === JSON.stringify(camposDia1));
const validasOk = prueba.every((v) => v.cantidad >= 1 && v.cantidad <= 5);
console.log(`generarVentas(1000): ${prueba.length} ventas · estructura del Día 1: ${estructuraOk ? "sí" : "NO"} · todas válidas: ${validasOk ? "sí" : "NO"}`);
const clientesDistintos = new Set(prueba.map((v) => v.cliente)).size;
console.log(`Clientes distintos en 1000 ventas: ${clientesDistintos} (máximo permitido: ${Math.floor(1000 / 3)})\n`);

// Tabla de operaciones
const filas = [];
let anterior = null;
for (const n of TAMANOS) {
  const ventas = generarVentas(n);
  const fila = { n: n.toLocaleString("es-CO") };
  const actual = {};
  for (const [nombre, fn] of Object.entries(FUNCIONES)) {
    const contador = { ops: 0 };
    fn(ventas, contador);
    actual[nombre] = contador.ops;
    fila[nombre] = contador.ops.toLocaleString("es-CO");
  }
  // Comprobación: la versión instrumentada devuelve lo mismo que la del motor
  if (totalVendidoContado(ventas, { ops: 0 }) !== a.totalVendido(ventas)) {
    throw new Error("La versión instrumentada de totalVendido no coincide con el motor");
  }
  fila["factor vs. fila anterior"] = anterior
    ? `×${(actual.totalVendido / anterior.totalVendido).toFixed(1)} lineales, ×${(actual.primeraVenta / anterior.primeraVenta).toFixed(1)} constante`
    : "—";
  anterior = actual;
  filas.push(fila);
}
console.log("Operaciones (visitas + comparaciones) por función:");
console.table(filas);
