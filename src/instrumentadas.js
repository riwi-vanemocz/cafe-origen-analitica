/**
 * Versiones instrumentadas de funciones del motor (MiniReto 5).
 * Cada una recibe un objeto `contador` ({ ops: 0 }) y le suma 1 cada vez que
 * visita un elemento o hace una comparación. Como el objeto se pasa por
 * referencia, quien llama ve el total al terminar.
 * La lógica es idéntica a la de src/analitica.js.
 */
const { valorVenta, normalizarCiudad } = require("./analitica");

/** totalVendido instrumentada: por elemento 1 visita + 1 comparación (cantidad > 0). */
function totalVendidoContado(ventas, contador) {
  let total = 0;
  for (const venta of ventas) {
    contador.ops++; // visita
    contador.ops++; // comparación cantidad > 0
    if (venta.cantidad > 0) {
      total += valorVenta(venta);
    }
  }
  return total;
}

/** ventaMayor instrumentada: por elemento 1 visita + 1 comparación de validez + 1 comparación con el candidato. */
function ventaMayorContado(ventas, contador) {
  let mayor = null;
  for (const venta of ventas) {
    contador.ops++; // visita
    contador.ops++; // comparación cantidad > 0
    if (venta.cantidad > 0) {
      contador.ops++; // comparación con el candidato
      if (mayor === null || valorVenta(venta) > valorVenta(mayor)) {
        mayor = venta;
      }
    }
  }
  return mayor;
}

/** totalPorCiudad instrumentada: por elemento 1 visita + 1 comparación de validez + 1 búsqueda/comparación de la clave. */
function totalPorCiudadContado(ventas, contador) {
  const diccionario = {};
  for (const venta of ventas) {
    contador.ops++; // visita
    contador.ops++; // comparación cantidad > 0
    if (venta.cantidad > 0) {
      const ciudad = normalizarCiudad(venta.ciudad);
      contador.ops++; // ¿la clave ya existe en el diccionario?
      diccionario[ciudad] = (diccionario[ciudad] || 0) + valorVenta(venta);
    }
  }
  return diccionario;
}

/** primeraVenta: complejidad constante. Un solo acceso por índice, sin importar n. */
function primeraVenta(ventas) {
  return ventas.length > 0 ? ventas[0] : null;
}

function primeraVentaContado(ventas, contador) {
  contador.ops++; // una comparación (¿hay ventas?) y un acceso por índice
  return primeraVenta(ventas);
}

module.exports = {
  totalVendidoContado,
  ventaMayorContado,
  totalPorCiudadContado,
  primeraVenta,
  primeraVentaContado,
};
