# ☕ Café Origen — Motor de analítica de ventas (v0.1)

Motor en JavaScript (Node.js) que responde preguntas de negocio sobre el historial de ventas de **Café Origen**, una tostadora de café de especialidad de Medellín. Las ventas se representan como un arreglo de objetos y se analizan con recorridos, filtros, transformaciones, acumulaciones y agrupaciones. No usa librerías externas.

## Cómo ejecutarlo

Requisito: [Node.js](https://nodejs.org) en versión LTS (no hay dependencias que instalar).

```bash
git clone https://github.com/riwi-vanemocz/cafe-origen-analitica.git
cd cafe-origen-analitica
node src/reporte.js
```

| Comando | Qué muestra |
| :--- | :--- |
| `node src/reporte.js` | Reporte de negocio completo |
| `node src/explorar.js` | Exploración de la muestra (registros, primero, último, tabla) |
| `node src/pruebas.js` | Indicadores con arreglo completo, de un elemento y vacío |
| `node src/verificar.js` | Comprueba que cada versión con ciclo y con métodos da lo mismo |
| `node src/depuracion.js` | Reproduce y comprueba la corrección de los errores reportados |

## Preguntas que responde

- ¿Cuánto se vendió en total y cuántas unidades salieron?
- ¿Cuál fue la venta más grande y cuánto gasta un cliente en promedio por compra (ticket promedio)?
- ¿Cuánto se vendió en cada ciudad?
- ¿Cuántas unidades se vendieron de cada producto?
- ¿Cuáles son los 3 productos que más dinero generaron?
- ¿Cómo fue un día concreto (y qué pasa si ese día no hubo ventas)?

## Reglas de los datos

- `src/datos.js` se respeta tal como llegó. La limpieza se hace en las funciones.
- Una venta es válida solo si `cantidad > 0`.
- Las ciudades se comparan con `trim().toLowerCase()` ("Medellín" = "medellín" = "Medellín ").
- Ninguna función modifica el arreglo original.

## Estructura

```text
.
├── README.md
├── bitacora.md          # Diccionario de datos, casos borde, pseudocódigo, trazas y depuración
├── patrones/            # Guías de consulta con ejemplos ejecutables
└── src/
    ├── datos.js         # Muestra de 12 ventas de septiembre (no se modifica)
    ├── analitica.js     # Funciones del motor
    ├── explorar.js      # Exploración inicial
    ├── pruebas.js       # Pruebas con arreglo completo, un elemento y vacío
    ├── verificar.js     # Ciclo vs. método: OK / DIFERENTE
    ├── depuracion.js    # Reproducción de errores reportados
    └── reporte.js       # Reporte de negocio por consola
```
