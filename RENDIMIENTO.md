# Informe de rendimiento — Motor de analítica Café Origen v0.2

Documento técnico del rendimiento del motor que se conectará al marketplace. Toda cifra proviene de mediciones reproducibles con los scripts del repositorio.

**Entorno de medición**: Node.js v26.13.1, macOS, un solo proceso. Datos de prueba creados con `generarVentas(n)` (`src/generador.js`).

**Notación**: n = número de ventas; c = ciudades distintas (6 en los datos de prueba); p = productos distintos (5); r = clientes recurrentes; k = tamaño del Top. Espacio = memoria **adicional** a la entrada.

**Cómo reproducir**

| Script | Qué mide |
| :--- | :--- |
| `node src/medir.js` | Operaciones (visitas + comparaciones) con n = 100 … 100.000 |
| `node src/medirRecurrentes.js` | Comparaciones y tiempos de `clientesRecurrentes` con n = 1.000 … 100.000 |
| `node src/compararCiudad.js` | Cadena de métodos vs. una pasada (10.000 ventas) |
| `node src/medirMotor.js` | Tiempo de cada función con 10.000 ventas y proyección a 1.000.000 |

---

## 1. Tabla de funciones

Tiempos: promedio de varias repeticiones con 10.000 ventas (`node src/medirMotor.js`). Las funciones por debajo de 0,05 ms están en el límite de resolución del reloj. Operaciones: conteo exacto con `src/medir.js`.

| Función | Qué hace | Tiempo | Espacio | Justificación (código) | Medido con 10.000 ventas |
| :--- | :--- | :---: | :---: | :--- | :--- |
| `primeraVenta` | Devuelve la primera venta | O(1) | O(1) | Acceso directo `ventas[0]`, sin ciclo | 1 operación; 0,0007 ms |
| `valorVenta` | cantidad × precio de una venta | O(1) | O(1) | Una multiplicación | 0,0001 ms |
| `normalizarCiudad` | `trim().toLowerCase()` | O(1) | O(1) | Depende del largo del nombre, no de n | — |
| `totalVendido` | Dinero total de las ventas válidas | O(n) | O(1) | Un `for...of`; dentro solo comparar y sumar | **20.000 ops**; 0,02 ms |
| `unidadesVendidas` | Unidades de las ventas válidas | O(n) | O(1) | Un `for...of` con acumulador | 0,012 ms |
| `ventaMayor` | Registro de la venta de mayor valor | O(n) | O(1) | Un `for...of`; guarda solo una referencia al candidato | **30.000 ops**; 0,022 ms |
| `ticketPromedio` | Total / ventas válidas (0 si no hay) | O(n) | O(1) | Un recorrido con acumulador y contador | 0,018 ms |
| `ventasPorCiudad` | Dinero vendido en una ciudad | O(n) | O(1) | Un recorrido; normaliza y compara cada venta | 0,21 ms |
| `ventasDeCiudad` | Arreglo de ventas válidas de una ciudad | O(n) | O(n) | Un recorrido; el resultado puede tener n elementos | 0,205 ms |
| `ventasValidas` | `filter(cantidad > 0)` | O(n) | O(n) | `filter` visita todo y crea un arreglo nuevo | 0,10 ms |
| `totalVendidoM` | `filter → map → reduce` | O(n) | O(n) | 3 recorridos (O(3n) = O(n)); 2 arreglos intermedios | 0,249 ms |
| `unidadesVendidasM` | `filter → reduce` | O(n) | O(n) | 2 recorridos; 1 arreglo intermedio | 0,174 ms |
| `ventasPorCiudadM` | `filter → filter → reduce` | O(n) | O(n) | Hasta 3 recorridos; 2 arreglos intermedios | 0,383 ms |
| `resumenVentas` | `{ id, producto, ciudad, total }` por venta válida | O(n) | O(n) | `filter` + `map`; crea un objeto por venta | 0,398 ms |
| `totalPorCiudad` | Diccionario ciudad → dinero | O(n) | O(n)* | `ventasValidas` (O(n)) + `reduce` con acceso a clave O(1) promedio. *El diccionario solo es O(c), pero el `filter` previo copia hasta n ventas | **30.000 ops** (instrumentada); 0,72 ms |
| `unidadesPorProducto` | Diccionario producto → unidades | O(n) | O(n)* | Igual que `totalPorCiudad`; diccionario O(p) | 0,384 ms |
| `valorPorProducto` | Diccionario producto → dinero | O(n) | O(n)* | Igual que `totalPorCiudad` | ≈ 0,38 ms |
| `rankingPorUnidades` | Productos ordenados por unidades | O(n + p log p) | O(n + p) | Diccionario O(n) + ordenar p entradas | ≈ 0,39 ms |
| `topProductosPorValor` | Nombres de los k productos de más dinero | O(n + p log p) | O(n + p) | Diccionario O(n) + `Object.entries` O(p) + copia y `sort` O(p log p) + `slice` O(k). Con p pequeño domina O(n); si cada venta fuera de un producto distinto (p = n) sería O(n log n) | 0,389 ms |
| `ventasDelDia` | Ventas de una fecha | O(n) | O(n) | `filter` sobre todas las ventas | 0,145 ms |
| `resumenDelDia` | Indicadores de un día | O(n) | O(n) | `ventasDelDia` O(n) + indicadores O(d) sobre las d ventas del día | 0,151 ms |
| `totalCiudadCadena` | Total de una ciudad con `map → filter → map → reduce` | O(n) | O(n) | 4 recorridos (O(4n) = O(n)); 3 arreglos intermedios + n objetos copiados | 23.378 visitas; 0,585 ms |
| `totalCiudadUnaPasada` (= `totalCiudad`) | Total de una ciudad en un recorrido | O(n) | O(1) | Un `for...of`; solo la variable `total` | 10.000 visitas; 0,212 ms |
| **`clientesRecurrentes`** (original) | Clientes que compraron más de una vez | **O(n²)** | O(r) | Doble ciclo anidado: n(n−1)/2 comparaciones + `includes` que recorre los recurrentes | **49.995.000 comparaciones**; **297 ms** |

---

## 2. Proyección a 1.000.000 de ventas

Método: se toma el tiempo medido y se multiplica según la clase.
- **O(1)**: no cambia.
- **O(n)**: × (1.000.000 / 10.000) = **×100**.
- **O(n²)**: × (1.000.000 / 10.000)² = **×10.000**.

| Función | Medido (10.000) | Proyección 1.000.000 | Comprobación real con 1.000.000 |
| :--- | ---: | ---: | ---: |
| `primeraVenta`, `valorVenta` | < 0,001 ms | < 0,001 ms | — |
| `totalVendido` | 0,02 ms | ≈ 2 ms | 6,2 ms |
| `ventaMayor` | 0,022 ms | ≈ 2,2 ms | 2,7 ms |
| `ticketPromedio`, `unidadesVendidas` | 0,012–0,018 ms | ≈ 1–2 ms | — |
| `ventasPorCiudad`, `ventasDeCiudad`, `totalCiudadUnaPasada` | ≈ 0,21 ms | ≈ 21 ms | 20,1 ms (`totalCiudadUnaPasada`) |
| `ventasValidas`, `ventasDelDia`, `resumenDelDia` | 0,10–0,15 ms | ≈ 10–15 ms | — |
| `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM` | 0,17–0,38 ms | ≈ 17–38 ms | — |
| `resumenVentas`, `unidadesPorProducto`, `topProductosPorValor` | ≈ 0,39 ms | ≈ 39–40 ms | 49,1 ms (`topProductosPorValor`) |
| `totalPorCiudad` | 0,72 ms | ≈ 72 ms | 82,4 ms |
| `totalCiudadCadena` | 0,585 ms | ≈ 58 ms | **132 ms** |
| **`clientesRecurrentes`** | 297 ms | **≈ 49,5 min** | no ejecutado; con la medición real de 100.000 (45,4 s × 100) ≈ **76 min** |

**Lectura**: todas las funciones lineales quedan por debajo de 0,15 s con un millón de ventas; el reporte completo sin clientes recurrentes tomaría menos de medio segundo. Las comprobaciones reales con 1.000.000 confirman el ×10 entre 100.000 y 1.000.000 (p. ej. `totalPorCiudad` 7,85 ms → 82,35 ms; `totalCiudadUnaPasada` 2,00 → 20,06 ms). La única excepción es `totalCiudadCadena`, que crece más de lo lineal (7,42 → 132 ms, ×18) porque crea millones de objetos temporales y el recolector de basura tiene que trabajar: la memoria también cuesta tiempo. **`clientesRecurrentes` pasaría de menos de un segundo a casi una hora**: hace inviable el reporte.

---

## 3. Riesgos

**Criterio**: se ordena por cómo crece el **tiempo** cuando crecen los datos (la clase Big O). A igual clase, se ordena por **memoria** adicional (importa porque el servidor del marketplace tiene memoria limitada) y luego por el tiempo medido.

| # | Función | Riesgo | Motivo |
| ---: | :--- | :---: | :--- |
| 1 | `clientesRecurrentes` | 🔴 **Crítico** | O(n²): duplicar las ventas cuadruplica el tiempo. 45 s con 100.000, ≈ 1 h con 1.000.000. Incumple cualquier límite razonable de respuesta |
| 2 | `totalCiudadCadena` | 🟠 Medio | O(n) en tiempo pero O(n) en memoria con 3 arreglos intermedios y n copias; con 1.000.000 ya mostró crecimiento ×18 por la recolección de basura. (Ya no se usa en el motor) |
| 3 | `topProductosPorValor`, `rankingPorUnidades` | 🟡 Bajo–medio | Incluyen un ordenamiento O(p log p). Hoy p = 5, pero si el catálogo creciera a miles de productos el `sort` empezaría a pesar; además copian las ventas válidas (O(n) de memoria) |
| 4 | `totalPorCiudad`, `unidadesPorProducto`, `valorPorProducto`, `resumenVentas`, `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM` | 🟡 Bajo | O(n) en tiempo, pero O(n) en memoria por el `filter` previo (arreglos intermedios) |
| 5 | `ventasValidas`, `ventasDeCiudad`, `ventasDelDia`, `resumenDelDia` | 🟢 Bajo | O(n); su resultado es por naturaleza un arreglo de hasta n elementos |
| 6 | `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad`, `totalCiudadUnaPasada` | 🟢 Muy bajo | O(n) en tiempo y O(1) en memoria: un recorrido y unas pocas variables |
| 7 | `primeraVenta`, `valorVenta`, `normalizarCiudad` | 🟢 Nulo | O(1) |

---

## 4. Plan de optimización (`clientesRecurrentes`)

*Solo la idea; se implementa en el Día 3.*

**¿Qué trabajo se repite?**
1. **Comparar todos contra todos.** Para cada venta i se vuelven a leer todas las ventas siguientes buscando el mismo cliente. Cada venta se lee hasta n veces: n(n−1)/2 comparaciones, la gran mayoría con resultado "no coincide".
2. **Buscar en la lista de resultados.** Cada vez que dos ventas coinciden, `recurrentes.includes(...)` recorre de nuevo la lista de recurrentes para no repetir clientes. Con 4.000 ventas fueron 3.992.041 pasos extra.
3. **Re-descubrir lo mismo.** Si C01 compró 3 veces, el algoritmo detecta "C01 se repite" 3 veces (pares 1-4, 1-11 y 4-11) y las descarta con `includes`.

**¿Qué información se podría guardar para no buscarla de nuevo?**
- **Los clientes ya vistos**, en un `Set`: al leer una venta basta preguntar `vistos.has(cliente)`, que tarda lo mismo con 10 o con 1.000.000 de clientes (O(1) promedio). Si ya estaba, el cliente es recurrente.
- **Los recurrentes**, también en un `Set`: agregar uno que ya está no lo duplica, así que desaparece el `includes`.
- Alternativa: un `Map` cliente → número de compras; al final, los clientes con conteo > 1. Además deja la frecuencia disponible para otros reportes (por ejemplo, el primer cliente que compró una sola vez).

**Resultado esperado**: un solo recorrido, O(n) en tiempo, a cambio de O(n) en memoria para el `Set`/`Map` (intercambio tiempo ↔ memoria). Con el factor medido (~0,02 ms por 10.000 ventas en funciones de un recorrido), 1.000.000 de ventas debería tomar del orden de decenas de milisegundos en vez de una hora.
