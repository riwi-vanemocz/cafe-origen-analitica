/**
 * Clientes recurrentes: original O(n²) vs. Set vs. Map (MiniReto 9).
 * Ejecutar: node src/compararRecurrentes.js
 *           node src/compararRecurrentes.js --completo   (también corre la original con 100.000; ≈ 45 s)
 */
const { performance } = require("node:perf_hooks");
const { ventas } = require("./datos");
const { generarVentas } = require("./generador");
const { clientesRecurrentes, clientesRecurrentesSet, clientesRecurrentesMap, comprasPorCliente } = require("./analitica");

const VERSIONES = {
  original: clientesRecurrentes,
  Set: clientesRecurrentesSet,
  Map: clientesRecurrentesMap,
};
const ordenado = (lista) => [...lista].sort();

// 1. Mismos clientes (comparando ordenados, porque el orden puede cambiar)
let fallos = 0;
for (const [nombre, datos] of [["Datos del Día 1", ventas], ["5.000 ventas generadas", generarVentas(5000)]]) {
  const resultados = Object.fromEntries(Object.entries(VERSIONES).map(([v, fn]) => [v, fn(datos)]));
  const base = JSON.stringify(ordenado(resultados.original));
  const iguales = Object.values(resultados).every((r) => JSON.stringify(ordenado(r)) === base);
  if (!iguales) fallos++;
  console.log(`${iguales ? "OK        " : "DIFERENTE "} ${nombre}: ${resultados.original.length} clientes recurrentes en las tres versiones`);
  if (datos === ventas) {
    for (const [v, r] of Object.entries(resultados)) console.log(`             ${v.padEnd(8)} → ${JSON.stringify(r)}`);
    console.log(`             comprasPorCliente → ${JSON.stringify([...comprasPorCliente(datos)])}`);
  }
}

// 2. Tiempos
const completo = process.argv.includes("--completo");
const LIMITE_ORIGINAL = completo ? 100000 : 10000;
function medir(fn, datos) {
  fn(datos.slice(0, 100)); // calentamiento
  const inicio = performance.now();
  fn(datos);
  return performance.now() - inicio;
}
const filas = [];
for (const n of [1000, 10000, 100000]) {
  const datos = generarVentas(n);
  const fila = { n: n.toLocaleString("es-CO") };
  for (const [v, fn] of Object.entries(VERSIONES)) {
    if (v === "original" && n > LIMITE_ORIGINAL) {
      fila[`${v} (ms)`] = "≈ 45.000–50.000 (ver bitácora; usar --completo)";
      continue;
    }
    console.time(`${v} n=${n}`);
    const ms = medir(fn, datos);
    console.timeEnd(`${v} n=${n}`);
    fila[`${v} (ms)`] = ms.toFixed(2);
  }
  filas.push(fila);
}
console.table(filas);
process.exitCode = fallos === 0 ? 0 : 1;
