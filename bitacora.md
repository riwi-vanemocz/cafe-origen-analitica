# Bitácora de Análisis - Café Origen v0.1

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

- **`totalVendido(ventas)`**:
  - *Patrón usado (contador, acumulador, filtro, extremo)*:
- **`totalUnidades(ventas)`**:
  - *Patrón usado*:
- **`ventaMayorValor(ventas)`**:
  - *Patrón usado*:
- **`ventasDeCiudad(ventas, ciudad)`**:
  - *Patrón usado*:
- **`promedioPorVenta(ventas)`**:
  - *Patrón usado*:

---

## 4. Del ciclo al método: Preguntas de transformación y agrupación (Minirreto 3)

- **¿Qué filtro? (`.filter`)**:
- **¿Qué transformo? (`.map`)**:
- **¿Qué reduzco / acumulo? (`.reduce`)**:
- **¿Cómo agrupo en un diccionario?**:
- **¿Cómo ordeno sin modificar el arreglo original? (`.sort`)**:

---

## 5. Verificación del reporte y pureza de funciones (Minirreto 4)

- **¿Cómo comprobaste que el arreglo `ventas` original no fue modificado?**:
- **Comando para ejecutar el reporte**:
