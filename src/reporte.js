/**
 * Reporte de negocio por consola - Café Origen v0.1
 * Ejecutar: node src/reporte.js
 */
const { ventas } = require("./datos");
const {
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasValidas,
  totalPorCiudad,
  rankingPorUnidades,
  topProductosPorValor,
  valorPorProducto,
  resumenDelDia,
  valorVenta,
} = require("./analitica");

// ---------------------------------------------------------------------------
// Utilidades de formato
// ---------------------------------------------------------------------------
const ANCHO = 62;
const pesos = (n) => "$ " + Math.round(n).toLocaleString("es-CO");
const numero = (n) => n.toLocaleString("es-CO");
const capitalizar = (texto) => texto.charAt(0).toUpperCase() + texto.slice(1);
const linea = (etiqueta, valor) => console.log(`  ${etiqueta.padEnd(34, ".")} ${String(valor).padStart(ANCHO - 37)}`);
const titulo = (texto) => {
  console.log("\n" + texto.toUpperCase());
  console.log("-".repeat(ANCHO));
};

const fotoOriginal = JSON.stringify(ventas);

console.log("=".repeat(ANCHO));
console.log("REPORTE DE VENTAS - CAFÉ ORIGEN v0.1".padStart(49));
console.log("Muestra de septiembre 2026".padStart(44));
console.log("=".repeat(ANCHO));

// 1. Resumen general --------------------------------------------------------
titulo("1. Resumen general");
const mayor = ventaMayor(ventas);
linea("Registros en la muestra", numero(ventas.length));
linea("Ventas válidas (cantidad > 0)", numero(ventasValidas(ventas).length));
linea("Total vendido", pesos(totalVendido(ventas)));
linea("Unidades vendidas", numero(unidadesVendidas(ventas)));
linea("Ticket promedio", pesos(ticketPromedio(ventas)));
linea(
  "Venta más grande",
  mayor ? `#${mayor.id} ${mayor.cliente} · ${pesos(valorVenta(mayor))}` : "Sin ventas"
);

// 2. Ventas por ciudad ------------------------------------------------------
titulo("2. Ventas por ciudad");
const porCiudad = Object.entries(totalPorCiudad(ventas)).sort((a, b) => b[1] - a[1]);
const totalGeneral = totalVendido(ventas);
for (const [ciudad, total] of porCiudad) {
  const porcentaje = totalGeneral === 0 ? 0 : (total / totalGeneral) * 100;
  linea(capitalizar(ciudad), `${pesos(total)}  (${porcentaje.toFixed(1)} %)`);
}

// 3. Unidades por producto --------------------------------------------------
titulo("3. Unidades por producto");
for (const [producto, unidades] of rankingPorUnidades(ventas)) {
  linea(producto, `${numero(unidades)} und.`);
}

// 4. Top 3 de productos por valor --------------------------------------------
titulo("4. Top 3 productos por valor vendido");
const valores = valorPorProducto(ventas);
topProductosPorValor(ventas, 3).forEach((producto, i) => {
  linea(`${i + 1}. ${producto}`, pesos(valores[producto]));
});

// 5. Resumen por día ---------------------------------------------------------
titulo("5. Resumen por día");
for (const fecha of ["2026-09-03", "2026-09-07"]) {
  const dia = resumenDelDia(ventas, fecha);
  console.log(`  Día ${fecha}`);
  if (dia.ventas === 0) {
    console.log("    No se registraron ventas este día (total $ 0, ticket $ 0).");
    continue;
  }
  linea("  Ventas", numero(dia.ventas));
  linea("  Total", pesos(dia.total));
  linea("  Unidades", numero(dia.unidades));
  linea("  Ticket promedio", pesos(dia.ticket));
}

// Verificación de pureza ------------------------------------------------------
titulo("Verificación del arreglo original");
linea("¿Sigue con 12 registros?", ventas.length === 12 ? "sí" : "NO");
linea("¿Mismo orden y valores?", JSON.stringify(ventas) === fotoOriginal ? "sí" : "NO");
console.log("=".repeat(ANCHO));
