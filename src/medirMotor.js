/**
 * Tiempo de cada función del motor con 10.000 ventas y proyección a 1.000.000
 * (MiniRetos 8 y 12).
 * Ejecutar: node src/medirMotor.js
 */
const { performance } = require("node:perf_hooks");
const a = require("./analitica");
const { generarVentas } = require("./generador");
const { primeraVenta } = require("./instrumentadas");

// [nombre, función que recibe las ventas, complejidad temporal declarada]
const FUNCIONES = [
  ["primeraVenta", (v) => primeraVenta(v), "O(1)"],
  ["valorVenta", (v) => a.valorVenta(v[0]), "O(1)"],
  ["totalVendido", (v) => a.totalVendido(v), "O(n)"],
  ["unidadesVendidas", (v) => a.unidadesVendidas(v), "O(n)"],
  ["ventaMayor", (v) => a.ventaMayor(v), "O(n)"],
  ["ticketPromedio", (v) => a.ticketPromedio(v), "O(n)"],
  ["ventasPorCiudad", (v) => a.ventasPorCiudad(v, "Medellín"), "O(n)"],
  ["ventasDeCiudad", (v) => a.ventasDeCiudad(v, "Medellín"), "O(n)"],
  ["ventasValidas", (v) => a.ventasValidas(v), "O(n)"],
  ["totalVendidoM", (v) => a.totalVendidoM(v), "O(n)"],
  ["unidadesVendidasM", (v) => a.unidadesVendidasM(v), "O(n)"],
  ["ventasPorCiudadM", (v) => a.ventasPorCiudadM(v, "Medellín"), "O(n)"],
  ["resumenVentas", (v) => a.resumenVentas(v), "O(n)"],
  ["totalPorCiudad", (v) => a.totalPorCiudad(v), "O(n)"],
  ["unidadesPorProducto", (v) => a.unidadesPorProducto(v), "O(n)"],
  ["topProductosPorValor", (v) => a.topProductosPorValor(v, 3), "O(n + p log p)"],
  ["ventasDelDia", (v) => a.ventasDelDia(v, "2026-09-15"), "O(n)"],
  ["resumenDelDia", (v) => a.resumenDelDia(v, "2026-09-15"), "O(n)"],
  ["totalCiudadCadena", (v) => a.totalCiudadCadena(v, "Medellín"), "O(n)"],
  ["totalCiudadUnaPasada", (v) => a.totalCiudadUnaPasada(v, "Medellín"), "O(n)"],
  ["clientesRecurrentes (original)", (v) => a.clientesRecurrentes(v), "O(n²)"],
];

// Funciones agregadas en el Día 3 (si existen en el motor)
const EXTRA = [
  ["clientesRecurrentesSet", "clientesRecurrentesSet", (f) => (v) => f(v), "O(n)"],
  ["clientesRecurrentesMap", "clientesRecurrentesMap", (f) => (v) => f(v), "O(n)"],
  ["productoEstrellaPorCiudad", "productoEstrellaPorCiudad", (f) => (v) => f(v), "O(n)"],
  ["primerClienteUnico", "primerClienteUnico", (f) => (v) => f(v), "O(n)"],
];
for (const [nombre, exportado, envolver, clase] of EXTRA) {
  if (typeof a[exportado] === "function") FUNCIONES.push([nombre, envolver(a[exportado]), clase]);
}

/** Tiempo promedio en ms (repite las funciones rápidas para tener una medición estable). */
function tiempoPromedio(fn, ventas) {
  fn(ventas); // calentamiento
  let repeticiones = 0;
  const inicio = performance.now();
  do {
    fn(ventas);
    repeticiones++;
  } while (performance.now() - inicio < 50 && repeticiones < 1000);
  return (performance.now() - inicio) / repeticiones;
}

/** Proyección a N_OBJETIVO según la clase de la función y su tiempo con n. */
function proyectar(ms, n, clase, objetivo) {
  const factor = objetivo / n;
  if (clase === "O(1)") return ms;
  if (clase === "O(n²)") return ms * factor * factor;
  return ms * factor; // O(n) y O(n + p log p) con p pequeño
}

const N = 10000;
const OBJETIVO = 1000000;
const ventas = generarVentas(N);
const filas = [];
for (const [nombre, fn, clase] of FUNCIONES) {
  const ms = tiempoPromedio(fn, ventas);
  const proy = proyectar(ms, N, clase, OBJETIVO);
  filas.push({
    función: nombre,
    clase,
    "ms con 10.000": ms < 0.001 ? ms.toExponential(1) : ms.toFixed(3),
    "proyección 1.000.000": proy < 1000 ? `${proy.toFixed(proy < 1 ? 4 : 1)} ms` : proy < 60000 ? `${(proy / 1000).toFixed(1)} s` : `${(proy / 60000).toFixed(1)} min`,
  });
}
console.log(`Tiempos con ${N.toLocaleString("es-CO")} ventas generadas (Node ${process.version}):`);
console.table(filas);
