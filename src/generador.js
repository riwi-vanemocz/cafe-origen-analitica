/**
 * Generador de historiales de ventas de prueba (MiniReto 5).
 * Produce n ventas válidas con la misma estructura de src/datos.js.
 */

// Listas fijas: productos con su precio y ciudades.
const PRODUCTOS = [
  { producto: "Origen Huila 500 g", precio: 42000 },
  { producto: "Origen Nariño 250 g", precio: 26000 },
  { producto: "Origen Sierra 500 g", precio: 45000 },
  { producto: "Prensa francesa", precio: 95000 },
  { producto: "Molino manual", precio: 120000 },
];
const CIUDADES = ["Medellín", "Bogotá", "Cali", "Pereira", "Barranquilla", "Bucaramanga"];

/** Entero al azar entre min y max (ambos incluidos). */
function enteroAlAzar(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Elemento al azar de un arreglo. */
function elegir(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

/**
 * Genera un arreglo de n ventas con valores al azar.
 * - cliente: entre 1 y n/3 clientes distintos (C01, C02, ... con relleno de ceros), así hay clientes recurrentes.
 * - producto y precio: de la lista fija.
 * - ciudad: de la lista fija.
 * - cantidad: entre 1 y 5 (todas las ventas son válidas).
 * - fecha: un día de septiembre de 2026.
 * @param {number} n - Cantidad de ventas a generar.
 * @returns {Array<Object>}
 */
function generarVentas(n) {
  const totalClientes = Math.max(1, Math.floor(n / 3));
  const digitos = Math.max(2, String(totalClientes).length);
  const ventas = [];
  for (let i = 1; i <= n; i++) {
    const { producto, precio } = elegir(PRODUCTOS);
    const dia = String(enteroAlAzar(1, 30)).padStart(2, "0");
    ventas.push({
      id: i,
      fecha: `2026-09-${dia}`,
      cliente: "C" + String(enteroAlAzar(1, totalClientes)).padStart(digitos, "0"),
      producto,
      ciudad: elegir(CIUDADES),
      cantidad: enteroAlAzar(1, 5),
      precio,
    });
  }
  return ventas;
}

/**
 * Genera n totales diarios al azar (en miles de pesos), para probar la ventana deslizante.
 * @param {number} n
 * @returns {number[]}
 */
function generarDias(n) {
  const dias = [];
  for (let i = 0; i < n; i++) dias.push(enteroAlAzar(200, 800));
  return dias;
}

module.exports = { generarVentas, generarDias, PRODUCTOS, CIUDADES };
