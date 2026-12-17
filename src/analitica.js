/**
 * Motor de analítica - Café Origen
 *
 * Reglas del motor:
 * - Todas las funciones reciben los datos como parámetro (no usan variables globales).
 * - Ninguna función modifica (muta) el arreglo `ventas` ni sus objetos.
 * - Una venta es VÁLIDA solo si `cantidad > 0` (ver bitácora, hallazgo 1).
 * - Las ciudades se comparan normalizadas con `.trim().toLowerCase()` (hallazgo 2).
 */

// ============================================================================
// UTILIDADES
// ============================================================================

/**
 * Calcula el valor total de una venta individual (cantidad * precio).
 * @param {Object} venta - Objeto que representa una venta.
 * @returns {number} Valor monetario de la venta.
 */
function valorVenta(venta) {
  let valordeVenta = venta.cantidad * venta.precio;
  return valordeVenta;
}

/**
 * Normaliza el nombre de una ciudad: sin espacios sobrantes y en minúsculas.
 * @param {string} ciudad
 * @returns {string}
 */
function normalizarCiudad(ciudad) {
  return ciudad.trim().toLowerCase();
}

// ============================================================================
// MINIRRETO 2: Indicadores básicos con ciclos manuales (for ... of)
// Requisito: NO usar .filter(), .map() ni .reduce().
// ============================================================================

/**
 * Suma el valor de todas las ventas válidas (cantidad > 0).
 * Patrón: acumulador. Arreglo vacío -> 0.
 * @param {Array} ventas
 * @returns {number} Dinero total vendido.
 */
function totalVendido(ventas) {
  let total = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
    }
  }
  return total;
}

/**
 * Suma las unidades de las ventas válidas (cantidad > 0).
 * Patrón: acumulador. Arreglo vacío -> 0.
 * @param {Array} ventas
 * @returns {number} Total de unidades vendidas.
 */
function unidadesVendidas(ventas) {
  let totalUni = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      totalUni += venta.cantidad;
    }
  }
  return totalUni;
}

/**
 * Devuelve el registro COMPLETO de la venta con mayor valor (cantidad * precio).
 * Patrón: extremo (máximo) con candidato inicial en null.
 * Arreglo vacío (o sin ventas válidas) -> null, porque no existe ningún registro que devolver.
 * En empate se conserva la primera venta encontrada.
 * @param {Array} ventas
 * @returns {Object|null}
 */
function ventaMayor(ventas) {
  let mayor = null;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
        mayor = venta;
      }
    }
  }
  return mayor;
}

/**
 * Ticket promedio: total vendido dividido entre la cantidad de ventas válidas.
 * Patrón: acumulador + contador. Si no hay ventas válidas devuelve 0 (nunca NaN).
 * @param {Array} ventas
 * @returns {number}
 */
function ticketPromedio(ventas) {
  let total = 0;
  let cantidadValidas = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
      cantidadValidas++;
    }
  }
  if (cantidadValidas === 0) {
    return 0;
  }
  return total / cantidadValidas;
}

/**
 * Total vendido (dinero) en una ciudad. Ignora mayúsculas y espacios sobrantes.
 * Patrón: filtro + acumulador. Arreglo vacío o ciudad sin ventas -> 0.
 * @param {Array} ventas
 * @param {string} ciudad
 * @returns {number}
 */
function ventasPorCiudad(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0 && normalizarCiudad(venta.ciudad) === buscada) {
      total += valorVenta(venta);
    }
  }
  return total;
}

/**
 * Devuelve un NUEVO arreglo con las ventas válidas de una ciudad.
 * Ignora mayúsculas y espacios sobrantes. Arreglo vacío -> [].
 * Patrón: filtro manual (push a un arreglo nuevo).
 * @param {Array} ventas
 * @param {string} ciudad
 * @returns {Array}
 */
function ventasDeCiudad(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  const resultado = [];
  for (const venta of ventas) {
    if (venta.cantidad > 0 && normalizarCiudad(venta.ciudad) === buscada) {
      resultado.push(venta);
    }
  }
  return resultado;
}

// ============================================================================
// MINIRRETO 3: Métodos de arreglo (.filter, .map, .reduce, .sort) y Top K
// ============================================================================

function ventasValidas(ventas) {
  // Pendiente (MiniReto 3)
}

function resumenVentas(ventas) {
  // Pendiente (MiniReto 3)
}

function totalPorCiudad(ventas) {
  // Pendiente (MiniReto 3)
}

function unidadesPorProducto(ventas) {
  // Pendiente (MiniReto 3)
}

function topProductosPorValor(ventas, k) {
  // Pendiente (MiniReto 3)
}

module.exports = {
  // Utilidades
  valorVenta,
  normalizarCiudad,
  // MiniReto 2 (nombres del enunciado)
  totalVendido,
  unidadesVendidas,
  ventaMayor,
  ticketPromedio,
  ventasPorCiudad,
  ventasDeCiudad,
  // Alias con los nombres de la plantilla (README original / reporte.js)
  totalUnidades: unidadesVendidas,
  ventaMayorValor: ventaMayor,
  promedioPorVenta: ticketPromedio,
  // MiniReto 3
  ventasValidas,
  resumenVentas,
  totalPorCiudad,
  unidadesPorProducto,
  topProductosPorValor,
};
