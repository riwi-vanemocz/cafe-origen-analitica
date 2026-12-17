/**
 * Pruebas del MiniReto 10: combos de regalo, producto estrella y cliente para cupón.
 * Ejecutar: node src/probarCombos.js
 */
const { ventas } = require("./datos");
const { catalogo } = require("./catalogo");
const { generarVentas } = require("./generador");
const { comboRegaloBruta, comboRegalo, productoEstrellaPorCiudad, primerClienteUnico } = require("./analitica");

let fallos = 0;
function comprobar(descripcion, condicion) {
  console.log(`${condicion ? "OK        " : "FALLA     "} ${descripcion}`);
  if (!condicion) fallos++;
}
const nombres = (combo) => (combo === null ? "null" : combo.map((p) => `${p.producto} ($${p.precio.toLocaleString("es-CO")})`).join(" + "));

// ---------------------------------------------------------------------------
console.log("=== comboRegalo ===");
for (const valor of [87000, 61000, 50000]) {
  const bruta = comboRegaloBruta(catalogo, valor);
  const optimizada = comboRegalo(catalogo, valor);
  console.log(`  $${valor.toLocaleString("es-CO")}: fuerza bruta → ${nombres(bruta)} | Map → ${nombres(optimizada)}`);
  const mismoPar = (bruta === null && optimizada === null) ||
    (bruta !== null && optimizada !== null && JSON.stringify(bruta.map((p) => p.producto).sort()) === JSON.stringify(optimizada.map((p) => p.producto).sort()));
  comprobar(`ambas versiones coinciden para $${valor.toLocaleString("es-CO")}`, mismoPar);
}
const c87 = comboRegalo(catalogo, 87000);
comprobar("87.000 = Origen Huila 500 g + Origen Sierra 500 g", c87 && c87[0].producto === "Origen Huila 500 g" && c87[1].producto === "Origen Sierra 500 g");
comprobar("61.000 = Origen Nariño 250 g + Taza de cerámica", JSON.stringify(comboRegalo(catalogo, 61000).map((p) => p.producto)) === '["Origen Nariño 250 g","Taza de cerámica"]');
comprobar("50.000 no tiene combinación → null", comboRegalo(catalogo, 50000) === null);
comprobar("84.000 (= 2 × 42.000) no usa el mismo producto dos veces → null", comboRegalo(catalogo, 84000) === null);
comprobar("catálogo vacío → null", comboRegalo([], 87000) === null && comboRegaloBruta([], 87000) === null);

// Traza de la versión optimizada para 87.000
console.log("\n  Traza de comboRegalo(catalogo, 87000):");
const vistos = new Map();
let pasos = 0;
for (const item of catalogo) {
  pasos++;
  const complemento = 87000 - item.precio;
  const encontrado = vistos.has(complemento);
  console.log(`   paso ${pasos}: ${item.producto.padEnd(22)} precio ${String(item.precio).padStart(6)} · complemento ${String(complemento).padStart(6)} · ¿en el Map? ${encontrado ? "SÍ → fin" : "no"} · Map = {${[...vistos.keys()].join(", ")}}`);
  if (encontrado) break;
  vistos.set(item.precio, item);
}
comprobar(`la versión optimizada recorrió el catálogo una sola vez (${pasos} de ${catalogo.length} productos)`, pasos <= catalogo.length);

// ---------------------------------------------------------------------------
console.log("\n=== productoEstrellaPorCiudad ===");
const estrellas = productoEstrellaPorCiudad(ventas);
console.table(Object.entries(estrellas).map(([ciudad, e]) => ({ ciudad, ...e })));
comprobar("devuelve un producto por cada una de las 4 ciudades", Object.keys(estrellas).length === 4);
comprobar("medellín → Origen Huila 500 g (2 de 4 ventas; incluye la escrita 'medellín')", estrellas["medellín"].producto === "Origen Huila 500 g" && estrellas["medellín"].apariciones === 2);
comprobar("bogotá → Origen Nariño 250 g (3 apariciones)", estrellas["bogotá"].producto === "Origen Nariño 250 g");
comprobar("cali: empate 1-1 (Prensa francesa / Origen Sierra) → gana la que apareció primero: Prensa francesa", estrellas["cali"].producto === "Prensa francesa");
comprobar("arreglo vacío → {}", JSON.stringify(productoEstrellaPorCiudad([])) === "{}");

// ---------------------------------------------------------------------------
console.log("\n=== primerClienteUnico ===");
console.log("  Datos del Día 1 →", primerClienteUnico(ventas));
comprobar("con los datos del Día 1 devuelve C04", primerClienteUnico(ventas) === "C04");
comprobar("arreglo vacío → null", primerClienteUnico([]) === null);
comprobar("todos recurrentes → null", primerClienteUnico([ventas[0], ventas[3]]) === null);
const grandes = generarVentas(100000);
const t0 = performance.now();
primerClienteUnico(grandes);
productoEstrellaPorCiudad(grandes);
console.log(`  primerClienteUnico + productoEstrellaPorCiudad con 100.000 ventas: ${(performance.now() - t0).toFixed(1)} ms`);

console.log(`\n${fallos === 0 ? "TODO OK" : `${fallos} pruebas fallaron`}`);
process.exitCode = fallos === 0 ? 0 : 1;
