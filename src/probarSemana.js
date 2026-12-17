/**
 * Pruebas del MiniReto 11: mejor semana (ventana deslizante) y par más cercano (dos punteros).
 * Ejecutar: node src/probarSemana.js
 */
const { performance } = require("node:perf_hooks");
const { ventasDiarias } = require("./ventasDiarias");
const { catalogo } = require("./catalogo");
const { generarDias } = require("./generador");
const { mejorSemanaBruta, mejorSemana, parMasCercano } = require("./analitica");

let fallos = 0;
function comprobar(descripcion, condicion) {
  console.log(`${condicion ? "OK        " : "FALLA     "} ${descripcion}`);
  if (!condicion) fallos++;
}
const miles = (n) => `$${(n * 1000).toLocaleString("es-CO")}`;

// ---------------------------------------------------------------------------
console.log("=== Mejor semana de septiembre (k = 7) ===");
const bruta = mejorSemanaBruta(ventasDiarias, 7);
const deslizante = mejorSemana(ventasDiarias, 7);
console.log("  Fuerza bruta     :", bruta);
console.log("  Ventana deslizante:", deslizante);
comprobar("ambas versiones coinciden con los datos de septiembre", JSON.stringify(bruta) === JSON.stringify(deslizante));
console.log(`  → Mejor semana: del ${deslizante.dia} al ${deslizante.dia + 6} de septiembre, total ${miles(deslizante.total)}`);

console.log("\n  Primeras tres posiciones de la ventana:");
let ventana = ventasDiarias.slice(0, 7).reduce((s, x) => s + x, 0);
for (let pos = 0; pos < 3; pos++) {
  if (pos > 0) ventana += ventasDiarias[pos + 6] - ventasDiarias[pos - 1];
  const celdas = ventasDiarias.slice(0, 10).map((x, i) => (i >= pos && i < pos + 7 ? `[${x}]` : ` ${x} `));
  const cambio = pos === 0 ? "suma inicial" : `+${ventasDiarias[pos + 6]} (entra día ${pos + 7}) −${ventasDiarias[pos - 1]} (sale día ${pos})`;
  console.log(`   días ${pos + 1}-${pos + 7}: ${celdas.join("")} … total ${ventana}  (${cambio})`);
}

console.log("\n  Casos borde:");
comprobar("k mayor que el número de días → null", mejorSemana(ventasDiarias, 31) === null && mejorSemanaBruta(ventasDiarias, 31) === null);
comprobar("k = número de días → una sola ventana con el total del mes", mejorSemana(ventasDiarias, 30).total === ventasDiarias.reduce((s, x) => s + x, 0));
comprobar("arreglo vacío → null", mejorSemana([], 7) === null);

console.log("\n  100.000 días generados al azar:");
const dias = generarDias(100000);
const filas = [];
for (const k of [7, 1000]) {
  let t = performance.now();
  const rb = mejorSemanaBruta(dias, k);
  const tb = performance.now() - t;
  t = performance.now();
  const rd = mejorSemana(dias, k);
  const td = performance.now() - t;
  comprobar(`k = ${k}: ambas versiones coinciden (total ${rd.total}, día ${rd.dia})`, JSON.stringify(rb) === JSON.stringify(rd));
  filas.push({ k, "fuerza bruta O(n·k) ms": tb.toFixed(2), "ventana deslizante O(n) ms": td.toFixed(2), "sumas bruta": ((100000 - k + 1) * k).toLocaleString("es-CO"), "operaciones ventana": (k + 2 * (100000 - k)).toLocaleString("es-CO") });
}
console.table(filas);

// ---------------------------------------------------------------------------
console.log("\n=== Par más cercano al presupuesto (dos punteros) ===");
const nombres = (par) => (par === null ? "null" : `${par[0].producto} + ${par[1].producto} = $${(par[0].precio + par[1].precio).toLocaleString("es-CO")}`);
for (const presupuesto of [100000, 140000, 40000]) {
  console.log(`  $${presupuesto.toLocaleString("es-CO")} → ${nombres(parMasCercano(catalogo, presupuesto))}`);
}
const p100 = parMasCercano(catalogo, 100000);
comprobar("100.000 → Filtros de papel x100 + Origen Huila 1 kg = 97.000", p100[0].producto === "Filtros de papel x100" && p100[1].producto === "Origen Huila 1 kg");
comprobar("140.000 → Origen Sierra 500 g + Prensa francesa = 140.000 (exacto)", nombres(parMasCercano(catalogo, 140000)).endsWith("$140.000"));
comprobar("40.000 → null (el par más barato cuesta 44.000)", parMasCercano(catalogo, 40000) === null);

// Comprobación exhaustiva contra fuerza bruta: nunca supera el presupuesto y es óptimo
let optimo = true;
for (let presupuesto = 0; presupuesto <= 250000; presupuesto += 1000) {
  let mejor = -Infinity;
  for (let i = 0; i < catalogo.length; i++)
    for (let j = i + 1; j < catalogo.length; j++) {
      const s = catalogo[i].precio + catalogo[j].precio;
      if (s <= presupuesto && s > mejor) mejor = s;
    }
  const par = parMasCercano(catalogo, presupuesto);
  const suma = par === null ? -Infinity : par[0].precio + par[1].precio;
  if (suma !== mejor || suma > presupuesto) optimo = false;
}
comprobar("para 251 presupuestos (0 a 250.000) coincide con fuerza bruta y nunca supera el presupuesto", optimo);
comprobar("no modifica el catálogo original (sigue en su orden)", catalogo[0].producto === "Origen Nariño 250 g");

// Traza de punteros para 100.000
console.log("\n  Traza de parMasCercano(catalogo, 100000):");
const ord = [...catalogo].sort((a, b) => a.precio - b.precio);
console.log("   ordenado:", ord.map((p) => p.precio / 1000).join(", "), "(miles)");
let izq = 0, der = ord.length - 1, mejorSuma = -Infinity;
while (izq < der) {
  const suma = ord[izq].precio + ord[der].precio;
  let accion;
  if (suma > 100000) { accion = "supera → der--"; }
  else { if (suma > mejorSuma) mejorSuma = suma; accion = `cabe (mejor = ${mejorSuma / 1000}) → izq++`; }
  console.log(`   izq=${izq} (${ord[izq].precio / 1000}) der=${der} (${ord[der].precio / 1000}) suma=${suma / 1000} → ${accion}`);
  if (suma > 100000) der--; else izq++;
}

console.log(`\n${fallos === 0 ? "TODO OK" : `${fallos} pruebas fallaron`}`);
process.exitCode = fallos === 0 ? 0 : 1;
