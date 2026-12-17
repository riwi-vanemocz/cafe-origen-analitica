# ☕ Café Origen — Motor de analítica de ventas v1.0

Motor en JavaScript (Node.js) que responde las preguntas de negocio de **Café Origen**, una tostadora de café de especialidad de Medellín que vende en tienda física, ferias y pedidos en línea. Toma el historial de ventas (un arreglo de objetos) y genera por consola un reporte completo: totales, ciudades, productos, clientes recurrentes, combos de regalo y la mejor semana de ventas.

La v1.0 procesa **100.000 ventas en menos de un segundo**. Todas las funciones del reporte son de tiempo lineal o mejor (ver [`RENDIMIENTO.md`](RENDIMIENTO.md)).

- Sin dependencias: solo Node.js.
- Datos reales respetados: `src/datos.js` no se modifica y la limpieza se hace en el motor.
- Funciones puras: ninguna modifica el arreglo de ventas.

---

## 🚀 Cómo ejecutarlo

**Requisito**: [Node.js](https://nodejs.org) en versión LTS (18 o superior). No hay que instalar nada más.

```bash
git clone https://github.com/riwi-vanemocz/cafe-origen-analitica.git
cd cafe-origen-analitica

# Reporte con los datos reales de septiembre (12 ventas)
node src/reporte.js

# Reporte con n ventas generadas al azar (por ejemplo 100.000)
node src/reporte.js 100000
```

El número es opcional. Si no se escribe, se usan los datos reales. Si se escribe algo que no es un número entero positivo, el programa explica cómo usarlo.

### Otros comandos

| Comando | Para qué sirve |
| :--- | :--- |
| `node src/explorar.js` | Explorar la muestra: cantidad, primer y último registro, tabla completa |
| `node src/pruebas.js` | Indicadores con arreglo completo, de un elemento y vacío |
| `node src/verificar.js` | Comprobar que cada versión con ciclo y con métodos da lo mismo (OK / DIFERENTE) |
| `node src/depuracion.js` | Reproducir los errores reportados ("Bogotá dos veces", "ticket NaN") y comprobar la corrección |
| `node src/probarCombos.js` | Pruebas de combo de regalo, producto estrella y cliente para cupón |
| `node src/probarSemana.js` | Pruebas de mejor semana y presupuesto corporativo |
| `node src/medir.js` | Contar operaciones con 100 … 100.000 ventas |
| `node src/medirRecurrentes.js` | Diagnóstico de la versión O(n²) de clientes recurrentes (≈ 1 min) |
| `node src/compararRecurrentes.js` | Original vs. `Set` vs. `Map` en clientes recurrentes |
| `node src/compararCiudad.js` | Cadena de métodos vs. una sola pasada |
| `node src/medirMotor.js` | Tiempo de cada función con 10.000 ventas y proyección a 1.000.000 |
| `node src/compararVersiones.js` | Reporte v0.1 vs. v1.0 con 10.000 y 100.000 ventas (≈ 1 min) |

---

## ❓ Preguntas que responde el reporte

| # | Sección | Pregunta de negocio |
| ---: | :--- | :--- |
| 1 | Resumen general | ¿Cuánto vendimos, cuántas unidades, cuál fue la venta más grande y cuánto gasta un cliente por compra (ticket promedio)? |
| 2 | Ventas por ciudad | ¿Qué ciudad nos compra más? |
| 3 | Unidades por producto | ¿Cuál es nuestro producto más vendido en unidades? |
| 4 | Top 3 por valor | ¿Qué productos generan más dinero? |
| 5 | Resumen por día | ¿Cómo nos fue un día concreto? (y si no hubo ventas, lo dice sin errores) |
| 6 | Clientes recurrentes | ¿Qué clientes volvieron a comprar? |
| 7 | Producto estrella por ciudad | ¿Qué producto se vende más veces en cada ciudad? |
| 8 | Combo de regalo / presupuesto | ¿Qué dos productos suman exactamente la tarjeta de $ 87.000? ¿Qué par se acerca más a un presupuesto sin pasarse? |
| 9 | Cliente para cupón | ¿Quién fue el primer cliente que compró una sola vez, para invitarlo a volver? |
| 10 | Mejor semana | ¿Cuáles fueron los 7 días consecutivos con más ventas? |

---

## 🧹 Reglas de limpieza de datos

- Una venta es **válida** solo si `cantidad > 0`; las demás no cuentan en totales, promedios ni rankings.
- Las ciudades se comparan con `trim().toLowerCase()`: "Medellín", "medellín" y "Medellín " son la misma ciudad.
- Si no hay datos (por ejemplo, un día sin ventas), los totales y promedios dan 0 y la venta mayor da `null`; nunca `NaN`.
- Clientes repetidos no son duplicados: son compras distintas del mismo cliente.
- En empates del producto estrella gana el que apareció primero en las ventas de esa ciudad.

---

## 📁 Estructura del proyecto

```text
.
├── README.md                  # Este documento
├── RENDIMIENTO.md             # Informe de rendimiento: complejidades, proyección, riesgos, comparación v0.1 vs v1.0
├── bitacora.md                # Bitácora: datos, casos borde, pseudocódigo, trazas, depuración, mediciones y cierre
├── patrones/                  # Guías de consulta con ejemplos ejecutables
└── src/
    ├── datos.js               # 12 ventas reales de septiembre (no se modifica)
    ├── catalogo.js            # Catálogo de 8 productos con precios
    ├── ventasDiarias.js       # Totales diarios de septiembre (miles de pesos)
    ├── analitica.js           # ⭐ Motor: todas las funciones de análisis
    ├── reporte.js             # ⭐ Reporte de negocio (node src/reporte.js [n])
    ├── generador.js           # Genera n ventas (o n días) de prueba al azar
    ├── instrumentadas.js      # Versiones con contador de operaciones
    ├── explorar.js            # Exploración inicial de la muestra
    ├── pruebas.js             # Pruebas de indicadores (completo / un elemento / vacío)
    ├── verificar.js           # Ciclo vs. método
    ├── depuracion.js          # Reproducción de errores reportados
    ├── probarCombos.js        # Pruebas del MiniReto 10
    ├── probarSemana.js        # Pruebas del MiniReto 11
    ├── medir.js               # Conteo de operaciones
    ├── medirRecurrentes.js    # Tiempos de la versión O(n²)
    ├── compararRecurrentes.js # Original vs. Set vs. Map
    ├── compararCiudad.js      # Cadena de métodos vs. una pasada
    ├── medirMotor.js          # Tiempos de todo el motor y proyección
    └── compararVersiones.js   # Reporte v0.1 vs. v1.0
```

---

## 🧠 Técnicas utilizadas

| Problema | Técnica | Complejidad |
| :--- | :--- | :---: |
| Totales, unidades, promedio, venta mayor | Recorrido con acumulador, contador y extremo | O(n) |
| Ventas por ciudad / por producto | Objetos como diccionario con `reduce` | O(n) |
| Top K de productos | Diccionario → `Object.entries` → copia ordenada → `slice` | O(n + p log p) |
| Clientes recurrentes | `Set` de clientes vistos (antes: doble ciclo O(n²)) | O(n) |
| Producto estrella, cliente para cupón | Conteo de frecuencias con `Map` | O(n) |
| Combo de regalo | Búsqueda del complemento con `Map` | O(m) |
| Mejor semana | Ventana deslizante de tamaño fijo | O(n) |
| Par más cercano al presupuesto | Ordenar + dos punteros | O(m log m) |

## 🗂️ Versiones

| Versión | Contenido |
| :--- | :--- |
| `v0.1` | Datos, indicadores con ciclos y métodos, agrupaciones, Top K y primer reporte |
| `v0.2` | Generador de datos, conteo de operaciones, diagnóstico O(n²) e informe de rendimiento |
| `v1.0` | Optimizaciones con `Set`/`Map`, combos, frecuencias, ventana deslizante, dos punteros y reporte final |
