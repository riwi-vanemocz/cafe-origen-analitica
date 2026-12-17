/**
 * Comparación de rendimiento: reporte v0.1/v0.2 vs. reporte v1.0 (MiniReto 12).
 * Ejecuta, sin imprimir, el trabajo de cada versión del reporte con los mismos datos.
 *  - v0.1/v0.2: las secciones del reporte v0.1 + el reporte de clientes recurrentes
 *    tal como entró al motor en la v0.2 (clientesRecurrentes original, O(n²)).
 *  - v1.0: todas las secciones del reporte final con las versiones optimizadas.
 * Ejecutar: node src/compararVersiones.js        (10.000 y 100.000; la v0.1 con 100.000 tarda ≈ 1 min)
 *           node src/compararVersiones.js rapido (solo 10.000)
 */
const { performance } = require("node:perf_hooks");
const a = require("./analitica");
const { generarVentas } = require("./generador");
const { catalogo } = require("./catalogo");

function reporteV01(ventas) {
  a.totalVendido(ventas);
  a.ventasValidas(ventas);
  a.unidadesVendidas(ventas);
  a.ticketPromedio(ventas);
  a.ventaMayor(ventas);
  a.totalPorCiudad(ventas);
  a.rankingPorUnidades(ventas);
  a.valorPorProducto(ventas);
  a.topProductosPorValor(ventas, 3);
  a.resumenDelDia(ventas, ventas[0].fecha);
  a.resumenDelDia(ventas, "2026-10-01");
  return a.clientesRecurrentes(ventas); // O(n²)
}

function reporteV10(ventas) {
  a.totalVendido(ventas);
  a.ventasValidas(ventas);
  a.unidadesVendidas(ventas);
  a.ticketPromedio(ventas);
  a.ventaMayor(ventas);
  a.totalPorCiudad(ventas);
  a.rankingPorUnidades(ventas);
  a.valorPorProducto(ventas);
  a.topProductosPorValor(ventas, 3);
  a.resumenDelDia(ventas, ventas[0].fecha);
  a.resumenDelDia(ventas, "2026-10-01");
  const recurrentes = a.clientesRecurrentesSet(ventas); // O(n)
  a.comprasPorCliente(ventas);
  a.productoEstrellaPorCiudad(ventas);
  a.comboRegalo(catalogo, 87000);
  a.parMasCercano(catalogo, 100000);
  a.primerClienteUnico(ventas);
  a.mejorSemana(a.totalesDiarios(ventas).totales, 7);
  return recurrentes;
}

const tamanos = process.argv.includes("rapido") ? [10000] : [10000, 100000];
const filas = [];
for (const n of tamanos) {
  const ventas = generarVentas(n);
  reporteV10(ventas.slice(0, 500)); // calentamiento
  reporteV01(ventas.slice(0, 500));

  console.time(`v1.0 n=${n}`);
  let t = performance.now();
  const r10 = reporteV10(ventas);
  const ms10 = performance.now() - t;
  console.timeEnd(`v1.0 n=${n}`);

  console.time(`v0.1/v0.2 n=${n}`);
  t = performance.now();
  const r01 = reporteV01(ventas);
  const ms01 = performance.now() - t;
  console.timeEnd(`v0.1/v0.2 n=${n}`);

  const mismos = JSON.stringify([...r01].sort()) === JSON.stringify([...r10].sort());
  filas.push({
    n: n.toLocaleString("es-CO"),
    "v0.1/v0.2 (ms)": ms01.toFixed(1),
    "v1.0 (ms)": ms10.toFixed(1),
    "mejora": `${(ms01 / ms10).toFixed(0)}× más rápido`,
    "mismos recurrentes": mismos ? "sí" : "NO",
  });
}
console.table(filas);
