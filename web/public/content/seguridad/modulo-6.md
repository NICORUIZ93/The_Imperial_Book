# Módulo 6: Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **OWASP API Top 10: Mass Assignment, exposición excesiva y Rate Limiting**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)**.

**Ficha conceptual (las 5 preguntas clave para Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)**. |


### Tema 1: OWASP API Top 10: Mass Assignment, exposición excesiva y Rate Limiting · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- filtrar estrictamente los campos permitidos al crear o actualizar: Cero Mass Assignment
- proyectar explícitamente los campos devueltos en respuestas json: Nunca expongas `passwordHash` ni banderas internas
- aplicar rate limiting por ip/usuario y límites de paginación (`limit <= 100`): Previene raspado masivo y DoS

**Problema real:** Un usuario envía `{"nombre":"Ana","esAdmin":true}` al editar su perfil y el backend copia `req.body` directo a la BD convirtiéndola en administradora.

**Modelo mental:** Usa siempre **DTOs explícitos** de entrada (solo `nombre`) y **DTOs explícitos** de salida (nunca serialices la entidad `Usuario` completa con `passwordHash` ni campos internos).

#### Cómo funciona

```mermaid
flowchart LR
  In["JSON entrante"] -->|"DTO Entrada (lista blanca)"| Dom["Dominio"] -->|"DTO Salida (sin campos internos)"| Out["JSON saliente"]
```

1. **Filtrar estrictamente los campos permitidos al crear o actualizar:** Cero Mass Assignment.
2. **Proyectar explícitamente los campos devueltos en respuestas JSON:** Nunca expongas `passwordHash` ni banderas internas.
3. **Aplicar Rate Limiting por IP/usuario y límites de paginación (`limit <= 100`):** Previene raspado masivo y DoS.

#### Conceptos clave
- **Mass Assignment (BOPLA):** Vulnerabilidad donde el cliente logra modificar propiedades internas protegidas (como `rol`, `saldo`, `verificado`) enviándolas en el JSON.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `src/14_anti_mass_assignment.mjs`:

```js
export function extraerPerfilEditable(body) {
  const nombre = typeof body?.nombre === 'string' ? body.nombre.trim().slice(0, 80) : '';
  if (!nombre) throw new Error('Nombre requerido');
  return { nombre };
}
console.log(extraerPerfilEditable({ nombre: 'Ana', esAdmin: true, saldo: 999999 }));
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
node src/14_anti_mass_assignment.mjs
```

Aunque el atacante inyecte `esAdmin: true` y `saldo: 999999`, la función los ignora por completo devolviendo solo `{ nombre: "Ana" }`.

**Salida esperada:**
```text
{ nombre: 'Ana' }
```

> **Trampa común:** Hacer `await db.users.update({ where: { id }, data: req.body })` sin proyectar campos permitidos.

**Si algo falla:**
- **En GraphQL:** Además limita profundidad máxima de consulta (*query depth*) y complejidad para evitar consultas anidadas infinitas.

#### Ejercicio verificable 1
¿Cómo se elimina de raíz la vulnerabilidad de *Mass Assignment* al recibir un JSON de actualización de perfil?

**Respuesta esperada:** Mapeando explícitamente solo los campos permitidos mediante un DTO/esquema de lista blanca en lugar de pasar req.body directo al modelo o BD

</details>

### Tema 2: Gestión de secretos en todo el ciclo de vida y rotación sin caídas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- separar secretos por entorno (`dev`, `staging`, `prod`): Nunca uses una clave de producción en local
- habilitar auditoría de acceso a secretos: Sabes qué servicio leyó qué secreto y cuándo
- practicar la rotación antes de necesitarla en una emergencia: Músculo operativo probado

**Problema real:** Un secreto compartido por 5 servicios nunca se rota en 4 años por miedo a tumbar producción.

**Modelo mental:** Usa un gestor dedicado (AWS Secrets Manager, GCP Secret Manager, Vault) + **rotación en dos pasos (dual-key)**: aceptas temporalmente clave vieja y nueva (o JWKS), rotas emisores y retiras la vieja sin 1 segundo de corte.

#### Cómo funciona

```mermaid
flowchart LR
  K1["1. Clave A activa"] --> K2["2. Aceptar A + B y emitir con B"] --> K3["3. Revocar A (0 downtime)"]
```

1. **Separar secretos por entorno (`dev`, `staging`, `prod`):** Nunca uses una clave de producción en local.
2. **Habilitar auditoría de acceso a secretos:** Sabes qué servicio leyó qué secreto y cuándo.
3. **Practicar la rotación antes de necesitarla en una emergencia:** Músculo operativo probado.

#### Conceptos clave
- **Rotación dual-key:** Patrón de rotación sin downtime donde durante una ventana corta se aceptan tanto la clave saliente como la entrante antes de revocar la antigua.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/gestion-secretos.md`:

```markdown
# Ciclo de vida seguro de secretos
1. Cero secretos en Git, Dockerfiles o imágenes.
2. Secretos separados por entorno en Vault / Cloud Secret Manager.
3. Rotación sin cortes mediante ventana dual-key o JWKS.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/gestion-secretos.md && echo "Ciclo secretos listo"
```

Con rotación dual-key cambiar una llave comprometida deja de ser una operación traumática.

**Salida esperada:**
```text
Ciclo secretos listo
```

> **Trampa común:** Compartir el mismo token de pasarela de pago entre desarrolladores y producción.

**Si algo falla:**
- **Si se filtra un secreto:** Revoca primero, investiga después.

#### Ejercicio verificable 2
¿Cómo permite la estrategia *dual-key* (o JWKS con múltiples claves) rotar una clave de firma sin causar caídas ni desconectar usuarios?

**Respuesta esperada:** Aceptando temporalmente tanto la clave anterior como la nueva para verificar mientras se firma con la nueva, antes de revocar la vieja

</details>

### Tema 3: Seguridad de la cadena de suministro: lockfiles, typosquatting, SBOM y firmas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- usar `npm ci` / lockfiles con hashes de integridad: Detecta alteraciones de paquetes en tránsito
- evitar instalar paquetes de 10 líneas con 30 dependencias transitivas: Menos dependencias = menor riesgo
- conocer `--ignore-scripts` en entornos sensibles: Bloquea ejecución automática de scripts `postinstall` maliciosos

**Problema real:** Un desarrollador escribe `npm install reqeusts` (errata) e instala malware que roba sus variables de entorno en `postinstall`.

**Modelo mental:** Defiende tu cadena de suministro con 4 hábitos: instalar siempre con lockfile (`npm ci`), revisar paquetes nuevos (descargas, mantenedores, scripts `postinstall`), generar SBOM + escaneo Trivy en CI y reducir dependencias innecesarias.

#### Cómo funciona

```mermaid
flowchart LR
  Dep["Nueva dependencia"] --> Rev["Revisar origen + lockfile + npm ci"] --> Scan["Trivy / Audit + SBOM en CI"]
```

1. **Usar `npm ci` / lockfiles con hashes de integridad:** Detecta alteraciones de paquetes en tránsito.
2. **Evitar instalar paquetes de 10 líneas con 30 dependencias transitivas:** Menos dependencias = menor riesgo.
3. **Conocer `--ignore-scripts` en entornos sensibles:** Bloquea ejecución automática de scripts `postinstall` maliciosos.

#### Conceptos clave
- **Typosquatting:** Ataque que publica paquetes maliciosos con nombres casi idénticos a librerías populares aprovechando errores al teclear.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/supply-chain.md`:

```markdown
# Defensa de cadena de suministro
1. Revisar nombre, autor y popularidad antes de añadir cualquier librería.
2. Usar `npm ci` y lockfiles versionados con hashes.
3. Escaneo SCA automático + SBOM + actualización frecuente (Dependabot/Renovate).
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/supply-chain.md && echo "Guia supply chain lista"
```

Minimizar y auditar dependencias reduce drásticamente el riesgo de ataques de cadena de suministro.

**Salida esperada:**
```text
Guia supply chain lista
```

**Trampa común:** Dejar 150 librerías obsoletas sin actualizar durante 3 años acumulando decenas de CVEs públicos explotables.

**Si algo falla:**
- **Nota:** En ecosistemas modernos también existe **SLSA** (proveniencia verificable de builds) y firma con **Sigstore/Cosign**.

#### Ejercicio verificable 3
¿Qué es un ataque de *typosquatting* en gestores de paquetes como npm o PyPI?

**Respuesta esperada:** Publicar un paquete malicioso con un nombre casi idéntico al de una librería popular para infectar a quien cometa un error tipográfico al instalar

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **OWASP API Top 10: Mass Assignment, exposición excesiva y Rate Limiting**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un servicio compara contraseñas en texto plano o con `MD5`/`SHA-256` rápido en lugar de `bcrypt`/`Argon2id` con salt único.

#### Procedimiento recomendado antes de programar (Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad de APIs, gestión de secretos y cadena de suministro (Supply Chain)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Kubernetes reconcilia el estado deseado mediante controladores declarativos: los `Deployment` gestionan réplicas, los `Service` desacoplan IPs efímeras vía DNS/selectores, y las sondas `readiness`/`liveness` evitan enviar tráfico a pods no listos.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Comprueba el estado con `kubectl get/describe`, eventos del pod y respuesta del endpoint a través del `Service`.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 5](/curso/seguridad/5) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 7](/curso/seguridad/7).
