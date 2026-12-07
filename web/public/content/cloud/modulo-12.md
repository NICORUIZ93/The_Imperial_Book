# Módulo 12: Bases de datos relacionales con RDS (PostgreSQL real)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Bases de datos relacionales con RDS (PostgreSQL real)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **RDS Instance y cuándo elegir SQL sobre NoSQL**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Bases de datos relacionales con RDS (PostgreSQL real)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **Bases de datos relacionales con RDS (PostgreSQL real)**.

**Ficha conceptual (las 5 preguntas clave para Bases de datos relacionales con RDS (PostgreSQL real)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Bases de datos relacionales con RDS (PostgreSQL real)** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Bases de datos relacionales con RDS (PostgreSQL real)** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **Bases de datos relacionales con RDS (PostgreSQL real)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Bases de datos relacionales con RDS (PostgreSQL real)**. |


### Tema 1: RDS Instance y cuándo elegir SQL sobre NoSQL · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Aprovisionar una instancia relacional de PostgreSQL en Amazon RDS y esperar a que pase a estado disponible (`db-instance-available`).
- Diseñar y crear el esquema relacional de facturación de RutaFlow (`clientes`, `facturas` y `pagos`) con llaves foráneas que garanticen integridad referencial.
- Justificar técnicamente cuándo elegir RDS (SQL con transacciones ACID y joins) frente a DynamoDB (NoSQL con patrones de acceso acotados).

*Prerrequisitos: Módulo 4 completo.*

**Problema real:** El equipo de finanzas de RutaFlow necesita conciliar pagos parciales contra facturas y cruzar montos por cliente en reportes mensuales ad hoc. Intentar modelar esto en DynamoDB obligaría a duplicar datos manualmente, hacer múltiples escaneos costosos y arriesgar inconsistencias si un pago se registra sin actualizar el saldo de su factura.

**Modelo mental:** DynamoDB es un casillero ultrarrápido donde siempre sabes exactamente en qué cajón buscar; RDS (PostgreSQL) es una contabilidad relacional con reglas estrictas donde el motor impide registrar una factura de un cliente inexistente y te permite cruzar tablas con total flexibilidad.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    A["RDS (SQL)"] --> A1["relaciones complejas, joins, transacciones ACID multi-fila, consultas ad hoc"]
    B["DynamoDB (NoSQL)"] --> B1["patrón de acceso conocido y simple, escala horizontal ilimitada"]
```

1. **RDS (SQL) para integridad relacional:** Elige una base relacional gestionada cuando tus datos tienen relaciones complejas, necesitas `JOIN` frecuentes, consultas exploratorias *ad hoc* o transacciones ACID que modifican varias tablas de forma atómica (como facturación).
2. **DynamoDB (NoSQL) para escala predecible:** Elige NoSQL cuando conoces de antemano tus patrones de acceso por clave y necesitas latencia constante de un dígito de milisegundo con escalado horizontal prácticamente ilimitado.
3. **Criterio arquitectónico:** No es una guerra de tecnologías sino de patrones de acceso; muchos sistemas reales combinan DynamoDB para eventos de alto tráfico y RDS para contabilidad.

#### Conceptos clave
- **Amazon RDS:** Servicio gestionado de bases de datos relacionales (como PostgreSQL o MySQL) que automatiza aprovisionamiento, parches, respaldos y recuperación.
- **Integridad referencial (`REFERENCES`):** Restricción declarada mediante llaves foráneas que impide insertar registros huérfanos (por ejemplo, una factura sin un cliente válido en `clientes`).
- **Transacción ACID:** Conjunto de operaciones que se ejecutan de forma atómica, consistente, aislada y durable, garantizando que cambios multi-tabla (como registrar un pago y actualizar una factura) se completen juntos o se reviertan por completo.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws rds create-db-instance --db-instance-identifier mi-postgres --db-instance-class db.t3.micro --engine postgres --master-username admin --master-user-password admin123 --allocated-storage 20
aws rds wait db-instance-available --db-instance-identifier mi-postgres
```

```bash
aws rds create-db-instance --db-instance-identifier rutaflow-facturacion --db-instance-class db.t3.micro \
  --engine postgres --master-username admin --master-user-password admin123 --allocated-storage 20
aws rds wait db-instance-available --db-instance-identifier rutaflow-facturacion
psql -h localhost -U admin -d postgres -c "
CREATE TABLE clientes (id SERIAL PRIMARY KEY, nombre TEXT);
CREATE TABLE facturas (id SERIAL PRIMARY KEY, cliente_id INT REFERENCES clientes(id), shipment_id TEXT, monto NUMERIC);
CREATE TABLE pagos (id SERIAL PRIMARY KEY, factura_id INT REFERENCES facturas(id), monto NUMERIC);
"
```

> **Trampa común:** Intentar conectarse con `psql` inmediatamente después de ejecutar `create-db-instance` sin esperar a `aws rds wait db-instance-available`, o usar tipos de punto flotante (`FLOAT`) en lugar de `NUMERIC` para montos monetarios, lo que introduce errores de redondeo en facturación.

#### Ejercicio verificable 1

En el esquema creado en `rutaflow-facturacion`, ¿qué ocurre si intentas insertar una fila en `facturas` con `cliente_id = 999` cuando la tabla `clientes` está vacía, y qué ventaja ofrece esto respecto a almacenar el mismo documento en DynamoDB?

**Respuesta esperada:** PostgreSQL rechaza el `INSERT` con un error de violación de llave foránea (`foreign key constraint`) porque el cliente `999` no existe en `clientes`. Esto garantiza integridad referencial a nivel de motor de base de datos, evitando facturas huérfanas sin depender de validaciones frágiles en cada microservicio, algo que DynamoDB no impone de forma nativa.

</details>

### Tema 2: Snapshots y restore · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Crear un snapshot manual de la instancia `rutaflow-facturacion` y esperar su disponibilidad con `aws rds wait db-snapshot-available`.
- Restaurar un snapshot en una instancia nueva e independiente (`rutaflow-facturacion-restaurada`) sin alterar la instancia original.
- Verificar mediante `psql` que los datos de `facturas` se conservan intactos tras la restauración.

*Prerrequisitos: Tema 1 de este módulo.*

**Problema real:** Durante una tarea de soporte, un operador ejecuta un `DELETE FROM facturas` olvidando la cláusula `WHERE` en producción. Sin un snapshot reciente y un procedimiento ensayado de restore, el equipo no puede recuperar el histórico de facturación ni aislar los datos borrados sin arriesgarse a sobrescribir transacciones legítimas posteriores.

**Modelo mental:** Un snapshot de RDS es una fotografía inmutable del volumen de la base de datos en un instante preciso; restaurarlo nunca "rebobina" la base original en sitio, sino que levanta un clon independiente donde puedes inspeccionar, rescatar filas o promoverlo como nueva instancia principal.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    I["rutaflow-facturacion
(instancia original)"] -->|"create-db-snapshot"| S["snap-facturacion-001"]
    S -->|"restore-db-instance-from-db-snapshot"| R["rutaflow-facturacion-restaurada
(instancia NUEVA, independiente)"]
    I -.->|"nunca se toca durante el restore"| I
```

1. **Captura puntual con `create-db-snapshot`:** RDS toma una instantánea consistente (`snap-facturacion-001`) del almacenamiento de `rutaflow-facturacion` en un momento dado y la guarda de forma duradera.
2. **Restauración no destructiva:** Al ejecutar `restore-db-instance-from-db-snapshot`, RDS no sobrescribe la base en producción; crea una instancia completamente nueva e independiente (`rutaflow-facturacion-restaurada`).
3. **Seguridad operativa:** Porque la instancia original nunca se toca durante el restore, puedes verificar datos, auditar incidentes o probar migraciones sobre la copia antes de decidir si conmutas la aplicación al nuevo endpoint.

#### Conceptos clave
- **DB Snapshot:** Copia puntual e inmutable del almacenamiento completo de una instancia RDS, conservada de forma independiente del ciclo de vida de la instancia si se crea manualmente.
- **Restore fuera de sitio (out-of-place):** Mecanismo de RDS por el cual `restore-db-instance-from-db-snapshot` siempre crea una instancia nueva con un identificador y endpoint propios, dejando intacta la instancia original.
- **RPO (Recovery Point Objective):** Cantidad máxima de datos (medida en tiempo) que una organización tolera perder entre el último respaldo válido y el momento de un incidente.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```bash
aws rds create-db-snapshot --db-instance-identifier mi-postgres --db-snapshot-identifier snap-001
aws rds restore-db-instance-from-db-snapshot --db-instance-identifier mi-postgres-2 --db-snapshot-identifier snap-001
```

```bash
aws rds create-db-snapshot --db-instance-identifier mi-postgres --db-snapshot-identifier snap-001
aws rds restore-db-instance-from-db-snapshot --db-instance-identifier mi-postgres-2 --db-snapshot-identifier snap-001
# mi-postgres-2 es una instancia NUEVA e independiente; mi-postgres original permanece intacta
```

```bash
aws rds create-db-snapshot --db-instance-identifier rutaflow-facturacion --db-snapshot-identifier snap-facturacion-001
aws rds wait db-snapshot-available --db-snapshot-identifier snap-facturacion-001
aws rds restore-db-instance-from-db-snapshot --db-instance-identifier rutaflow-facturacion-restaurada --db-snapshot-identifier snap-facturacion-001
aws rds wait db-instance-available --db-instance-identifier rutaflow-facturacion-restaurada
psql -h localhost -U admin -d postgres -c "SELECT count(*) FROM facturas;"
```

> **Trampa común:** Intentar pasar el mismo `--db-instance-identifier` de la instancia original al comando `restore-db-instance-from-db-snapshot` pensando que la sobrescribirá. RDS rechaza identificadores duplicados; además, en AWS real, una instancia restaurada adopta el security group por defecto si no se especifica explícitamente el de producción.

#### Ejercicio verificable 2

Tras restaurar `snap-facturacion-001` en `rutaflow-facturacion-restaurada`, ¿qué sucede con las facturas insertadas en `rutaflow-facturacion` después de tomar el snapshot y cómo afecta el restore a la instancia original?

**Respuesta esperada:** La instancia original `rutaflow-facturacion` no se modifica ni se reinicia durante el restore; sigue teniendo las facturas nuevas. En cambio, `rutaflow-facturacion-restaurada` contiene exactamente el estado que existía en el momento en que se creó `snap-facturacion-001`, por lo que no incluye las inserciones posteriores al snapshot.

</details>

### Tema 3: Migrations · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos

Al finalizar este tema podrás:

- Evolucionar el esquema de `facturas` agregando la columna `estado_pago` mediante una migración SQL versionada (`V1__agregar_estado_pago.sql`).
- Registrar las migraciones aplicadas en una tabla de control (`migraciones_aplicadas`) para evitar ejecuciones duplicadas.
- Verificar la idempotencia del script comprobando qué ocurre cuando se vuelve a ejecutar por accidente en el mismo entorno.

*Prerrequisitos: Tema 1 de este módulo.*

**Problema real:** Un desarrollador ejecuta un `ALTER TABLE` manual en su entorno local y en staging, pero olvida correrlo en producción antes del despliegue. Al subir la nueva versión de RutaFlow, todas las consultas de facturación fallan con `column "estado_pago" does not exist`, provocando una caída inmediata del servicio.

**Modelo mental:** Las migraciones son el historial de commits de tu esquema de base de datos: cada archivo numerado (`V1`, `V2`, ...) se aplica una sola vez en orden estricto y queda anotado en una tabla de auditoría para que dev, staging y producción tengan exactamente la misma estructura.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    V1["V1__agregar_estado_pago.sql"] --> D1["aplicado en dev, staging, producción, en ese orden rastreado"]
    D1 --> V2["V2__agregar_fecha_pago.sql"] --> D2["aplicado consistentemente después de V1 en cada entorno"]
```

1. **Cambios de esquema versionados en orden:** Cada alteración SQL vive en un archivo inmutable numerado (`V1__agregar_estado_pago.sql`, luego `V2__agregar_fecha_pago.sql`) y la herramienta de migraciones registra en una tabla de control cuáles ya se aplicaron.
2. **Ejecución idéntica en todos los entornos:** `V1` se ejecuta exactamente igual en `dev`, `staging` y `producción`, y `V2` siempre corre después de `V1`, eliminando columnas faltantes por cambios hechos a mano en consola.
3. **Causa y efecto en despliegues:** Automatizar las migraciones garantiza que el código desplegado y el esquema de la base de datos evolucionen sincronizados y sean reproducibles desde cero.

#### Conceptos clave
- **Migración de esquema:** Script SQL versionado e inmutable que describe una transición incremental de la estructura de la base de datos (tablas, columnas, índices o restricciones).
- **Tabla de control de migraciones:** Tabla interna (como `migraciones_aplicadas`, o `flyway_schema_history` en Flyway) que registra qué versiones ya se ejecutaron en ese entorno para no repetirlas.
- **Idempotencia (en migraciones):** Propiedad que garantiza que ejecutar el proceso de migración múltiples veces produce el mismo estado final sin fallar ni corromper datos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

```sql
-- V1__agregar_estado_pago.sql
ALTER TABLE facturas ADD COLUMN estado_pago TEXT DEFAULT 'pendiente';
```

```bash
mkdir ejemplo && cd ejemplo && floci start
```

```bash
psql -h localhost -U admin -d postgres -c "
CREATE TABLE IF NOT EXISTS migraciones_aplicadas (version INT PRIMARY KEY, aplicada_en TIMESTAMP DEFAULT now());
"
psql -h localhost -U admin -d postgres -c "
DO \$\$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM migraciones_aplicadas WHERE version = 1) THEN
    ALTER TABLE facturas ADD COLUMN estado_pago TEXT DEFAULT 'pendiente';
    INSERT INTO migraciones_aplicadas (version) VALUES (1);
  END IF;
END \$\$;
"
```

**Trampa común:** Editar un archivo de migración ya aplicado en producción (`V1__...`) en lugar de crear una nueva versión (`V2__...`). En entornos donde `V1` ya figura en la tabla de control, los cambios editados nunca se aplican, generando divergencia silenciosa entre entornos (schema drift).

#### Ejercicio verificable 3

¿Qué ocurre si ejecutas exactamente dos veces el bloque `DO $$ ... END $$;` de la migración versión `1` sobre `rutaflow-facturacion`, y qué pasaría si en su lugar corrieras dos veces el `ALTER TABLE` suelto sin la tabla `migraciones_aplicadas`?

**Respuesta esperada:** Con el bloque `DO $$ ... END $$;`, la primera ejecución agrega la columna `estado_pago` e inserta `version = 1` en `migraciones_aplicadas`; la segunda ejecución detecta que `version = 1` ya existe y termina sin error ni cambios (idempotente). Si corrieras el `ALTER TABLE` suelto dos veces, la segunda fallaría con un error de PostgreSQL indicando que la columna `estado_pago` ya existe.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **RDS Instance y cuándo elegir SQL sobre NoSQL**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Bases de datos relacionales con RDS (PostgreSQL real)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un bucket de almacenamiento o base de datos se crea con acceso público (`0.0.0.0/0`) durante pruebas y nunca se restringe a la subred privada.

#### Procedimiento recomendado antes de programar (Bases de datos relacionales con RDS (PostgreSQL real))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Bases de datos relacionales con RDS (PostgreSQL real)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Bases de datos relacionales con RDS (PostgreSQL real)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos relacionales con RDS (PostgreSQL real)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Bases de datos relacionales con RDS (PostgreSQL real)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Bases de datos relacionales con RDS (PostgreSQL real)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Bases de datos relacionales con RDS (PostgreSQL real)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En bases de datos relacionales, las consultas declarativas filtran primero (`WHERE`) antes de agrupar (`GROUP BY`) o proyectar; los índices B-Tree reducen búsquedas de \(O(n)\) a \(O(\log n)\) y las transacciones ACID garantizan atomicidad y aislamiento ante concurrencia.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Valida el plan de ejecución (`EXPLAIN ANALYZE`), el conteo de filas devueltas y que las restricciones `PK`/`FK` se mantengan íntegras.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 11](/curso/cloud/11) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 13](/curso/cloud/13).
