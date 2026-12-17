/**
 * Reporte de negocio por consola - Café Origen v1.0
 *
 * Uso:
 *   node src/reporte.js           → datos reales del Día 1 (src/datos.js, 12 ventas)
 *   node src/reporte.js 100000    → 100.000 ventas generadas al azar (src/generador.js)
 */
const { performance } = require("node:perf_hooks");
const inicioReporte = performance.now();

const { ventas: ventasReales } = require("./datos");
const { catalogo } = require("./catalogo");
const { ventasDiarias } = require("./ventasDiarias");
const { generarVentas } = require("./generador");
const a = require("./analitica");

// ---------------------------------------------------------------------------
// Parámetro: cantidad de ventas a generar (process.argv)
// ---------------------------------------------------------------------------
const argumento = process.argv[2];
let ventas = ventasReales;
let origen = "Datos reales de septiembre 2026 (src/datos.js)";
if (argumento !== undefined) {
  const n = Number(argumento);
  if (!Number.isInteger(n) || n <= 0) {
    console.error(`Parámetro inválido: "${argumento}". Uso: node src/reporte.js [cantidad de ventas, p. ej. 100000]`);
    process.exit(1);
  }
  ventas = generarVentas(n);
  origen = `${n.toLocaleString("es-CO")} ventas generadas al azar (src/generador.js)`;
}
const datosReales = ventas === ventasReales;

// ---------------------------------------------------------------------------
// Utilidades de formato
// ---------------------------------------------------------------------------
const ANCHO = 66;
const pesos = (n) => "$ " + Math.round(n).toLocaleString("es-CO");
const numero = (n) => n.toLocaleString("es-CO");
const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
const linea = (etiqueta, valor) => console.log(`  ${etiqueta.padEnd(36, ".")} ${String(valor).padStart(ANCHO - 39)}`);
const titulo = (texto) => {
  console.log("\n" + texto.toUpperCase());
  console.log("-".repeat(ANCHO));
};

const fotoOriginal = datosReales ? JSON.stringify(ventas) : null;

console.log("=".repeat(ANCHO));
console.log("REPORTE DE VENTAS - CAFÉ ORIGEN v1.0".padStart(51));
console.log("=".repeat(ANCHO));
console.log(`  Fuente: ${origen}`);

// 1. Resumen general ---------------------------------------------------------
titulo("1. Resumen general");
const total = a.totalVendido(ventas);
const validas = a.ventasValidas(ventas).length;
const mayor = a.ventaMayor(ventas);
linea("Registros", numero(ventas.length));
linea("Ventas válidas (cantidad > 0)", numero(validas));
linea("Total vendido", pesos(total));
linea("Unidades vendidas", numero(a.unidadesVendidas(ventas)));
linea("Ticket promedio", pesos(a.ticketPromedio(ventas)));
linea("Venta más grande", mayor ? `#${mayor.id} ${mayor.cliente} · ${pesos(a.valorVenta(mayor))}` : "Sin ventas");

// 2. Ventas por ciudad -------------------------------------------------------
titulo("2. Ventas por ciudad");
for (const [ciudad, valor] of Object.entries(a.totalPorCiudad(ventas)).sort((x, y) => y[1] - x[1])) {
  const porcentaje = total === 0 ? 0 : (valor / total) * 100;
  linea(capitalizar(ciudad), `${pesos(valor)}  (${porcentaje.toFixed(1)} %)`);
}

// 3. Unidades por producto ---------------------------------------------------
titulo("3. Unidades por producto");
for (const [producto, unidades] of a.rankingPorUnidades(ventas)) {
  linea(producto, `${numero(unidades)} und.`);
}

// 4. Top 3 productos por valor -----------------------------------------------
titulo("4. Top 3 productos por valor vendido");
const valores = a.valorPorProducto(ventas);
a.topProductosPorValor(ventas, 3).forEach((producto, i) => linea(`${i + 1}. ${producto}`, pesos(valores[producto])));

// 5. Resumen por día ---------------------------------------------------------
titulo("5. Resumen por día");
const fechasEjemplo = datosReales ? ["2026-09-03", "2026-09-07"] : [ventas[0].fecha, "2026-10-01"];
for (const fecha of fechasEjemplo) {
  const dia = a.resumenDelDia(ventas, fecha);
  if (dia.ventas === 0) {
    linea(`Día ${fecha}`, "Sin ventas ($ 0)");
  } else {
    linea(`Día ${fecha}`, `${numero(dia.ventas)} ventas · ${pesos(dia.total)} · ticket ${pesos(dia.ticket)}`);
  }
}

// 6. Clientes recurrentes (versión optimizada con Set, O(n)) --------------------
titulo("6. Clientes recurrentes");
const recurrentes = a.clientesRecurrentesSet(ventas);
const clientesDistintos = a.comprasPorCliente(ventas).size;
linea("Clientes distintos", numero(clientesDistintos));
linea("Compraron más de una vez", `${numero(recurrentes.length)} (${clientesDistintos ? ((recurrentes.length / clientesDistintos) * 100).toFixed(1) : 0} %)`);
const muestra = recurrentes.slice(0, 8).join(", ");
console.log(`  ${recurrentes.length > 8 ? "Primeros: " : ""}${muestra || "—"}${recurrentes.length > 8 ? ", …" : ""}`);

// 7. Producto estrella por ciudad --------------------------------------------
titulo("7. Producto estrella por ciudad (más veces vendido)");
for (const [ciudad, estrella] of Object.entries(a.productoEstrellaPorCiudad(ventas))) {
  linea(capitalizar(ciudad), `${estrella.producto} (${numero(estrella.apariciones)})`);
}

// 8. Combo de regalo sugerido ------------------------------------------------
titulo("8. Combo para la tarjeta regalo de $ 87.000");
const combo = a.comboRegalo(catalogo, 87000);
console.log(combo ? `  ${combo[0].producto} (${pesos(combo[0].precio)}) + ${combo[1].producto} (${pesos(combo[1].precio)})` : "  No hay dos productos que sumen exactamente $ 87.000");
const par = a.parMasCercano(catalogo, 100000);
console.log(
  par
    ? `  Presupuesto corporativo $ 100.000 → ${par[0].producto} + ${par[1].producto} = ${pesos(par[0].precio + par[1].precio)}`
    : "  Presupuesto corporativo $ 100.000 → ningún par cabe"
);

// 9. Cliente para cupón de regreso ---------------------------------------------
titulo("9. Cliente para cupón de regreso");
const unico = a.primerClienteUnico(ventas);
linea("Primer cliente con una sola compra", unico || "Ninguno");

// 10. Mejor semana -----------------------------------------------------------
titulo("10. Mejor semana (7 días consecutivos)");
let semana;
let fechasSemana;
if (datosReales) {
  // Los 12 registros solo cubren 6 días: se usan los totales diarios de septiembre.
  semana = a.mejorSemana(ventasDiarias.map((miles) => miles * 1000), 7);
  fechasSemana = (i) => `2026-09-${String(i + 1).padStart(2, "0")}`;
  console.log("  (totales diarios de septiembre, src/ventasDiarias.js)");
} else {
  const diarios = a.totalesDiarios(ventas);
  semana = a.mejorSemana(diarios.totales, 7);
  fechasSemana = (i) => diarios.fechas[i];
}
if (semana) {
  linea("Desde / hasta", `${fechasSemana(semana.inicio)} → ${fechasSemana(semana.inicio + 6)}`);
  linea("Total de la semana", pesos(semana.total));
} else {
  console.log("  No hay 7 días de ventas para comparar.");
}

// Cierre -----------------------------------------------------------------------
titulo("Verificación");
if (datosReales) {
  linea("Arreglo original intacto", JSON.stringify(ventas) === fotoOriginal ? "sí" : "NO");
}
linea("Tiempo del reporte", `${numero(Math.round(performance.now() - inicioReporte))} ms`);
console.log("=".repeat(ANCHO));
