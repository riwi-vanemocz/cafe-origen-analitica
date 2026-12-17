/**
 * Diagnóstico de clientesRecurrentes (MiniReto 6).
 * 1. Verifica el resultado con los 12 datos del Día 1.
 * 2. Cuenta comparaciones con 5 ventas y con n ventas.
 * 3. Mide el tiempo con console.time / console.timeEnd para n = 1.000 ... 16.000.
 * 4. Estima 100.000 y 1.000.000 a partir de las mediciones y ejecuta 100.000
 *    solo si la estimación es menor a dos minutos.
 * Ejecutar: node src/medirRecurrentes.js
 */
const { performance } = require("node:perf_hooks");
const { ventas } = require("./datos");
const { clientesRecurrentes } = require("./analitica");
const { generarVentas } = require("./generador");

// 1. Corrección con los datos del Día 1
const dia1 = clientesRecurrentes(ventas);
console.log("Datos del Día 1 →", dia1, JSON.stringify(dia1) === '["C01","C02","C03"]' ? "OK" : "DIFERENTE");

// 2. Conteo de comparaciones (copia instrumentada de la función original)
function clientesRecurrentesContado(lista, contador) {
  const recurrentes = [];
  for (let i = 0; i < lista.length; i++) {
    for (let j = i + 1; j < lista.length; j++) {
      contador.comparaciones++;
      if (lista[i].cliente === lista[j].cliente) {
        contador.includes++;
        contador.pasosIncludes += recurrentes.length; // includes recorre el arreglo
        if (!recurrentes.includes(lista[i].cliente)) recurrentes.push(lista[i].cliente);
      }
    }
  }
  return recurrentes;
}
const cinco = ventas.slice(0, 5);
const c5 = { comparaciones: 0, includes: 0, pasosIncludes: 0 };
clientesRecurrentesContado(cinco, c5);
console.log(`Con 5 ventas (${cinco.map((v) => v.cliente).join(", ")}): ${c5.comparaciones} comparaciones; fórmula n(n-1)/2 = ${(5 * 4) / 2}`);

const conteo = [];
for (const n of [1000, 2000, 4000]) {
  const c = { comparaciones: 0, includes: 0, pasosIncludes: 0 };
  clientesRecurrentesContado(generarVentas(n), c);
  conteo.push({
    n,
    comparaciones: c.comparaciones,
    "n(n-1)/2": (n * (n - 1)) / 2,
    "llamadas a includes": c.includes,
    "pasos dentro de includes": c.pasosIncludes,
  });
}
console.table(conteo);

// 3. Tiempos con console.time / console.timeEnd
const TAMANOS = [1000, 2000, 4000, 8000, 16000];
const tiempos = [];
for (const n of TAMANOS) {
  const datos = generarVentas(n);
  const etiqueta = `clientesRecurrentes n=${n}`;
  const inicio = performance.now();
  console.time(etiqueta);
  clientesRecurrentes(datos);
  console.timeEnd(etiqueta);
  tiempos.push({ n, ms: performance.now() - inicio });
}

const tabla = tiempos.map((t, i) => ({
  n: t.n.toLocaleString("es-CO"),
  "tiempo (ms)": t.ms.toFixed(1),
  "factor vs. anterior": i === 0 ? "—" : `×${(t.ms / tiempos[i - 1].ms).toFixed(2)}`,
}));
console.table(tabla);

// 4. Estimación: con O(n²), tiempo ≈ c · n². Se calcula c con la medición más grande.
const ultima = tiempos[tiempos.length - 1];
const c = ultima.ms / (ultima.n * ultima.n);
const estimar = (n) => c * n * n;
const formato = (ms) => (ms < 60000 ? `${(ms / 1000).toFixed(1)} s` : `${(ms / 60000).toFixed(1)} min`);
const est100k = estimar(100000);
const est1M = estimar(1000000);
console.log(`\nConstante c = ${ultima.ms.toFixed(1)} ms / ${ultima.n}² = ${c.toExponential(3)} ms`);
console.log(`Estimación 100.000 ventas  : ${formato(est100k)}  (= ${ultima.ms.toFixed(1)} ms × (100.000/${ultima.n})²)`);
console.log(`Estimación 1.000.000 ventas: ${formato(est1M)}  (= ${(est1M / 3600000).toFixed(1)} horas)`);

if (est100k < 120000) {
  const datos = generarVentas(100000);
  const inicio = performance.now();
  console.time("clientesRecurrentes n=100000");
  clientesRecurrentes(datos);
  console.timeEnd("clientesRecurrentes n=100000");
  const real = performance.now() - inicio;
  console.log(`Real 100.000: ${formato(real)} (estimado ${formato(est100k)}, error ${(((real - est100k) / est100k) * 100).toFixed(0)} %)`);
} else {
  console.log("La estimación para 100.000 supera dos minutos: no se ejecuta.");
}
