/**
 * Verificación ciclo vs. método (MiniReto 3).
 * Ejecuta la versión con ciclo y la versión con métodos de arreglo de cada
 * indicador con los mismos datos y muestra "OK" o "DIFERENTE" para cada par.
 * Ejecutar: node src/verificar.js
 */
const { ventas } = require("./datos");
const a = require("./analitica");

// Copia profunda para comprobar al final que nada mutó el arreglo original.
const fotoOriginal = JSON.stringify(ventas);

let fallos = 0;
function comparar(descripcion, conCiclo, conMetodo) {
  const iguales = JSON.stringify(conCiclo) === JSON.stringify(conMetodo);
  if (!iguales) fallos++;
  console.log(
    `${iguales ? "OK        " : "DIFERENTE "} ${descripcion.padEnd(44)} ciclo=${JSON.stringify(conCiclo)}  método=${JSON.stringify(conMetodo)}`
  );
}

const conjuntos = {
  "muestra completa": ventas,
  "un elemento": [ventas[0]],
  "solo la venta en 0": [ventas[7]],
  vacío: [],
};

console.log("=== Pares ciclo / método ===");
for (const [nombre, datos] of Object.entries(conjuntos)) {
  console.log(`\n-- ${nombre} --`);
  comparar("totalVendido / totalVendidoM", a.totalVendido(datos), a.totalVendidoM(datos));
  comparar("unidadesVendidas / unidadesVendidasM", a.unidadesVendidas(datos), a.unidadesVendidasM(datos));
  for (const ciudad of ["Medellín", "Bogotá", "Cali", "Pereira", " bogotá "]) {
    comparar(
      `ventasPorCiudad / M ("${ciudad}")`,
      a.ventasPorCiudad(datos, ciudad),
      a.ventasPorCiudadM(datos, ciudad)
    );
  }
  comparar(
    "ventasDeCiudad (ciclo) / ventasValidas+filter",
    a.ventasDeCiudad(datos, "Medellín").map((v) => v.id),
    a.ventasValidas(datos).filter((v) => a.normalizarCiudad(v.ciudad) === "medellín").map((v) => v.id)
  );
}

console.log("\n=== Agrupaciones y rankings ===");
const porCiudad = a.totalPorCiudad(ventas);
comparar("totalPorCiudad tiene 4 ciudades", 4, Object.keys(porCiudad).length);
comparar(
  "suma de totalPorCiudad === totalVendido",
  a.totalVendido(ventas),
  Object.values(porCiudad).reduce((s, x) => s + x, 0)
);
for (const ciudad of Object.keys(porCiudad)) {
  comparar(`totalPorCiudad["${ciudad}"] === ventasPorCiudad`, a.ventasPorCiudad(ventas, ciudad), porCiudad[ciudad]);
}
comparar(
  "suma de unidadesPorProducto === unidadesVendidas",
  a.unidadesVendidas(ventas),
  Object.values(a.unidadesPorProducto(ventas)).reduce((s, x) => s + x, 0)
);
comparar("topProductosPorValor(ventas, 3)", ["Origen Huila 500 g", "Origen Sierra 500 g", "Prensa francesa"], a.topProductosPorValor(ventas, 3));
comparar("topProductosPorValor([], 3)", [], a.topProductosPorValor([], 3));

console.log("\n=== Inmutabilidad ===");
comparar("ventas sigue con 12 registros", 12, ventas.length);
comparar("ventas conserva el orden y los valores", fotoOriginal, JSON.stringify(ventas));

console.log(`\n${fallos === 0 ? "TODO OK" : `${fallos} comparaciones DIFERENTES`}`);
process.exitCode = fallos === 0 ? 0 : 1;
