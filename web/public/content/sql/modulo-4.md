# Módulo 4: Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Por qué no meter todo en una tabla gigante (1FN, 2FN y 3FN sin fórmulas raras)**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas**.

**Ficha conceptual (las 5 preguntas clave para Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas**. |


### Tema 1: Por qué no meter todo en una tabla gigante (1FN, 2FN y 3FN sin fórmulas raras) · Intermedio · 50 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar `pragma foreign_keys = on;` en sqlite: Asegura que SQLite rechace claves foráneas inexistentes
- crear `clientes`, `pedidos` e `items_pedido` en `aurora.db`: Modela una relación muchos-a-muchos (N:M) real entre pedidos y productos
- guardar `precio_unitario_centavos` en `items_pedido`: Así un cambio futuro de precio en `productos` no altera facturas históricas

**Problema real:** Una tabla plana con «cliente_email, producto_1, producto_2, producto_3» no soporta 10 productos y duplica datos por todas partes.

**Modelo mental:** Normalizar hasta **3FN** significa tres reglas simples de sentido común: **1FN** (un solo dato por celda, sin listas separadas por coma), **2FN** (cada dato depende de toda la clave) y **3FN** (cada tabla guarda solo lo suyo: clientes en `clientes`, productos en `productos`, compras en `pedidos`).

#### Cómo funciona

```mermaid
flowchart LR
  Cli["clientes (id, nombre, email)"] -->|"1:N"| Ped["pedidos (id, cliente_id, fecha)"]
  Ped -->|"1:N"| It["items_pedido (pedido_id, producto_id, cantidad)"]
  Prod["productos (id, sku)"] -->|"1:N"| It
```

1. **Activar `PRAGMA foreign_keys = ON;` en SQLite:** Asegura que SQLite rechace claves foráneas inexistentes.
2. **Crear `clientes`, `pedidos` e `items_pedido` en `aurora.db`:** Modela una relación muchos-a-muchos (N:M) real entre pedidos y productos.
3. **Guardar `precio_unitario_centavos` en `items_pedido`:** Así un cambio futuro de precio en `productos` no altera facturas históricas.

#### Conceptos clave
- **`FOREIGN KEY`:** Regla que exige que el ID guardado en una tabla exista realmente en la tabla padre.
- **Tabla puente (`items_pedido`):** Tabla intermedia que resuelve una relación muchos-a-muchos (un pedido tiene muchos productos y un producto está en muchos pedidos).

[Laboratorio visual interactivo: Explorador de INNER, LEFT, RIGHT y FULL JOIN](/visuals/temas/sql/joins-e-indices.html)

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `13_modelo_relacional.sql`:

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS clientes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS pedidos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  cliente_id INTEGER NOT NULL REFERENCES clientes(id),
  estado TEXT NOT NULL DEFAULT 'PAGADO',
  creado_en TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS items_pedido (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pedido_id INTEGER NOT NULL REFERENCES pedidos(id) ON DELETE CASCADE,
  producto_id INTEGER NOT NULL REFERENCES productos(id),
  cantidad INTEGER NOT NULL CHECK (cantidad > 0),
  precio_unitario_centavos INTEGER NOT NULL CHECK (precio_unitario_centavos >= 0)
);
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 aurora.db < 13_modelo_relacional.sql && sqlite3 aurora.db ".tables"
```

Acabas de crear el modelo relacional profesional de Tienda Aurora dentro de `aurora.db`.

**Salida esperada:**
```text
clientes  items_pedido  pedidos  productos
```

> **Trampa común:** Olvidar guardar el precio histórico en `items_pedido`: si subes el precio del café el próximo mes, tus ventas pasadas cambiarían de total.

**Si algo falla:**
- **SQLite no valida claves foráneas por defecto:** Recuerda ejecutar `PRAGMA foreign_keys = ON;` en cada conexión (en PostgreSQL siempre están activas).

#### Ejercicio verificable 1
¿Por qué guardamos `precio_unitario_centavos` dentro de `items_pedido` aunque `productos` ya tiene `precio_centavos`?

**Respuesta esperada:** Para conservar el precio exacto al que se vendió el producto en ese momento histórico aunque el catálogo cambie después

</details>

### Tema 2: Poblar clientes, pedidos e ítems verificando integridad referencial · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- insertar 3 clientes (incluyendo 1 cliente sin pedidos todavía): Nos permitirá ver la diferencia real entre `INNER JOIN` y `LEFT JOIN`
- insertar 3 pedidos con múltiples ítems: Usando IDs reales de `productos` en `aurora.db`
- verificar conteo en las 4 tablas: Confirmas que toda la tienda tiene datos coherentes

**Problema real:** Intentar insertar un pedido con `cliente_id = 999` que no existe rompe la integridad si no hay `FOREIGN KEY`.

**Modelo mental:** La clave foránea es un guardia en la puerta de `pedidos`: comprueba que el `cliente_id` exista en `clientes` antes de aceptar la compra.

#### Cómo funciona

```mermaid
flowchart LR
  Ins["INSERT pedidos (cliente_id=1)"] --> FK{"¿Existe cliente 1?"}
  FK -->|"Sí"| Ok["Guardado"]
  FK -->|"No"| Err["FOREIGN KEY constraint failed"]
```

1. **Insertar 3 clientes (incluyendo 1 cliente sin pedidos todavía):** Nos permitirá ver la diferencia real entre `INNER JOIN` y `LEFT JOIN`.
2. **Insertar 3 pedidos con múltiples ítems:** Usando IDs reales de `productos` en `aurora.db`.
3. **Verificar conteo en las 4 tablas:** Confirmas que toda la tienda tiene datos coherentes.

#### Conceptos clave
- **Integridad referencial:** Garantía de que no existen filas huérfanas apuntando a registros inexistentes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `14_datos_pedidos.sql`:

```sql
PRAGMA foreign_keys = ON;
INSERT OR IGNORE INTO clientes (id, nombre, email) VALUES
  (1, 'Ana Lopez', 'ana@aurora.com'),
  (2, 'Luis Perez', 'luis@aurora.com'),
  (3, 'Sofia Ruiz', 'sofia@aurora.com');

INSERT OR IGNORE INTO pedidos (id, cliente_id, estado, creado_en) VALUES
  (1, 1, 'PAGADO', '2026-01-10'),
  (2, 1, 'PAGADO', '2026-02-14'),
  (3, 2, 'ENVIADO', '2026-02-20');

INSERT OR IGNORE INTO items_pedido (id, pedido_id, producto_id, cantidad, precio_unitario_centavos) VALUES
  (1, 1, 1, 2, 1490),
  (2, 1, 2, 1, 2990),
  (3, 2, 3, 1, 8990),
  (4, 3, 1, 1, 1490),
  (5, 3, 4, 2, 3450);

SELECT (SELECT COUNT(*) FROM clientes) AS clientes, (SELECT COUNT(*) FROM pedidos) AS pedidos, (SELECT COUNT(*) FROM items_pedido) AS items;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 14_datos_pedidos.sql
```

Fíjate en Sofía (`id = 3`): existe como cliente pero aún no tiene pedidos, lo cual será clave en el próximo módulo.

**Salida esperada:**
```text
clientes  pedidos  items
3         3        5
```

> **Trampa común:** Usar `ON DELETE CASCADE` sin pensar en `clientes -> pedidos`: borrar un cliente borraría su historial contable y fiscal. Úsalo solo en hijos dependientes como `pedidos -> items_pedido`.

**Si algo falla:**
- **Error `FOREIGN KEY constraint failed`:** Asegúrate de haber ejecutado `13_modelo_relacional.sql` y que los IDs referenciados existen.

#### Ejercicio verificable 2
¿Por qué `ON DELETE CASCADE` tiene sentido entre `pedidos` e `items_pedido`, pero suele evitarse entre `clientes` y `pedidos`?

**Respuesta esperada:** Porque los ítems no existen sin su pedido, mientras borrar un cliente no debería destruir el historial financiero de pedidos

</details>

### Tema 3: Restricciones de negocio: CHECK, UNIQUE compuesto y valores DEFAULT · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- añadir índice único compuesto `(pedido_id, producto_id)`: Blinda `items_pedido` contra duplicados
- preferir `check` para estados permitidos: Ejemplo: `estado IN ("PENDIENTE","PAGADO","ENVIADO","CANCELADO")`
- comprobar las reglas con `.schema`: Inspecciona el contrato real guardado en `aurora.db`

**Problema real:** Dos peticiones concurrentes insertan dos filas duplicadas del mismo producto dentro del mismo pedido.

**Modelo mental:** Un `UNIQUE(pedido_id, producto_id)` impide duplicar el mismo producto en el mismo pedido obligando a sumar la `cantidad`.

#### Cómo funciona

```mermaid
flowchart LR
  Write["INSERT duplicado"] --> UQ["UNIQUE(pedido_id, producto_id)"] --> Block["Rechazado automáticamente"]
```

1. **Añadir índice único compuesto `(pedido_id, producto_id)`:** Blinda `items_pedido` contra duplicados.
2. **Preferir `CHECK` para estados permitidos:** Ejemplo: `estado IN ("PENDIENTE","PAGADO","ENVIADO","CANCELADO")`.
3. **Comprobar las reglas con `.schema`:** Inspecciona el contrato real guardado en `aurora.db`.

#### Conceptos clave
- **Restricción `UNIQUE` compuesta:** Impide que se repita la misma combinación de dos o más columnas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `15_restricciones.sql`:

```sql
CREATE UNIQUE INDEX IF NOT EXISTS uq_pedido_producto
ON items_pedido (pedido_id, producto_id);

SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' AND name = 'uq_pedido_producto';
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 15_restricciones.sql
```

Ahora ni siquiera un error de concurrencia puede meter dos líneas distintas para el mismo café dentro del mismo pedido.

**Salida esperada:**
```text
name                tbl_name
uq_pedido_producto  items_pedido
```

**Trampa común:** Confiar solo en validaciones `if` del código backend sin restricciones en base de datos.

**Si algo falla:**
- **¿Puedo añadir `CHECK` en PostgreSQL después de crear la tabla?** Sí, con `ALTER TABLE pedidos ADD CONSTRAINT chk_estado CHECK (...)`.

#### Ejercicio verificable 3
¿Qué garantiza `CREATE UNIQUE INDEX uq_pedido_producto ON items_pedido (pedido_id, producto_id)`?

**Respuesta esperada:** Impide insertar dos filas del mismo producto dentro de un mismo pedido y acelera búsquedas por esas columnas

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Por qué no meter todo en una tabla gigante (1FN, 2FN y 3FN sin fórmulas raras)**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien ejecuta `UPDATE usuarios SET activo = false;` olvidando la cláusula `WHERE` fuera de una transacción. ¿Qué práctica de seguridad previa (`BEGIN; SELECT ...;`) evita el desastre?

#### Procedimiento recomendado antes de programar (Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Diseño relacional desde cero: normalización (1FN–3FN) y claves foráneas** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 3](/curso/sql/3) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 5](/curso/sql/5).
