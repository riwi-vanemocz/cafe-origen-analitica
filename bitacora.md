# Bitácora de Análisis - Café Origen (v0.1 → v1.0)

> Ejecutar: `node src/reporte.js` (datos reales) o `node src/reporte.js 100000` (ventas generadas). Informe técnico en `RENDIMIENTO.md`.

# Día 1 — Resolución de problemas con arreglos

## 1. Diccionario de datos (Minirreto 1)

| Propiedad | Tipo de dato | Significado |
| :--- | :--- | :--- |
| `id` | number | identificador unico |
| `fecha` | string | fecha en la que se realizo la venta |
| `cliente` | string | codigo que identifica al cliente |
| `producto` | string | nombre y presentacion del producto |
| `ciudad` | string | ciudad donde se realizo la venta |
| `cantidad` | number | cantidad de productos vendidos |
| `precio` | number | precio del producto vendido |

---

## 2. Casos borde detectados en los datos (Minirreto 1)

### Hallazgo 1: ventas con cantidad 0
- **Descripción**: La venta `id 8` (C06, Origen Huila 500 g, Cali) tiene `cantidad: 0`. No es una venta real: puede ser un pedido cancelado o un error de captura. Si se cuenta, infla el número de ventas y baja el ticket promedio.
- **Decisión**: Una venta es **válida** solo si `cantidad > 0`. Las ventas con cantidad 0 se excluyen de totales, conteos, promedios, agrupaciones y rankings. No se borran de `datos.js`: el filtro se hace dentro de cada función.

### Hallazgo 2: la misma ciudad escrita de formas distintas
- **Descripción**: La venta `id 5` dice `"medellín"` en minúscula y las demás `"Medellín"`. Para JavaScript son textos distintos, así que al agrupar aparecerían dos Medellín. Una exportación de hojas de cálculo también puede traer espacios sobrantes (`"Bogotá "`).
- **Decisión**: Antes de comparar o agrupar, toda ciudad se normaliza con `ciudad.trim().toLowerCase()`. Las claves de los diccionarios quedan en minúscula (`medellín`, `bogotá`, `cali`, `pereira`).

### Hallazgo 3: clientes que aparecen varias veces
- **Descripción**: `C01` aparece 3 veces (ids 1, 4, 11), `C02` 2 veces (ids 2, 7) y `C03` 2 veces (ids 3, 9). A primera vista parecen registros duplicados.
- **Decisión**: **No son duplicados**: cada registro tiene un `id` distinto, fecha o producto distinto. Son compras repetidas del mismo cliente (clientes recurrentes). Se conservan todas; el identificador único de una venta es `id`, no `cliente`. Más adelante se usan para el reporte de clientes recurrentes.

### Hallazgo 4: el producto incluye la presentación
- **Descripción**: `"Origen Huila 500 g"` mezcla el nombre del café y el tamaño del empaque.
- **Decisión**: Se trata el texto completo como el nombre del producto (500 g y 1 kg son productos distintos con precio distinto). Se agrupa por el texto exacto.

---

## 3. Patrones con ciclos manuales (Minirreto 2)

### 3.1 Plan en pseudocódigo (antes de programar)

**`valorVenta(venta)`** — sin recorrido.
```
DEVOLVER venta.cantidad * venta.precio
```

**`totalVendido(ventas)`** — patrón **acumulador**.
```
total <- 0
PARA CADA venta EN ventas
    SI venta.cantidad > 0 ENTONCES total <- total + valorVenta(venta)
DEVOLVER total
```

**`unidadesVendidas(ventas)`** — patrón **acumulador**.
```
unidades <- 0
PARA CADA venta EN ventas
    SI venta.cantidad > 0 ENTONCES unidades <- unidades + venta.cantidad
DEVOLVER unidades
```

**`ventaMayor(ventas)`** — patrón **extremo (máximo)**, candidato inicial `null`.
```
mayor <- null
PARA CADA venta EN ventas
    SI venta.cantidad > 0 Y (mayor es null O valorVenta(venta) > valorVenta(mayor))
        mayor <- venta          // se guarda el registro completo, no solo el valor
DEVOLVER mayor
```

**`ticketPromedio(ventas)`** — patrón **acumulador + contador**.
```
total <- 0 ; validas <- 0
PARA CADA venta EN ventas
    SI venta.cantidad > 0 ENTONCES total <- total + valorVenta(venta) ; validas <- validas + 1
SI validas = 0 ENTONCES DEVOLVER 0      // evita 0 / 0 = NaN
DEVOLVER total / validas
```

**`ventasPorCiudad(ventas, ciudad)`** — patrón **filtro + acumulador** con normalización.
```
buscada <- normalizar(ciudad)            // trim + toLowerCase
total <- 0
PARA CADA venta EN ventas
    SI venta.cantidad > 0 Y normalizar(venta.ciudad) = buscada ENTONCES total <- total + valorVenta(venta)
DEVOLVER total
```

**`ventasDeCiudad(ventas, ciudad)`** (nombre de la plantilla) — patrón **filtro**: igual que la anterior pero hace `push` de la venta a un arreglo nuevo y devuelve el arreglo.

### 3.2 Patrón usado en cada función

| Función | Recorre | Condición | Acumula | Valor inicial | Patrón |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `totalVendido` | `ventas` | `cantidad > 0` | dinero | `0` | acumulador |
| `unidadesVendidas` (alias `totalUnidades`) | `ventas` | `cantidad > 0` | unidades | `0` | acumulador |
| `ventaMayor` (alias `ventaMayorValor`) | `ventas` | `cantidad > 0` y valor mayor al candidato | el registro candidato | `null` | extremo (máximo) |
| `ticketPromedio` (alias `promedioPorVenta`) | `ventas` | `cantidad > 0` | dinero y cantidad de ventas | `0` y `0` | acumulador + contador |
| `ventasPorCiudad` | `ventas` | válida y ciudad normalizada igual | dinero | `0` | filtro + acumulador |
| `ventasDeCiudad` | `ventas` | válida y ciudad normalizada igual | ventas (arreglo nuevo) | `[]` | filtro |

### 3.3 Decisiones con el arreglo vacío

Pruebas en `src/pruebas.js` (`node src/pruebas.js`) con el arreglo completo, un arreglo de un solo elemento (`[ventas[0]]`) y un arreglo vacío:

| Entrada | totalVendido | unidadesVendidas | ventaMayor | ticketPromedio | ventasPorCiudad("Medellín") |
| :--- | ---: | ---: | :--- | ---: | ---: |
| completo (12) | 985.000 | 21 | id 10 | 89.545,45 | 356.000 |
| un elemento | 84.000 | 2 | id 1 | 84.000 | 84.000 |
| vacío | 0 | 0 | `null` | 0 | 0 |

- Totales y unidades con `[]` devuelven **0**: no se vendió nada.
- `ventaMayor([])` devuelve **`null`**: no existe ningún registro que devolver, y `null` es fácil de comprobar en el reporte.
- `ticketPromedio([])` devuelve **0** en vez de `0 / 0 = NaN`: se revisa el contador antes de dividir.
- `ventasDeCiudad([], ...)` devuelve **`[]`**.

### 3.4 Trazas manuales

**Traza 1 — `totalVendido(ventas)`**

| id | cantidad × precio | ¿válida? | total |
| ---: | :--- | :---: | ---: |
| — | (inicio) | — | 0 |
| 1 | 2 × 42.000 = 84.000 | sí | 84.000 |
| 2 | 1 × 26.000 = 26.000 | sí | 110.000 |
| 3 | 1 × 95.000 = 95.000 | sí | 205.000 |
| 4 | 1 × 42.000 = 42.000 | sí | 247.000 |
| 5 | 3 × 45.000 = 135.000 | sí | 382.000 |
| 6 | 2 × 26.000 = 52.000 | sí | 434.000 |
| 7 | 1 × 120.000 = 120.000 | sí | 554.000 |
| 8 | 0 × 42.000 = 0 | **no** | 554.000 |
| 9 | 2 × 45.000 = 90.000 | sí | 644.000 |
| 10 | 4 × 42.000 = 168.000 | sí | 812.000 |
| 11 | 1 × 95.000 = 95.000 | sí | 907.000 |
| 12 | 3 × 26.000 = 78.000 | sí | **985.000** |

Resultado del programa: `985000`. **Coincide.**

**Traza 2 — `ventaMayor(ventas)`**

| id | valor | ¿supera al candidato? | candidato |
| ---: | ---: | :---: | :--- |
| — | — | — | `null` |
| 1 | 84.000 | sí (era null) | id 1 (84.000) |
| 2 | 26.000 | no | id 1 |
| 3 | 95.000 | sí | id 3 (95.000) |
| 4 | 42.000 | no | id 3 |
| 5 | 135.000 | sí | id 5 (135.000) |
| 6 | 52.000 | no | id 5 |
| 7 | 120.000 | no | id 5 |
| 8 | inválida | se salta | id 5 |
| 9 | 90.000 | no | id 5 |
| 10 | 168.000 | sí | **id 10 (168.000)** |
| 11 | 95.000 | no | id 10 |
| 12 | 78.000 | no | id 10 |

Resultado del programa: el registro completo `{ id: 10, cliente: "C07", producto: "Origen Huila 500 g", ciudad: "Pereira", cantidad: 4, precio: 42000 }`. **Coincide.**

**Traza 3 — `ticketPromedio(ventas)`**: total 985.000 entre 11 ventas válidas (la id 8 no cuenta) = **89.545,45**. El programa devuelve `89545.45454545454`. **Coincide.** Si se dividiera entre 12 daría 82.083, un ticket falsamente bajo.

---

## 4. Del ciclo al método: Preguntas de transformación y agrupación (Minirreto 3)

### 4.1 Respuestas generales

- **¿Qué filtro? (`.filter`)**: las ventas válidas (`cantidad > 0`) en todas las funciones; además, en `ventasPorCiudadM`, las ventas cuya ciudad normalizada coincide con la buscada.
- **¿Qué transformo? (`.map`)**: cada venta en su valor (`cantidad * precio`) en `totalVendidoM`; cada venta en un objeto `{ id, producto, ciudad, total }` en `resumenVentas`; cada par `[producto, valor]` en solo el nombre al final del Top K.
- **¿Qué reduzco / acumulo? (`.reduce`)**: valores de venta a un total de dinero, cantidades a un total de unidades, o ventas a un diccionario. Siempre con valor inicial (`0` o `{}`) para que el arreglo vacío no falle.
- **¿Cómo agrupo en un diccionario?**: con `.reduce` sobre un objeto `{}`; la clave es la ciudad normalizada (`trim().toLowerCase()`) o el nombre del producto, y se usa `dic[clave] = (dic[clave] || 0) + valor`.
- **¿Cómo ordeno sin modificar el arreglo original? (`.sort`)**: nunca se ordena `ventas`. Se ordena una copia (`[...Object.entries(diccionario)]`) con función de comparación numérica `(a, b) => b[1] - a[1]` y luego `.slice(0, k)`.

### 4.2 Cada función frente a las cinco preguntas

| Función | ¿Qué recorro? | ¿Qué filtro? | ¿Qué transformo? | ¿Qué acumulo? | ¿Cómo agrupo? |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `ventasValidas` | `ventas` | `cantidad > 0` | — | — | — |
| `totalVendidoM` | ventas válidas | `cantidad > 0` | venta → valor | suma de valores (inicio `0`) | — |
| `unidadesVendidasM` | ventas válidas | `cantidad > 0` | — | suma de cantidades (inicio `0`) | — |
| `ventasPorCiudadM` | ventas válidas | ciudad normalizada = buscada | — | suma de valores (inicio `0`) | — |
| `resumenVentas` | ventas válidas | `cantidad > 0` | venta → `{ id, producto, ciudad, total }` | — | — |
| `totalPorCiudad` | ventas válidas | `cantidad > 0` | ciudad → ciudad normalizada | dinero por clave | objeto `{ ciudad: total }` |
| `unidadesPorProducto` | ventas válidas | `cantidad > 0` | — | unidades por clave | objeto `{ producto: unidades }` |
| `topProductosPorValor` | ventas válidas, luego entradas del diccionario | `cantidad > 0` | `[producto, valor]` → `producto` | dinero por producto | objeto `{ producto: valor }`, luego copia ordenada y `slice(0, k)` |

### 4.3 Demostración ciclo = método

`node src/verificar.js` compara cada par con cuatro conjuntos (muestra completa, un elemento, solo la venta en 0 y vacío): **43 comparaciones, todas OK**. También comprueba que `totalPorCiudad` tiene exactamente 4 ciudades (`medellín: 356.000`, `bogotá: 276.000`, `cali: 185.000`, `pereira: 168.000`; la suma da 985.000) y que el Top 3 por valor es `Origen Huila 500 g` (294.000), `Origen Sierra 500 g` (225.000) y `Prensa francesa` (190.000).

---

## 5. Verificación del reporte y pureza de funciones (Minirreto 4)

- **¿Cómo comprobaste que el arreglo `ventas` original no fue modificado?**:
  1. Antes de llamar cualquier función se guarda una "foto" del arreglo con `JSON.stringify(ventas)`; al final se compara con una nueva foto. Si una función hubiera cambiado un valor, el orden o la cantidad de registros, las fotos serían distintas. Lo hacen `src/reporte.js` (última sección) y `src/verificar.js`.
  2. Revisión del código: ninguna función asigna sobre `venta.*` ni usa `push`/`sort`/`splice` sobre el arreglo recibido. Los únicos `.sort()` se aplican a copias (`[...Object.entries(...)]`).
- **Comando para ejecutar el reporte**: `node src/reporte.js`
- **Otros comandos**: `node src/explorar.js`, `node src/pruebas.js`, `node src/verificar.js`, `node src/depuracion.js`.
- **Resultado**: las 5 secciones salen sin `NaN`, sin `undefined` y sin grupos duplicados (`node src/reporte.js | grep -E "NaN|undefined"` no encuentra nada).

---

## 6. Registro de depuración (Minirreto 4)

Ambos errores se reproducen con `node src/depuracion.js`, que ejecuta una versión preliminar defectuosa y la versión del motor con la misma entrada.

### Error 1: "Bogotá aparecía dos veces"

| Paso | Detalle |
| :--- | :--- |
| **Síntoma** | En el reporte por ciudad aparecen dos filas de Bogotá, cada una con una parte del total. |
| **Entrada que lo produce** | La muestra más una venta exportada con la ciudad `"Bogotá "` (espacio al final). Con `"bogotá"` en minúscula pasa lo mismo si no se usa `toLowerCase()`, como ocurre en la muestra con `"medellín"`. |
| **Hipótesis** | La agrupación usa el texto de la ciudad como clave sin normalizarlo por completo; para un objeto `"Bogotá"` y `"Bogotá "` son claves distintas. |
| **Prueba realizada** | Se agrupó la entrada con la versión preliminar (`toLowerCase()` sin `trim()`) y se imprimieron las claves con `JSON.stringify`, que deja ver el espacio: `"bogotá"` y `"bogotá "`. |
| **Causa** | Falta `trim()` en la clave del diccionario. |
| **Corrección** | Toda comparación y agrupación pasa por `normalizarCiudad(ciudad) = ciudad.trim().toLowerCase()`. Con la misma entrada, `totalPorCiudad` devuelve 4 ciudades y `bogotá` suma las 5 ventas (396.000). |

### Error 2: "El ticket promedio daba NaN cuando filtraba un día sin ventas"

| Paso | Detalle |
| :--- | :--- |
| **Síntoma** | Al pedir el resumen de un día sin ventas, el ticket promedio muestra `NaN`. |
| **Entrada que lo produce** | `ventasDelDia(ventas, "2026-09-07")` devuelve `[]`; ese arreglo vacío se pasa al cálculo del ticket. |
| **Hipótesis** | El promedio divide entre la cantidad de ventas sin comprobar que sea mayor que 0: `0 / 0` es `NaN` en JavaScript. |
| **Prueba realizada** | `console.log` estratégico de `total` y `lista.length` dentro de la versión preliminar: `total = 0`, `length = 0`, resultado `NaN`. |
| **Causa** | División entre cero. Además, la preliminar divide entre `lista.length` e incluye la venta con cantidad 0: el 2026-09-04 da 60.000 en vez de 120.000. |
| **Corrección** | `ticketPromedio` cuenta solo las ventas válidas y, si el contador es 0, devuelve 0 antes de dividir. En el reporte, un día sin ventas muestra el mensaje "No se registraron ventas este día". |

---

# Día 2 — Análisis de algoritmos (Big O)

## 7. ¿Cuánto cuesta cada reporte? (MiniReto 5)

### 7.1 Herramientas
- `src/generador.js` → `generarVentas(n)`: n ventas válidas con la estructura del Día 1. Producto, precio y ciudad salen de listas fijas; cliente al azar entre 1 y n/3 clientes distintos; cantidad entre 1 y 5; fecha de septiembre de 2026. Usa `Math.random` y `Math.floor`.
- `src/instrumentadas.js` → versiones de `totalVendido`, `ventaMayor`, `totalPorCiudad` y `primeraVenta` que reciben un objeto `contador` (`{ ops: 0 }`). Suman 1 por cada visita a un elemento y por cada comparación. El objeto se pasa por referencia, así que quien llama ve el total.
- `src/medir.js` → ejecuta las cuatro funciones con n = 100, 1.000, 10.000 y 100.000 y muestra la tabla con `console.table`.

### 7.2 Predicción (escrita antes de medir)

Pregunta: si n se multiplica por 10, ¿cuánto se multiplican las operaciones?

| Función | Razonamiento | Predicción |
| :--- | :--- | :--- |
| `totalVendido` | Un solo `for...of`; por cada venta: visita + comparación `cantidad > 0` ≈ 2n | ×10 |
| `ventaMayor` | Un solo `for...of`; por venta: visita + validez + comparación con el candidato ≈ 3n | ×10 |
| `totalPorCiudad` | Un solo recorrido; por venta: visita + validez + consulta de la clave en el objeto (tiempo constante) ≈ 3n | ×10 |
| `primeraVenta` | Solo lee `ventas[0]`, no recorre | ×1 (no cambia) |

### 7.3 Resultados medidos (`node src/medir.js`)

| n | totalVendido | ventaMayor | totalPorCiudad | primeraVenta |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 200 | 300 | 300 | 1 |
| 1.000 | 2.000 | 3.000 | 3.000 | 1 |
| 10.000 | 20.000 | 30.000 | 30.000 | 1 |
| 100.000 | 200.000 | 300.000 | 300.000 | 1 |

**Comparación con la predicción**: se cumplió exactamente. Las tres funciones lineales multiplican sus operaciones por 10.0 en cada fila, y `primeraVenta` se queda en 1. Las constantes 2n y 3n también coinciden con lo estimado. El conteo es exacto (no varía entre ejecuciones) porque todas las ventas generadas son válidas: siempre se ejecuta la misma rama del `if`.

### 7.4 Clasificación Big O

| Función | Clase | Justificación con el código | Justificación con los números |
| :--- | :--- | :--- | :--- |
| `totalVendido` | **O(n)** | Un ciclo que visita cada venta una vez; dentro solo hay operaciones de costo fijo (comparar, multiplicar, sumar). | 2n operaciones; ×10 cuando n ×10. |
| `ventaMayor` | **O(n)** | Un ciclo; dentro, comparaciones de costo fijo con el candidato. | 3n; ×10 cuando n ×10. |
| `totalPorCiudad` | **O(n)** | Un recorrido; leer y escribir una clave de un objeto es, en promedio, tiempo constante. | 3n; ×10 cuando n ×10. |
| `primeraVenta` | **O(1)** | Acceso directo por índice, sin ciclo. | 1 operación con cualquier n. |
| Ninguna de las medidas | O(n²) | Para ser cuadrática debería tener un ciclo dentro de otro ciclo sobre las ventas. | — |

Las constantes (2n, 3n) no cambian la clase: con n grande lo que importa es que el trabajo crece en la misma proporción que los datos.

---

## 8. El reporte que se volvió lento (MiniReto 6)

### 8.1 Verificación
`clientesRecurrentes(ventas)` con los 12 datos del Día 1 devuelve `["C01", "C02", "C03"]`. **Correcto.** Se ejecuta con `node src/medirRecurrentes.js`.

### 8.2 Traza con 5 ventas
Ventas: `[C01, C02, C03, C01, C04]` (ids 1 a 5).

| i (cliente) | j recorre | comparaciones | ¿coincide? |
| :--- | :--- | ---: | :--- |
| 0 (C01) | 1, 2, 3, 4 | 4 | sí con j = 3 → `includes` sobre `[]` → push C01 |
| 1 (C02) | 2, 3, 4 | 3 | no |
| 2 (C03) | 3, 4 | 2 | no |
| 3 (C01) | 4 | 1 | no |
| 4 (C04) | — | 0 | — |
| **Total** | | **10** | resultado `["C01"]` |

**Generalización**: la venta i se compara con las n − 1 − i siguientes: (n−1) + (n−2) + … + 1 + 0 = **n(n−1)/2** comparaciones. Con 5 ventas: 5·4/2 = 10 ✔. Medido con el contador: 1.000 → 499.500, 2.000 → 1.999.000, 4.000 → 7.998.000; coincide exactamente con n(n−1)/2. Como n(n−1)/2 = n²/2 − n/2, el término dominante es n² → **O(n²)**.

### 8.3 Tiempos medidos (`console.time` / `console.timeEnd`)

| n | Tiempo | Factor al duplicar n |
| ---: | ---: | :--- |
| 1.000 | 4,5 ms | — |
| 2.000 | 12,5 ms | ×2,77 |
| 4.000 | 55,5 ms | ×4,43 |
| 8.000 | 215,1 ms | ×3,88 |
| 16.000 | 749,6 ms | ×3,48 |

### 8.4 Análisis
Cuando n se duplica, el tiempo se multiplica **aproximadamente por 4** (×4,43, ×3,88, ×3,48). Es lo que predice O(n²): (2n)² = 4n². Con tamaños pequeños (1.000 → 2.000) el factor sale más bajo porque los tiempos de pocos milisegundos están dominados por el arranque y la optimización del motor de JavaScript. Una función lineal habría dado ×2.

### 8.5 Estimaciones
Con O(n²), tiempo ≈ c · n². Con la medición de 16.000: c = 749,6 ms / 16.000² ≈ 2,93 × 10⁻⁶ ms.

| n | Estimación | Cálculo |
| ---: | ---: | :--- |
| 100.000 | **29,3 s** | 749,6 ms × (100.000 / 16.000)² = 749,6 × 39,06 |
| 1.000.000 | **48,8 min** | 749,6 ms × (1.000.000 / 16.000)² = 749,6 × 3.906 |

Como la estimación de 100.000 era menor a dos minutos, se ejecutó: **tiempo real 45,4 s** (55 % más que lo estimado). La diferencia viene del costo oculto de `includes` (siguiente punto) y de que con 100.000 ventas los datos ya no caben en la memoria rápida del procesador. Recalculando con la medición real de 100.000: 1.000.000 ≈ 45,4 s × 10² ≈ **76 minutos (≈ 1,3 horas)**. En cualquier caso, más de 45 minutos para un solo reporte.

### 8.6 Costo oculto: `recurrentes.includes`
`includes` no es una operación de un paso: recorre el arreglo `recurrentes` desde el inicio hasta encontrar el cliente. Se ejecuta cada vez que dos ventas tienen el mismo cliente.
- **Medido**: con 4.000 ventas se llamó 5.978 veces y recorrió en total 3.992.041 posiciones. Eso suma la mitad de trabajo extra sobre las 7.998.000 comparaciones del doble ciclo.
- **Peor caso**: si hay c clientes y cada uno compra n/c veces, hay ≈ n²/(2c) pares coincidentes y cada `includes` puede recorrer hasta c elementos: ≈ n²/(2c) · c = n²/2 pasos más. El costo total queda en **O(n²) + O(n²) = O(n²)** (se mantiene la clase, pero puede casi duplicar el tiempo). Si `includes` se llamara en cada comparación, el peor caso sería O(n² · r), con r el número de recurrentes: hasta **O(n³)**. Solo el `&&` (que evalúa `includes` únicamente cuando los clientes coinciden) evita que sea peor.

### 8.7 Conclusión para la gerente
El reporte de clientes recurrentes revisa la lista "todos contra todos": por cada venta vuelve a leer todas las demás para ver si el cliente se repite. Con 12 ventas son 66 revisiones y no se nota. Pero cada vez que las ventas se duplican, el trabajo se multiplica por cuatro: con 16.000 ventas tardó menos de un segundo, con 100.000 tardó 45 segundos y con 1.000.000 tardaría más de una hora. El problema no es el computador, es la forma de buscar. La solución es llevar una "libreta" de clientes ya vistos y leer cada venta una sola vez. Así el tiempo crece al mismo ritmo que las ventas y no cuatro veces más rápido.

---

## 9. Tiempo, memoria y cadenas de métodos (MiniReto 7)

### 9.1 Las dos versiones (`src/analitica.js`)
- `totalCiudadCadena(ventas, ciudad)`: `map` (normaliza la ciudad) → `filter` (válidas de la ciudad) → `map` (valor) → `reduce` (suma).
- `totalCiudadUnaPasada(ventas, ciudad)`: un solo `for...of` que normaliza, compara y acumula en la misma vuelta.

### 9.2 Mismo resultado
`node src/compararCiudad.js` genera 10.000 ventas y compara ambas versiones para las 6 ciudades del generador, para `" BOGOTÁ "` (mayúsculas y espacios) y para una ciudad sin ventas (`"Tunja"` → 0). **Todas OK**: devuelven exactamente el mismo valor.

### 9.3 Recorridos y arreglos intermedios (10.000 ventas, ciudad Medellín)

| Versión | Recorridos completos | Visitas a elementos | Arreglos nuevos | Tiempo Big O | Espacio Big O | Tiempo medido |
| :--- | :---: | ---: | :--- | :---: | :---: | ---: |
| Cadena | 4 (2 sobre n y 2 sobre los ≈1.700 de Medellín) | 23.378 | 3: 10.000 + 1.689 + 1.689 elementos, más 10.000 objetos copiados por el `{ ...venta }` | O(n) | **O(n)** | ≈ 0,6–0,8 ms |
| Una pasada | 1 | 10.000 | 0 (solo la variable `total`) | O(n) | **O(1)** | ≈ 0,3–0,4 ms |

### 9.4 ¿Por qué ambas son O(n) aunque una recorra el arreglo 4 veces?
En el peor caso (todas las ventas son de la ciudad buscada) la cadena hace n + n + n + n = **4n** visitas; la de una pasada hace **n**. Big O describe cómo **crece** el trabajo cuando crece n, no el número exacto de pasos. Si n se multiplica por 10, 4n también se multiplica por 10, igual que n. Por la regla de simplificación, **las constantes multiplicativas se eliminan**: O(4n) = O(n). La constante sí se nota en el reloj: la cadena tardó alrededor del doble. La clase es la misma, pero el costo real no.

La diferencia que sí cambia de clase está en la **memoria**: la cadena crea arreglos proporcionales a n (O(n)), mientras que la de una pasada usa unas pocas variables sin importar n (O(1)).

### 9.5 Complejidad espacial de todas las funciones del motor
Memoria **adicional** (sin contar la entrada). n = ventas, c = ciudades distintas, p = productos distintos, r = clientes recurrentes, k = tamaño del Top.

| Función | Espacio | Por qué |
| :--- | :---: | :--- |
| `valorVenta`, `normalizarCiudad` | O(1) | Una multiplicación / un texto del tamaño de la ciudad, que no depende de n |
| `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad` | O(1) | Solo acumuladores, contadores o una referencia al candidato |
| `totalCiudadUnaPasada` (= `totalCiudad`) | O(1) | Una variable `total` |
| `primeraVenta` y versiones instrumentadas | O(1) | Variables sueltas y el contador |
| `ventasDeCiudad` | O(n) | El arreglo resultado puede tener hasta n ventas |
| `ventasValidas` | O(n) | `filter` crea un arreglo de hasta n elementos |
| `totalVendidoM`, `unidadesVendidasM`, `ventasPorCiudadM` | O(n) | `filter` (y `map`) crean arreglos intermedios de hasta n |
| `totalCiudadCadena` | O(n) | 3 arreglos intermedios + n objetos copiados |
| `resumenVentas` | O(n) | Un objeto resumido por cada venta válida |
| `ventasDelDia`, `resumenDelDia` | O(n) | El arreglo del día puede tener hasta n ventas |
| **`totalPorCiudad`** | **O(n)** (el diccionario es O(c)) | ⚠️ El diccionario solo tiene c claves (4–6 ciudades), pero antes del `reduce` se llama a `ventasValidas`, que copia hasta n ventas. Si la validez se revisara dentro del `reduce`, bajaría a **O(c)** |
| `unidadesPorProducto`, `valorPorProducto` | O(n) (diccionario O(p)) | Mismo caso que `totalPorCiudad` |
| **`topProductosPorValor`** | **O(n + p)** | ⚠️ `ventasValidas` O(n) + diccionario O(p) + `Object.entries` O(p) + copia para ordenar O(p) + `slice` O(k). Sin el filtro intermedio sería O(p). Si cada venta fuera de un producto distinto, p = n |
| `rankingPorUnidades` | O(n + p) | Igual que el anterior, sin el `slice` |
| `clientesRecurrentes` | O(r) ⊆ O(n) | El arreglo de recurrentes (en tiempo es O(n²)) |

### 9.6 Decisión: ¿qué versión de `totalCiudad` queda en el motor?
**Queda `totalCiudadUnaPasada`** (exportada como `totalCiudad`).
- **Recursos**: el marketplace correrá en un servidor con memoria limitada. La cadena crea en cada llamada tres arreglos y una copia de cada venta; con 1.000.000 de ventas serían millones de objetos temporales que el recolector de basura debe limpiar. La una pasada usa memoria constante y en la medición fue cerca de 2 veces más rápida.
- **Legibilidad**: la cadena se lee muy bien, pero el ciclo de una pasada son 5 líneas con una sola condición clara; no se pierde comprensión. Para listas pequeñas (catálogo, ciudades, entradas de un diccionario) se siguen usando métodos encadenados, donde el costo es irrelevante.
- `totalCiudadCadena` se conserva en el código solo como referencia de la comparación.

---

## 10. Analítica v0.2: informe de rendimiento (MiniReto 8)

- Se creó `RENDIMIENTO.md` con la tabla de **todas** las funciones del motor (Día 1, clientes recurrentes y versiones de `totalCiudad`): qué hace, complejidad temporal y espacial, justificación con el código y medición con 10.000 ventas (`node src/medirMotor.js`).
- **Proyección** a 1.000.000 de ventas calculada con las mediciones (×100 para lineales, ×10.000 para cuadráticas) y comprobada ejecutando las lineales con 1.000.000 de ventas reales.
- **Riesgos**: `clientesRecurrentes` es el mayor riesgo (O(n²), ≈ 1 hora con un millón de ventas).
- **Plan de optimización**: el trabajo repetido es comparar todos contra todos y volver a buscar en `recurrentes` con `includes`. La información que conviene guardar es el conjunto de clientes ya vistos (`Set`) o el conteo por cliente (`Map`).

### 10.1 Hallazgo inesperado durante la medición
Al comprobar la proyección con 1.000.000 de ventas, `totalCiudadCadena` creció ×18 (de 7,4 ms a 132 ms) en vez de ×10. Hipótesis: con un millón de objetos temporales, el recolector de basura de JavaScript interviene durante la ejecución. Confirma la decisión del MiniReto 7: la memoria adicional también termina costando tiempo.

### 10.2 Revisión de un compañero
- **Compañero que revisó**: Juan Esteban Orozco.
- **Material revisado**: informe de rendimiento `RENDIMIENTO.md` y funcionamiento del motor.
- **Observación recibida**: todo funciona correctamente; no encontró errores ni puntos por corregir.
- **Respuesta / cambio realizado**: como la revisión no señaló problemas, no se hicieron modificaciones al informe ni al código. Se deja constancia de la revisión en esta bitácora.

---

# Día 3 — Estrategias de resolución: mapas, conjuntos y técnicas de recorrido

## 11. Clientes recurrentes en tiempo lineal (MiniReto 9)

### 11.1 Método de resolución

**1. Entender**
- **Entrada**: arreglo de ventas `{ id, fecha, cliente, producto, ciudad, cantidad, precio }`.
- **Salida**: arreglo con los códigos de cliente que aparecen en más de un registro, cada uno una sola vez.
- **Restricciones**: responder en menos de 1 segundo con 100.000 ventas; no modificar `ventas`; devolver los mismos clientes que la versión original (el orden puede variar). Se cuentan registros, igual que la original (no se filtra por cantidad, para que las tres versiones sean comparables).

**2. Ejemplos con casos borde**

| Entrada | Salida esperada |
| :--- | :--- |
| `[]` | `[]` |
| `[C01]` | `[]` (una sola compra) |
| `[C01, C01, C01]` | `["C01"]` (una vez, no tres) |
| `[C01, C02, C03]` | `[]` (ninguno se repite) |
| Datos del Día 1 | `["C01", "C02", "C03"]` |

**3. Fuerza bruta y su complejidad**: la versión del compañero compara cada venta con todas las siguientes: n(n−1)/2 comparaciones → **O(n²)** en tiempo, más el `includes` oculto. Espacio O(r). Medido: 50 s con 100.000 ventas.

**4. Idea de optimización**: el trabajo repetido es volver a buscar un cliente que ya se leyó. Si se guarda cada cliente leído en una estructura con búsqueda en tiempo constante (`Set`), basta un recorrido. Al leer una venta: si el cliente ya está en `vistos`, es recurrente; si no, se agrega a `vistos`. Los recurrentes van en otro `Set` para no duplicarlos sin necesidad de `includes`. Variante: contar compras por cliente en un `Map` y quedarse con los de conteo > 1.

**5. Implementar** (`src/analitica.js`)
- `clientesRecurrentesSet(ventas)`: `Set` de vistos + `Set` de recurrentes (`has`, `add`; el resultado se convierte a arreglo con `[...set]`).
- `comprasPorCliente(ventas)`: `Map` cliente → compras (`get`, `set`).
- `clientesRecurrentesMap(ventas)`: recorre el `Map` y devuelve los clientes con más de una compra.

**6. Probar** (`node src/compararRecurrentes.js`)
- Datos del Día 1: las tres versiones devuelven `["C01", "C02", "C03"]`. ✔
- 5.000 ventas generadas: las tres devuelven los mismos 1.322 clientes, comparando los resultados **ordenados** con `sort()`. ✔
- Orden: la original y la de `Map` listan en orden de la primera compra; la de `Set` en orden de la segunda compra. Por eso se comparan ordenados.

### 11.2 Tabla comparativa de tiempos

| n | Original O(n²) | Set O(n) | Map O(n) |
| ---: | ---: | ---: | ---: |
| 1.000 | 3,2 ms | 0,12 ms | 0,07 ms |
| 10.000 | 339 ms | 1,27 ms | 1,03 ms |
| 100.000 | **50.378 ms (50 s)** | **25,7 ms** | **15,2 ms** |

- **Original**: de 1.000 a 10.000 (×10) el tiempo creció ×107; de 10.000 a 100.000, ×148. Es crecimiento cuadrático: lo esperado es ×100, y con n grande se suma el efecto de la memoria caché.
- **Set y Map**: de 10.000 a 100.000 crecieron ×15–20. Es crecimiento lineal; con tiempos de 1 ms influyen el calentamiento del motor de JavaScript y el crecimiento interno de la tabla hash.
- Ambas cumplen el requisito con holgura: **menos de 30 ms con 100.000 ventas** (límite: 1 s), unas **2.000 a 3.300 veces más rápidas** que la original.

### 11.3 Intercambio tiempo ↔ memoria
- La original usa poca memoria extra (solo el arreglo de recurrentes, O(r)), pero paga con tiempo O(n²).
- Las nuevas guardan **cada cliente distinto** en un `Set` o `Map`: memoria adicional **O(u)**, donde u es el número de clientes distintos. En el peor caso (todos distintos) es **O(n)**. Con 100.000 ventas y ~33.000 clientes son unos pocos megabytes.
- Se gasta memoria proporcional a los datos para no repetir trabajo: el `Set` "recuerda" lo que ya se vio y por eso cada venta se lee una sola vez. Es un buen intercambio: la memoria crece linealmente, mientras que el tiempo ahorrado crece cuadráticamente.

---

## 12. Combos de regalo y frecuencias (MiniReto 10)

Archivos: `src/catalogo.js` (catálogo de 8 productos como arreglo de objetos) y funciones en `src/analitica.js`. Pruebas: `node src/probarCombos.js` (todas OK).

### 12.1 `comboRegalo(catalogo, valor)`: dos productos distintos que sumen exactamente el valor de la tarjeta
- **Fuerza bruta** (`comboRegaloBruta`): dos ciclos anidados prueban todos los pares i < j. Con m productos hace m(m−1)/2 comparaciones → **O(m²)** en tiempo, O(1) en espacio. Con 8 productos son 28 pares.
- **Optimizada** (`comboRegalo`), patrón de **búsqueda del complemento**: para cada producto se calcula `complemento = valor − precio` y se pregunta al `Map` de precios ya vistos si ese complemento apareció. Si sí, ese es el par; si no, se guarda el precio actual. Un recorrido → **O(m)** en tiempo, **O(m)** en espacio (el `Map`). Como se pregunta *antes* de guardar el producto actual, nunca se empareja un producto consigo mismo (con 84.000 = 2 × 42.000 devuelve `null`).

| Valor | Resultado (ambas versiones) |
| ---: | :--- |
| 87.000 | Origen Huila 500 g (42.000) + Origen Sierra 500 g (45.000) ✔ |
| 61.000 | Origen Nariño 250 g (26.000) + Taza de cerámica (35.000) ✔ |
| 50.000 | `null`: ningún par suma 50.000 ✔ |
| catálogo vacío | `null` ✔ |

**Traza de la versión optimizada para 87.000**

| Paso | Producto | Precio | Complemento (87.000 − precio) | ¿Complemento en el Map? | Map después del paso |
| ---: | :--- | ---: | ---: | :---: | :--- |
| 1 | Origen Nariño 250 g | 26.000 | 61.000 | no | {26.000} |
| 2 | Origen Huila 500 g | 42.000 | 45.000 | no | {26.000, 42.000} |
| 3 | Origen Sierra 500 g | 45.000 | 42.000 | **sí** → devuelve [Huila 500 g, Sierra 500 g] | — |

Encontró la respuesta en el tercer producto, sin volver atrás: en el peor caso lee los 8 productos una sola vez.

### 12.2 `productoEstrellaPorCiudad(ventas)`: patrón de **conteo de frecuencias**
- Un `Map` por ciudad normalizada (`ciudad → Map(producto → apariciones)`), llenado en un solo recorrido de las ventas válidas. Luego, para cada ciudad, se elige el producto con más apariciones.
- **Regla de desempate (documentada)**: si dos productos empatan, gana el que **apareció primero** en las ventas de esa ciudad. El `Map` conserva el orden de inserción y el candidato solo se reemplaza con un conteo **estrictamente mayor**. Ejemplo real: en Cali, Prensa francesa (id 3) y Origen Sierra (id 9) tienen 1 aparición cada una; gana Prensa francesa. La venta en 0 de Cali (id 8) no cuenta.
- Resultado Día 1: medellín → Origen Huila 500 g (2); bogotá → Origen Nariño 250 g (3); cali → Prensa francesa (1, desempate); pereira → Origen Huila 500 g (1).
- Arreglo vacío → `{}`.

### 12.3 `primerClienteUnico(ventas)`: dos recorridos + `Map`
1. Primer recorrido: `Map` cliente → número de compras válidas.
2. Segundo recorrido, **en el orden de las ventas**: devuelve el primer cliente cuyo conteo es 1.
- Datos del Día 1: C01, C02 y C03 se repiten; el primero que compró una sola vez es **C04** (id 5). ✔
- Decisión: una venta con cantidad 0 no es una compra (C06 no se considera cliente para el cupón).
- Casos borde: arreglo vacío → `null`; todos recurrentes → `null`.

### 12.4 Complejidad de las tres funciones

| Función | Tiempo | Espacio | Justificación |
| :--- | :---: | :---: | :--- |
| `comboRegalo` | **O(m)** | O(m) | Un recorrido del catálogo; `Map.has/get/set` son O(1) promedio |
| `comboRegaloBruta` (referencia) | O(m²) | O(1) | Doble ciclo sobre los pares |
| `productoEstrellaPorCiudad` | **O(n)** | O(c·p) | Un recorrido de ventas con conteo O(1); elegir el máximo recorre c·p entradas, que no dependen de n |
| `primerClienteUnico` | **O(n)** | O(u) | Dos recorridos: O(2n) = O(n); el `Map` guarda cada cliente distinto |

Medición: `primerClienteUnico` + `productoEstrellaPorCiudad` con 100.000 ventas generadas ≈ 25 ms en total.

---

## 13. La mejor racha y el presupuesto exacto (MiniReto 11)

Datos: `src/ventasDiarias.js` (30 totales diarios de septiembre, en miles de pesos). Pruebas: `node src/probarSemana.js` (todas OK).

### 13.1 Mejor semana: ventana deslizante de tamaño fijo
- **Fuerza bruta** (`mejorSemanaBruta(dias, k)`): para cada día de inicio suma los k días desde cero. Hay n − k + 1 ventanas de k sumas: **O(n·k)**. Con k fijo y pequeño (7) se comporta casi lineal; con k grande (por ejemplo n/2) se vuelve **O(n²)**.
- **Ventana deslizante** (`mejorSemana(dias, k)`): suma la primera ventana (k operaciones) y luego, en cada paso, **suma el día que entra y resta el que sale** (2 operaciones). Total k + 2(n − k) → **O(n)** sin importar k. Espacio O(1). En empate se conserva la primera semana.

**Resultado septiembre**: la mejor semana es **del 24 al 30 de septiembre** (índice 23, día de inicio 24), con **3.670 mil = $3.670.000**. Ambas versiones dan `{ total: 3670, inicio: 23, dia: 24 }`. Comprobación a mano: 440 + 500 + 590 + 650 + 720 + 400 + 370 = 3.670 ✔.

**Las tres primeras posiciones de la ventana** (`[ ]` = días dentro de la ventana):

```
Posición 1 (días 1-7):  [320][410][280][390][510][620][700] 300  290  450 …   total = 3.230   (suma inicial de 7 días)
Posición 2 (días 2-8):   320 [410][280][390][510][620][700][300] 290  450 …   total = 3.230 + 300 − 320 = 3.210
Posición 3 (días 3-9):   320  410 [280][390][510][620][700][300][290] 450 …   total = 3.210 + 290 − 410 = 3.090
                         └ sale             entra ┘
```

**Comparación con 100.000 días generados al azar** (ambas versiones dan el mismo resultado):

| k | Fuerza bruta | Ventana deslizante | Sumas de la fuerza bruta | Operaciones de la ventana |
| ---: | ---: | ---: | ---: | ---: |
| 7 | 2,4 ms | 0,5 ms | 699.958 | 199.993 |
| 1.000 | 122,5 ms | 0,2 ms | 99.001.000 | 199.000 |

Con k = 7 la diferencia es pequeña (~5×), pero con ventanas grandes la fuerza bruta se dispara (×500) mientras la ventana deslizante sigue igual: su costo no depende de k.

**Casos borde**: k mayor que el número de días → `null`; k = número de días → una sola ventana con el total del mes; arreglo vacío → `null`.

### 13.2 Par más cercano al presupuesto: dos punteros
`parMasCercano(catalogo, presupuesto)` ordena una **copia** del catálogo por precio (`[...catalogo].sort((a, b) => a.precio - b.precio)`, sort numérico) y pone un puntero en cada extremo:
- Si `precio[izq] + precio[der] > presupuesto` → el producto caro no cabe con ninguno (ya se probó con el más barato posible) → `der--`.
- Si cabe → es candidato (se guarda si es la mejor suma) y se intenta acercar más subiendo el barato → `izq++`. Si la suma es exacta, se termina.
- Termina cuando los punteros se cruzan. Si nunca hubo una suma válida → `null`.

| Presupuesto | Resultado |
| ---: | :--- |
| 100.000 | Filtros de papel x100 (18.000) + Origen Huila 1 kg (79.000) = **97.000** |
| 140.000 | Origen Sierra 500 g (45.000) + Prensa francesa (95.000) = **140.000** (exacto) |
| 40.000 | **`null`**: el par más barato (18.000 + 26.000) cuesta 44.000 |

Además se comparó con fuerza bruta en 251 presupuestos (0 a 250.000): siempre da la suma óptima y **nunca supera el presupuesto**. No modifica el catálogo original.

**Traza de los punteros para 100.000** (precios ordenados en miles: 18, 26, 35, 42, 45, 79, 95, 120)

| Paso | izq (precio) | der (precio) | Suma | ¿≤ 100? | Mejor | Movimiento y por qué |
| ---: | :---: | :---: | ---: | :---: | ---: | :--- |
| 1 | 0 (18) | 7 (120) | 138 | no | — | `der--`: 120 no cabe ni con el más barato |
| 2 | 0 (18) | 6 (95) | 113 | no | — | `der--`: 95 tampoco cabe con el más barato |
| 3 | 0 (18) | 5 (79) | 97 | sí | **97** | `izq++`: cabe; se busca acercar con un barato mayor |
| 4 | 1 (26) | 5 (79) | 105 | no | 97 | `der--`: con 26 ya se pasa, 79 no sirve con nada mayor |
| 5 | 1 (26) | 4 (45) | 71 | sí | 97 | `izq++`: cabe pero no mejora |
| 6 | 2 (35) | 4 (45) | 80 | sí | 97 | `izq++` |
| 7 | 3 (42) | 4 (45) | 87 | sí | 97 | `izq++` → izq = der, fin |

Respuesta: **97.000** (Filtros + Huila 1 kg). Se evaluaron 7 pares en lugar de los 28 posibles.

### 13.3 Complejidad

| Función | Tiempo | Espacio | Justificación |
| :--- | :---: | :---: | :--- |
| `mejorSemanaBruta` | O(n·k) | O(1) | Dos ciclos: ventanas × días de cada ventana |
| `mejorSemana` | **O(n)** | O(1) | Cada día entra una vez y sale una vez de la ventana |
| `parMasCercano` | **O(m log m)** | O(m) | El `sort` cuesta O(m log m); los dos punteros solo O(m) porque en cada paso uno de ellos avanza. Domina el ordenamiento. El espacio es la copia ordenada (para no mutar el catálogo) |

---

## 14. Analítica Café Origen v1.0: lanzamiento (MiniReto 12)

### 14.1 Lo que se hizo
- `src/reporte.js` usa las versiones optimizadas y agrega 5 secciones nuevas: clientes recurrentes (`Set`), producto estrella por ciudad, combo de regalo sugerido (más el par para presupuesto corporativo), cliente para cupón y mejor semana.
- Opción por `process.argv`: `node src/reporte.js` usa los 12 datos reales; `node src/reporte.js 100000` genera n ventas. Un parámetro inválido muestra cómo usarlo.
- Con datos generados, la mejor semana se calcula con `totalesDiarios(ventas)`, que agrupa por fecha con un `Map` y rellena con 0 los días sin ventas para que la ventana recorra días consecutivos. Con los datos reales (solo 6 días) se usan los totales de septiembre de `src/ventasDiarias.js`.
- Optimización adicional: `totalPorCiudad`, `unidadesPorProducto` y `valorPorProducto` revisan la validez dentro del `reduce`, sin el `filter` previo. Su memoria baja de O(n) a O(c) / O(p) (hallazgo del MiniReto 7). `verificar.js`, `pruebas.js` y `depuracion.js` siguen todos en OK.
- `RENDIMIENTO.md` actualizado con las funciones nuevas y la comparación v0.1 vs. v1.0. `README.md` convertido en documentación del producto.

### 14.2 Evidencia de la mejora (`node src/compararVersiones.js`)

| Ventas | Reporte v0.1/v0.2 | Reporte v1.0 | Mejora |
| ---: | ---: | ---: | :---: |
| 10.000 | 515,9 ms | 9,8 ms | 53× |
| 100.000 | 52,2 s | 67,9 ms | 769× |

`node src/reporte.js 100000` completo (arranque de Node, generación, cálculo e impresión): ≈ 0,26 s. Criterio: menos de 5 s ✔. Ninguna función del reporte final es O(n²) ✔. El reporte no muestra `NaN` ni `undefined` con 12, 5, 30, 10.000 ni 100.000 ventas.

### 14.3 Verificación desde cero
Se clonó el repositorio en una carpeta vacía (`git clone`) y, sin instalar nada:
- `node src/reporte.js` → 10 secciones, "Arreglo original intacto: sí", 16 ms de cálculo.
- `node src/reporte.js 100000` → 10 secciones, 117 ms de cálculo.
- `pruebas.js`, `verificar.js`, `depuracion.js`, `probarCombos.js` y `probarSemana.js` → todos terminan con código 0 (todo OK).
- El clon contiene `README.md`, `RENDIMIENTO.md`, `bitacora.md`, `patrones/` y `src/`; el documento de instrucciones `.docx` queda fuera por `.gitignore`.

---

## 15. Cierre de la semana: resumen de los 12 MiniRetos

| # | MiniReto | Qué se construyó | Estrategia de resolución |
| ---: | :--- | :--- | :--- |
| 1 | Primer tueste | `datos.js` (12 ventas como arreglo de objetos), `explorar.js`, diccionario de datos, 4 casos borde con su decisión | Explorar antes de programar: tipos de datos, valores en 0, ciudades mal escritas, clientes repetidos |
| 2 | Los números del día | `valorVenta`, `totalVendido`, `unidadesVendidas`, `ventaMayor`, `ticketPromedio`, `ventasPorCiudad` con `for...of`; pruebas con arreglo completo, de uno y vacío; trazas | Patrones **acumulador, contador y extremo**; pseudocódigo primero; decidir qué devolver con `[]` (0 / `null`, nunca `NaN`) |
| 3 | Del ciclo al método | Versiones `M` con `filter`/`map`/`reduce`, `totalPorCiudad`, `unidadesPorProducto`, `topProductosPorValor`, `verificar.js` | **Objetos como diccionario**; receta Top K (`reduce` → `entries` → copia + `sort` → `slice`); demostrar ciclo = método |
| 4 | Analítica v0.1 | Reporte con formato `es-CO`, `ventasDelDia`, `depuracion.js`, README | **Depuración sistemática**: síntoma → entrada → hipótesis → prueba → causa → corrección |
| 5 | ¿Cuánto cuesta cada reporte? | `generador.js`, funciones instrumentadas, `medir.js` | **Predecir y luego medir**: contar operaciones al multiplicar n por 10 |
| 6 | El reporte que se volvió lento | Diagnóstico de `clientesRecurrentes`, tiempos 1.000 → 100.000, estimación de 1.000.000 | Análisis del **peor caso**; ver el costo oculto de `includes`; estimar con t ≈ c·n² |
| 7 | Tiempo, memoria y cadenas | `totalCiudadCadena` vs. `totalCiudadUnaPasada`; complejidad espacial de todo el motor | **Simplificación Big O** (O(4n) = O(n)); equilibrar legibilidad y recursos |
| 8 | Analítica v0.2 | `RENDIMIENTO.md`: tabla, proyección, riesgos y plan de optimización | **Priorizar con evidencia**: ordenar riesgos por crecimiento; identificar el trabajo repetido |
| 9 | Clientes recurrentes lineales | `clientesRecurrentesSet`, `comprasPorCliente`, `clientesRecurrentesMap` | **Método de 6 fases** + **Set/Map** con búsqueda O(1): cambiar memoria por tiempo |
| 10 | Combos y frecuencias | `catalogo.js`, `comboRegalo`, `productoEstrellaPorCiudad`, `primerClienteUnico` | **Búsqueda del complemento** con `Map`; **conteo de frecuencias**; dos recorridos |
| 11 | Mejor racha y presupuesto | `mejorSemana` (y su fuerza bruta), `parMasCercano` | **Ventana deslizante** de tamaño fijo; **dos punteros** sobre datos ordenados |
| 12 | Analítica v1.0 | Reporte final con `process.argv`, comparación v0.1 vs. v1.0, README de producto | **Integrar y demostrar**: medir el antes y el después con los mismos datos |

**Aprendizaje principal**: el motor no se volvió rápido escribiendo código más complicado, sino dejando de repetir trabajo. Recordar lo que ya se vio con un `Set` o un `Map`, actualizar una suma en lugar de recalcularla con una ventana deslizante y descartar candidatos con dos punteros convirtieron un reporte de casi una hora en uno de milisegundos.
