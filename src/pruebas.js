/**
 * Pruebas del MiniReto 2: cada función con tres entradas
 * (arreglo completo, arreglo de un solo elemento y arreglo vacío).
 * Ejecutar: node src/pruebas.js
 */
const { ventas } = require("./datos");
const {
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  ventasDeCiudad,
} = require("./analitica");

const entradas = {
  completo: ventas,
  "un elemento": [ventas[0]],
  vacío: [],
};

const filas = [];
for (const [nombre, datos] of Object.entries(entradas)) {
  const mayor = ventaMayor(datos);
  filas.push({
    entrada: nombre,
    totalVendido: totalVendido(datos),
    unidadesVendidas: unidadesVendidas(datos),
    ventaMayor: mayor === null ? "null" : `id ${mayor.id}`,
    ticketPromedio: ticketPromedio(datos),
    'ventasPorCiudad("Medellín")': ventasPorCiudad(datos, "Medellín"),
    'ventasDeCiudad("Medellín")': ventasDeCiudad(datos, "Medellín").length + " ventas",
  });
}
console.table(filas);

// Comprobaciones automáticas de los criterios del reto
let fallos = 0;
function comprobar(descripcion, condicion) {
  console.log(`${condicion ? "OK        " : "DIFERENTE "} ${descripcion}`);
  if (!condicion) fallos++;
}

comprobar("totalVendido(ventas) === 985000", totalVendido(ventas) === 985000);
comprobar(
  'ventasPorCiudad(ventas, "Medellín") incluye la venta escrita "medellín"',
  ventasDeCiudad(ventas, "Medellín").some((v) => v.ciudad === "medellín")
);
comprobar('ventasPorCiudad acepta " MEDELLÍN " con espacios', ventasPorCiudad(ventas, " MEDELLÍN ") === 356000);
comprobar("ventaMayor([]) === null", ventaMayor([]) === null);
comprobar("ticketPromedio([]) === 0 (no NaN)", ticketPromedio([]) === 0);
comprobar("ninguna función devuelve NaN con []", [
  totalVendido([]),
  unidadesVendidas([]),
  ticketPromedio([]),
  ventasPorCiudad([], "Cali"),
].every((x) => !Number.isNaN(x)));
comprobar("el arreglo original conserva 12 registros", ventas.length === 12);

process.exitCode = fallos === 0 ? 0 : 1;
