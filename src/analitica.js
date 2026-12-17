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
// MINIRRETO 3: Métodos de arreglo (.filter, .map, .reduce, .sort, .slice)
// Cada versión "M" debe dar exactamente el mismo resultado que su versión con
// ciclo (se demuestra en src/verificar.js).
// ============================================================================

/**
 * Nuevo arreglo solo con las ventas cuya cantidad es mayor a 0.
 * @param {Array} ventas
 * @returns {Array}
 */
function ventasValidas(ventas) {
  return ventas.filter((venta) => venta.cantidad > 0);
}

/** totalVendido con métodos: filtra válidas -> transforma a valor -> suma. */
function totalVendidoM(ventas) {
  return ventasValidas(ventas)
    .map((venta) => valorVenta(venta))
    .reduce((total, valor) => total + valor, 0);
}

/** unidadesVendidas con métodos: filtra válidas -> suma cantidades. */
function unidadesVendidasM(ventas) {
  return ventasValidas(ventas).reduce((total, venta) => total + venta.cantidad, 0);
}

/** ventasPorCiudad con métodos: filtra válidas de la ciudad -> suma valores. */
function ventasPorCiudadM(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  return ventasValidas(ventas)
    .filter((venta) => normalizarCiudad(venta.ciudad) === buscada)
    .reduce((total, venta) => total + valorVenta(venta), 0);
}

/**
 * Transforma cada venta válida en { id, producto, ciudad, total },
 * con la ciudad normalizada en minúsculas.
 * @param {Array} ventas
 * @returns {Array}
 */
function resumenVentas(ventas) {
  return ventasValidas(ventas).map((venta) => ({
    id: venta.id,
    producto: venta.producto,
    ciudad: normalizarCiudad(venta.ciudad),
    total: valorVenta(venta),
  }));
}

/**
 * Diccionario { ciudadNormalizada: totalVendido }.
 * "Bogotá", "bogotá" y "Bogotá " caen en la misma clave "bogotá".
 * @param {Array} ventas
 * @returns {Object}
 */
function totalPorCiudad(ventas) {
  return ventasValidas(ventas).reduce((diccionario, venta) => {
    const ciudad = normalizarCiudad(venta.ciudad);
    diccionario[ciudad] = (diccionario[ciudad] || 0) + valorVenta(venta);
    return diccionario;
  }, {});
}

/**
 * Diccionario { producto: unidadesVendidas }.
 * @param {Array} ventas
 * @returns {Object}
 */
function unidadesPorProducto(ventas) {
  return ventasValidas(ventas).reduce((diccionario, venta) => {
    diccionario[venta.producto] = (diccionario[venta.producto] || 0) + venta.cantidad;
    return diccionario;
  }, {});
}

/**
 * Diccionario { producto: dineroVendido }.
 * @param {Array} ventas
 * @returns {Object}
 */
function valorPorProducto(ventas) {
  return ventasValidas(ventas).reduce((diccionario, venta) => {
    diccionario[venta.producto] = (diccionario[venta.producto] || 0) + valorVenta(venta);
    return diccionario;
  }, {});
}

/**
 * Ranking de productos por unidades: [[producto, unidades], ...] de mayor a menor.
 * @param {Array} ventas
 * @returns {Array<[string, number]>}
 */
function rankingPorUnidades(ventas) {
  return [...Object.entries(unidadesPorProducto(ventas))].sort((a, b) => b[1] - a[1]);
}

/**
 * Nombres de los k productos que más dinero generaron, de mayor a menor.
 * Receta Top K: reduce -> Object.entries -> copia + sort -> slice -> map.
 * No modifica `ventas`: se ordena una copia de las entradas del diccionario.
 * @param {Array} ventas
 * @param {number} k
 * @returns {Array<string>}
 */
function topProductosPorValor(ventas, k) {
  return [...Object.entries(valorPorProducto(ventas))]
    .sort((a, b) => b[1] - a[1])
    .slice(0, k)
    .map(([producto]) => producto);
}

// ============================================================================
// MINIRRETO 4: Reporte v0.1
// ============================================================================

/**
 * Ventas registradas en una fecha ("AAAA-MM-DD"). Devuelve un arreglo nuevo;
 * si el día no tuvo ventas devuelve [] (y los indicadores sobre [] dan 0 / null).
 * @param {Array} ventas
 * @param {string} fecha
 * @returns {Array}
 */
function ventasDelDia(ventas, fecha) {
  return ventas.filter((venta) => venta.fecha === fecha.trim());
}

/**
 * Resumen de indicadores de un día. Nunca devuelve NaN: con un día sin ventas
 * todos los valores quedan en 0 y la venta mayor en null.
 * @param {Array} ventas
 * @param {string} fecha
 * @returns {{fecha: string, ventas: number, total: number, unidades: number, ticket: number, mayor: Object|null}}
 */
function resumenDelDia(ventas, fecha) {
  const delDia = ventasDelDia(ventas, fecha);
  return {
    fecha,
    ventas: ventasValidas(delDia).length,
    total: totalVendido(delDia),
    unidades: unidadesVendidas(delDia),
    ticket: ticketPromedio(delDia),
    mayor: ventaMayor(delDia),
  };
}

// ============================================================================
// MINIRRETO 6: Clientes recurrentes (versión original del compañero)
// ============================================================================

/**
 * Clientes que compraron más de una vez. Versión ORIGINAL con ciclos anidados.
 * Complejidad: O(n²) — compara cada venta con todas las siguientes, y además
 * `recurrentes.includes` recorre el arreglo de resultados (costo oculto).
 * Se conserva como línea base para medir; ver clientesRecurrentesSet (MiniReto 9).
 * @param {Array} ventas
 * @returns {string[]} Clientes en el orden en que se detectan.
 */
function clientesRecurrentes(ventas) {
  const recurrentes = [];
  for (let i = 0; i < ventas.length; i++) {
    for (let j = i + 1; j < ventas.length; j++) {
      if (ventas[i].cliente === ventas[j].cliente && !recurrentes.includes(ventas[i].cliente)) {
        recurrentes.push(ventas[i].cliente);
      }
    }
  }
  return recurrentes;
}

// ============================================================================
// MINIRRETO 7: Tiempo, memoria y cadenas de métodos
// ============================================================================

/**
 * Total vendido en una ciudad con una CADENA de métodos:
 * map (normaliza) -> filter (válidas de la ciudad) -> map (valor) -> reduce (suma).
 * Tiempo O(n): hasta 4 recorridos. Espacio O(n): crea 3 arreglos intermedios
 * (y n objetos copiados en el primer map).
 * @param {Array} ventas
 * @param {string} ciudad
 * @returns {number}
 */
function totalCiudadCadena(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  return ventas
    .map((venta) => ({ ...venta, ciudad: normalizarCiudad(venta.ciudad) }))
    .filter((venta) => venta.cantidad > 0 && venta.ciudad === buscada)
    .map((venta) => valorVenta(venta))
    .reduce((total, valor) => total + valor, 0);
}

/**
 * Total vendido en una ciudad con UN SOLO recorrido y sin arreglos intermedios.
 * Tiempo O(n), espacio O(1).
 * @param {Array} ventas
 * @param {string} ciudad
 * @returns {number}
 */
function totalCiudadUnaPasada(ventas, ciudad) {
  const buscada = normalizarCiudad(ciudad);
  let total = 0;
  for (const venta of ventas) {
    if (venta.cantidad > 0 && normalizarCiudad(venta.ciudad) === buscada) {
      total += venta.cantidad * venta.precio;
    }
  }
  return total;
}

/**
 * Versión que queda en el motor (decisión del MiniReto 7): una pasada.
 * Misma legibilidad razonable con un ciclo corto, y memoria constante.
 */
const totalCiudad = totalCiudadUnaPasada;

// ============================================================================
// MINIRRETO 9: Clientes recurrentes en tiempo lineal (Set y Map)
// ============================================================================

/**
 * Clientes que compraron más de una vez, con dos Set.
 * `vistos` guarda los clientes ya leídos; si un cliente ya estaba, va a `recurrentes`.
 * `has` y `add` son O(1) promedio -> un solo recorrido.
 * Tiempo O(n), espacio O(u) (u = clientes distintos, u ≤ n).
 * El orden del resultado es el de la SEGUNDA compra de cada cliente.
 * @param {Array} ventas
 * @returns {string[]}
 */
function clientesRecurrentesSet(ventas) {
  const vistos = new Set();
  const recurrentes = new Set();
  for (const venta of ventas) {
    if (vistos.has(venta.cliente)) {
      recurrentes.add(venta.cliente); // si ya estaba, Set no lo duplica
    } else {
      vistos.add(venta.cliente);
    }
  }
  return [...recurrentes];
}

/**
 * Conteo de compras por cliente: Map cliente -> número de compras (registros).
 * Tiempo O(n), espacio O(u).
 * @param {Array} ventas
 * @returns {Map<string, number>}
 */
function comprasPorCliente(ventas) {
  const conteo = new Map();
  for (const venta of ventas) {
    conteo.set(venta.cliente, (conteo.get(venta.cliente) || 0) + 1);
  }
  return conteo;
}

/**
 * Clientes recurrentes obtenidos del Map de comprasPorCliente (conteo > 1).
 * Tiempo O(n + u) = O(n), espacio O(u).
 * El orden es el de la PRIMERA compra de cada cliente (orden de inserción del Map).
 * @param {Array} ventas
 * @returns {string[]}
 */
function clientesRecurrentesMap(ventas) {
  const recurrentes = [];
  for (const [cliente, compras] of comprasPorCliente(ventas)) {
    if (compras > 1) recurrentes.push(cliente);
  }
  return recurrentes;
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
  totalVendidoM,
  unidadesVendidasM,
  ventasPorCiudadM,
  resumenVentas,
  totalPorCiudad,
  unidadesPorProducto,
  valorPorProducto,
  rankingPorUnidades,
  topProductosPorValor,
  // MiniReto 4
  ventasDelDia,
  resumenDelDia,
  // MiniReto 6
  clientesRecurrentes,
  // MiniReto 7
  totalCiudadCadena,
  totalCiudadUnaPasada,
  totalCiudad,
  // MiniReto 9
  clientesRecurrentesSet,
  comprasPorCliente,
  clientesRecurrentesMap,
};
