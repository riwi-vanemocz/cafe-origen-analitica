/**
 * Depuración de los dos errores reportados por la gerente (MiniReto 4).
 * Reproduce cada error con una versión "preliminar" defectuosa y demuestra,
 * con la misma entrada, que la versión del motor ya no lo presenta.
 * Ejecutar: node src/depuracion.js
 */
const { ventas } = require("./datos");
const { totalPorCiudad, ticketPromedio, ventasDelDia } = require("./analitica");

let fallos = 0;
function prueba(descripcion, condicion) {
  console.log(`  ${condicion ? "OK        " : "FALLA     "} ${descripcion}`);
  if (!condicion) fallos++;
}

// ---------------------------------------------------------------------------
// Error 1: "Bogotá aparecía dos veces"
// ---------------------------------------------------------------------------
// Versión preliminar: agrupa con toLowerCase() pero SIN trim().
function totalPorCiudadPreliminar(lista) {
  const dic = {};
  for (const venta of lista) {
    if (venta.cantidad > 0) {
      const clave = venta.ciudad.toLowerCase();
      dic[clave] = (dic[clave] || 0) + venta.cantidad * venta.precio;
    }
  }
  return dic;
}

// Entrada que produce el error: la muestra + una venta exportada con espacio al final.
const conEspacio = [
  ...ventas,
  { id: 13, fecha: "2026-09-07", cliente: "C09", producto: "Molino manual", ciudad: "Bogotá ", cantidad: 1, precio: 120000 },
];

console.log("ERROR 1: Bogotá aparece dos veces");
const malo = totalPorCiudadPreliminar(conEspacio);
const bueno = totalPorCiudad(conEspacio);
console.log("  Preliminar:", Object.keys(malo).map((c) => JSON.stringify(c)).join(", "));
console.log("  Motor     :", Object.keys(bueno).map((c) => JSON.stringify(c)).join(", "));
prueba("la versión preliminar reproduce el síntoma (5 claves)", Object.keys(malo).length === 5);
prueba("el motor agrupa en 4 ciudades", Object.keys(bueno).length === 4);
prueba("bogotá suma las 5 ventas (396.000)", bueno["bogotá"] === 396000);

// ---------------------------------------------------------------------------
// Error 2: "el ticket promedio daba NaN cuando filtraba un día sin ventas"
// ---------------------------------------------------------------------------
// Versión preliminar: divide entre ventas.length sin revisar si es 0.
function ticketPromedioPreliminar(lista) {
  let total = 0;
  for (const venta of lista) total += venta.cantidad * venta.precio;
  return total / lista.length;
}

console.log("\nERROR 2: ticket promedio NaN en un día sin ventas");
const diaSinVentas = ventasDelDia(ventas, "2026-09-07");
console.log("  Ventas del 2026-09-07:", diaSinVentas.length);
console.log("  Preliminar:", ticketPromedioPreliminar(diaSinVentas));
console.log("  Motor     :", ticketPromedio(diaSinVentas));
prueba("la versión preliminar reproduce el síntoma (NaN)", Number.isNaN(ticketPromedioPreliminar(diaSinVentas)));
prueba("el motor devuelve 0", ticketPromedio(diaSinVentas) === 0);

// Efecto secundario del mismo defecto: la preliminar cuenta la venta con cantidad 0.
const dia4 = ventasDelDia(ventas, "2026-09-04");
console.log("  Día 2026-09-04 (incluye la venta en 0) → preliminar:", ticketPromedioPreliminar(dia4), "motor:", ticketPromedio(dia4));
prueba("el motor no cuenta la venta en 0 (120.000, no 60.000)", ticketPromedio(dia4) === 120000);

console.log(`\n${fallos === 0 ? "Ambos errores corregidos." : `${fallos} pruebas fallaron.`}`);
process.exitCode = fallos === 0 ? 0 : 1;
