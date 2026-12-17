/**
 * Comparación de recursos: totalCiudadCadena vs. totalCiudadUnaPasada (MiniReto 7).
 * Ejecutar: node src/compararCiudad.js
 */
const { performance } = require("node:perf_hooks");
const { generarVentas, CIUDADES } = require("./generador");
const { totalCiudadCadena, totalCiudadUnaPasada } = require("./analitica");

const N = 10000;
const ventas = generarVentas(N);

// 1. Mismo resultado con 10.000 ventas, para todas las ciudades
console.log(`Con ${N.toLocaleString("es-CO")} ventas generadas:`);
const filas = [];
let todoIgual = true;
for (const ciudad of [...CIUDADES, " BOGOTÁ ", "Tunja"]) {
  const cadena = totalCiudadCadena(ventas, ciudad);
  const unaPasada = totalCiudadUnaPasada(ventas, ciudad);
  if (cadena !== unaPasada) todoIgual = false;
  filas.push({ ciudad: JSON.stringify(ciudad), cadena, unaPasada, resultado: cadena === unaPasada ? "OK" : "DIFERENTE" });
}
console.table(filas);
console.log(todoIgual ? "Ambas versiones devuelven exactamente el mismo valor.\n" : "HAY DIFERENCIAS\n");

// 2. Recorridos y arreglos intermedios (contados envolviendo cada paso de la cadena)
const ciudad = "Medellín";
let visitas = 0;
const tamanosIntermedios = [];
const paso1 = ventas.map((v) => (visitas++, { ...v, ciudad: v.ciudad.trim().toLowerCase() }));
tamanosIntermedios.push(paso1.length);
const paso2 = paso1.filter((v) => (visitas++, v.cantidad > 0 && v.ciudad === "medellín"));
tamanosIntermedios.push(paso2.length);
const paso3 = paso2.map((v) => (visitas++, v.cantidad * v.precio));
tamanosIntermedios.push(paso3.length);
paso3.reduce((t, x) => (visitas++, t + x), 0);
console.log(`Cadena  (${ciudad}): 4 recorridos, ${visitas.toLocaleString("es-CO")} visitas a elementos, 3 arreglos nuevos de tamaño ${tamanosIntermedios.map((t) => t.toLocaleString("es-CO")).join(" + ")} (+ ${N.toLocaleString("es-CO")} objetos copiados)`);
console.log(`Una pasada (${ciudad}): 1 recorrido, ${N.toLocaleString("es-CO")} visitas, 0 arreglos nuevos (solo la variable total)\n`);

// 3. Tiempo (promedio de varias repeticiones). La memoria se analiza por estructura
//    (arreglos y objetos creados, punto 2): medir heapUsed depende de cuándo pasa el
//    recolector de basura y da resultados poco confiables.
function medir(fn, repeticiones = 50) {
  fn(ventas, ciudad); // calentamiento
  const inicio = performance.now();
  for (let i = 0; i < repeticiones; i++) fn(ventas, ciudad);
  return (performance.now() - inicio) / repeticiones;
}
console.table([
  { versión: "totalCiudadCadena", "tiempo promedio (ms)": medir(totalCiudadCadena).toFixed(3), "tiempo Big O": "O(4n) → O(n)", "espacio Big O": "O(n)" },
  { versión: "totalCiudadUnaPasada", "tiempo promedio (ms)": medir(totalCiudadUnaPasada).toFixed(3), "tiempo Big O": "O(n)", "espacio Big O": "O(1)" },
]);
