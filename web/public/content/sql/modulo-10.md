# Módulo 10: Vistas (VIEW), Triggers de auditoría y funciones/procedimientos

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Vistas (VIEW): simplificar consultas repetitivas y proteger columnas sensibles**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Una base de datos relacional opera sobre **conjuntos y álgebra relacional**, no fila por fila como un bucle imperativo. Las cláusulas `FROM`, `JOIN`, `WHERE`, `GROUP BY`, `HAVING` y `SELECT` tienen un orden lógico de evaluación distinto al orden en que las escribes; comprender ese orden y cómo el optimizador usa los índices (B-Tree) evita errores silenciosos y consultas lentas. En este módulo aplicas exactamente ese principio al trabajar con **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos**.

**Ficha conceptual (las 5 preguntas clave para Vistas (VIEW), Triggers de auditoría y funciones/procedimientos):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** dentro de `sql`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** en proyectos de sql. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `sql`. |
| **Por qué se aplica aquí** | Porque dominar **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos**. |


### Tema 1: Vistas (VIEW): simplificar consultas repetitivas y proteger columnas sensibles · Intermedio · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `v_resumen_pedidos` sobre `aurora.db`: Unifica cliente, fecha, estado y total en dólares
- consultar la vista como cualquier tabla normal: Permite aplicar `WHERE`, `ORDER BY` y `LIMIT` encima
- conocer vistas materializadas en postgresql: Guardan el resultado precalculado en disco para dashboards masivos (`REFRESH MATERIALIZED VIEW`)

**Problema real:** Cambias una columna interna y tienes que perseguir 15 consultas copiadas por todo el proyecto.

**Modelo mental:** Una **Vista** es una consulta guardada que se comporta como una tabla virtual: siempre muestra datos en vivo y puede ocultar columnas privadas (como contraseñas o emails).

#### Cómo funciona

```mermaid
flowchart LR
  Tab["pedidos + clientes + items_pedido"] --> V["VIEW v_resumen_pedidos"] --> Rep["SELECT * FROM v_resumen_pedidos"]
```

1. **Crear `v_resumen_pedidos` sobre `aurora.db`:** Unifica cliente, fecha, estado y total en dólares.
2. **Consultar la vista como cualquier tabla normal:** Permite aplicar `WHERE`, `ORDER BY` y `LIMIT` encima.
3. **Conocer Vistas Materializadas en PostgreSQL:** Guardan el resultado precalculado en disco para dashboards masivos (`REFRESH MATERIALIZED VIEW`).

#### Conceptos clave
- **`VIEW`:** Consulta almacenada bajo un nombre que actúa como tabla virtual siempre actualizada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `31_vista_resumen.sql`:

```sql
CREATE VIEW IF NOT EXISTS v_resumen_pedidos AS
SELECT p.id AS pedido_id,
       c.nombre AS cliente,
       p.estado,
       p.creado_en,
       ROUND(SUM(i.cantidad * i.precio_unitario_centavos) / 100.0, 2) AS total_usd
FROM pedidos p
JOIN clientes c ON c.id = p.cliente_id
JOIN items_pedido i ON i.pedido_id = p.id
GROUP BY p.id, c.nombre, p.estado, p.creado_en;

SELECT * FROM v_resumen_pedidos ORDER BY pedido_id;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 31_vista_resumen.sql
```

Cualquier reporte o analista ahora consulta `v_resumen_pedidos` en una línea sin volver a escribir 3 `JOIN`s.

**Salida esperada:**
```text
4 pedidos listados con cliente, estado, fecha y total_usd exacto
```

> **Trampa común:** Anidar vistas encima de vistas encima de vistas (4 niveles): oculta joins redundantes y vuelve imposible depurar el rendimiento.

**Si algo falla:**
- **Para modificar una vista:** Usa `DROP VIEW IF EXISTS v_resumen_pedidos; CREATE VIEW ...` (o `CREATE OR REPLACE VIEW` en PostgreSQL).

#### Ejercicio verificable 1
¿Qué diferencia existe entre una `VIEW` normal y una `MATERIALIZED VIEW` (en PostgreSQL)?

**Respuesta esperada:** La VIEW normal calcula los datos al vuelo en cada consulta, mientras la MATERIALIZED VIEW almacena físicamente el resultado precalculado y se actualiza con REFRESH

</details>

### Tema 2: Triggers: auditoría automática de cambios críticos de precio · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear la tabla `auditoria_precios` y el trigger `after update of precio_centavos`: Se dispara únicamente cuando cambia el precio, no al cambiar el stock
- probar cambiando el precio del café: Verificas que la fila de auditoría aparece sola
- restringir triggers a auditoría/integridad: Evita esconder reglas de negocio complejas o llamadas externas dentro de triggers

**Problema real:** Un precio aparece en `$1.00` por error y nadie sabe cuándo ni cuál era el precio anterior.

**Modelo mental:** Un **Trigger** es un sensor automático en la puerta de la tabla: apenas ocurre un `UPDATE` en `precio_centavos`, anota `OLD.precio_centavos` y `NEW.precio_centavos` en `auditoria_precios`.

#### Cómo funciona

```mermaid
flowchart LR
  Upd["UPDATE productos SET precio_centavos=..."] -->|"AFTER UPDATE"| Trg["Trigger trg_auditoria_precio"] --> Aud["INSERT auditoria_precios"]
```

1. **Crear la tabla `auditoria_precios` y el trigger `AFTER UPDATE OF precio_centavos`:** Se dispara únicamente cuando cambia el precio, no al cambiar el stock.
2. **Probar cambiando el precio del café:** Verificas que la fila de auditoría aparece sola.
3. **Restringir triggers a auditoría/integridad:** Evita esconder reglas de negocio complejas o llamadas externas dentro de triggers.

#### Conceptos clave
- **`TRIGGER`:** Bloque SQL que el motor ejecuta automáticamente antes o después de un `INSERT`, `UPDATE` o `DELETE`.
- **`OLD` / `NEW`:** Referencias a los valores de la fila antes (`OLD`) y después (`NEW`) del cambio.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `32_trigger_auditoria.sql`:

```sql
CREATE TABLE IF NOT EXISTS auditoria_precios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  sku TEXT NOT NULL,
  precio_anterior INTEGER NOT NULL,
  precio_nuevo INTEGER NOT NULL,
  cambiado_en TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TRIGGER IF NOT EXISTS trg_auditoria_precio
AFTER UPDATE OF precio_centavos ON productos
WHEN OLD.precio_centavos <> NEW.precio_centavos
BEGIN
  INSERT INTO auditoria_precios (sku, precio_anterior, precio_nuevo)
  VALUES (NEW.sku, OLD.precio_centavos, NEW.precio_centavos);
END;

UPDATE productos SET precio_centavos = 1590 WHERE sku = 'CAF-001';
SELECT sku, precio_anterior, precio_nuevo FROM auditoria_precios;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 32_trigger_auditoria.sql
```

Con la cláusula `WHEN OLD.precio_centavos <> NEW.precio_centavos`, si alguien actualiza con el mismo precio no ensucia la auditoría.

**Salida esperada:**
```text
sku      precio_anterior  precio_nuevo
CAF-001  1490             1590
```

> **Trampa común:** Poner lógica de negocio en cascada dentro de triggers que disparan otros triggers: vuelve el sistema imposible de depurar y probar.

**Si algo falla:**
- **Nota de diseño:** Mantén la lógica de negocio en tu backend versionado y reserva triggers para auditoría o sellos de tiempo (`updated_at`).

#### Ejercicio verificable 2
En un trigger `AFTER UPDATE`, ¿qué contienen los registros especiales `OLD` y `NEW`?

**Respuesta esperada:** OLD contiene los valores de la fila antes de la actualización y NEW contiene los valores después de la actualización

</details>

### Tema 3: Procedimientos almacenados y cuándo dejar lógica en SQL vs en el backend · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar sql para agregaciones, filtros y migraciones masivas: Evita mover millones de filas por la red innecesariamente
- usar el backend para reglas que cambian a menudo o llaman apis externas: Mejor testing, Git, CI/CD y escalado horizontal
- documentar siempre las funciones sql dentro de migraciones versionadas: Nunca edites funciones a mano directo en producción

**Problema real:** Un equipo mete el 100 % de las reglas de la empresa en 400 procedimientos almacenados imposibles de versionar, depurar o escalar horizontalmente.

**Modelo mental:** La base de datos es el recurso más difícil de escalar: déjale lo que hace mejor (integridad, agregaciones, operaciones intensivas de datos) y deja la orquestación de negocio en tu backend.

#### Cómo funciona

```mermaid
flowchart LR
  DB["En SQL: integridad, joins, agregaciones, batches"] --- App["En Backend: reglas cambiantes, APIs, tests rápidos"]
```

1. **Usar SQL para agregaciones, filtros y migraciones masivas:** Evita mover millones de filas por la red innecesariamente.
2. **Usar el backend para reglas que cambian a menudo o llaman APIs externas:** Mejor testing, Git, CI/CD y escalado horizontal.
3. **Documentar siempre las funciones SQL dentro de migraciones versionadas:** Nunca edites funciones a mano directo en producción.

#### Conceptos clave
- **Procedimiento almacenado:** Rutina escrita en el lenguaje procedural del motor (ej. PL/pgSQL) almacenada dentro de la base de datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/sql/tienda-aurora` y crea o actualiza `33_resumen_objetos.sql`:

```sql
SELECT type, name, tbl_name
FROM sqlite_master
WHERE type IN ('table', 'view', 'trigger', 'index')
  AND name NOT LIKE 'sqlite_%'
ORDER BY type, name;
```

Ejecuta en tu terminal dentro de `~/labs/sql/tienda-aurora`:

```bash
sqlite3 -header -column aurora.db < 33_resumen_objetos.sql
```

Inspeccionas todo el diccionario de datos (`sqlite_master`) que has ido construyendo paso a paso en `aurora.db`.

**Salida esperada:**
```text
Lista ordenada de índices, tablas, triggers y vistas creados en aurora.db
```

**Trampa común:** Editar vistas o funciones directo en la base de datos de producción sin guardar el SQL en Git: en el próximo despliegue se pierden o quedan divergentes.

**Si algo falla:**
- **Equivalente en PostgreSQL:** Usa `information_schema.tables` o `\dt`, `\dv`, `\di` en `psql`.

#### Ejercicio verificable 3
¿Por qué suele desaconsejarse poner toda la lógica de negocio cambiante dentro de procedimientos almacenados?

**Respuesta esperada:** Porque dificulta el versionado, las pruebas unitarias y el escalado horizontal, sobrecargando la base de datos

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Vistas (VIEW): simplificar consultas repetitivas y proteger columnas sensibles**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Alguien ejecuta `UPDATE usuarios SET activo = false;` olvidando la cláusula `WHERE` fuera de una transacción. ¿Qué práctica de seguridad previa (`BEGIN; SELECT ...;`) evita el desastre?

#### Procedimiento recomendado antes de programar (Vistas (VIEW), Triggers de auditoría y funciones/procedimientos)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Vistas (VIEW), Triggers de auditoría y funciones/procedimientos** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 9](/curso/sql/9) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 11](/curso/sql/11).
