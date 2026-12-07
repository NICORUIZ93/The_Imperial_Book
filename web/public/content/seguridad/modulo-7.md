# Módulo 7: Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **Hardening de contenedores: usuario non-root, sistema de archivos solo lectura y cero capabilities extra**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La seguridad en aplicaciones parte de asumir que toda entrada externa es hostil y aplicar **defensa en profundidad**: validación estricta en el servidor, consultas parametrizadas, hashing lento para contraseñas (`Argon2`/`bcrypt`), control de acceso por recurso (evitando IDOR) y gestión segura de secretos. En este módulo aplicas exactamente ese principio al trabajar con **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)**.

**Ficha conceptual (las 5 preguntas clave para Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** dentro de `seguridad`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** en proyectos de seguridad. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `seguridad`. |
| **Por qué se aplica aquí** | Porque dominar **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)**. |


### Tema 1: Hardening de contenedores: usuario non-root, sistema de archivos solo lectura y cero capabilities extra · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- ejecutar siempre procesos en contenedores con un usuario sin privilegios (`user 10001`): Bloquea escritura en archivos de sistema
- descartar todas las capabilities de linux (`--cap-drop=all`) y usar filesystem solo lectura: Un atacante no puede instalar binarios maliciosos en tiempo de ejecución
- documentar el perfil de hardening en `docs/hardening-contenedores.md`: Plantilla reutilizable en Docker y Kubernetes

**Problema real:** Una imagen Docker corre como `root` con herramientas de red (`curl`, `nc`) instaladas, dando al atacante una caja de herramientas completa.

**Modelo mental:** Endurecer un contenedor significa quitarle todo lo que no necesita: imagen mínima (*slim*/*distroless*), usuario **non-root**, `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false` y `capabilities: drop: ["ALL"]`.

#### Cómo funciona

```mermaid
flowchart LR
  Img["Imagen mínima + USER non-root"] --> Caps["drop ALL capabilities + readOnlyRootFS"] --> Safe["Superficie mínima de ataque"]
```

1. **Ejecutar siempre procesos en contenedores con un usuario sin privilegios (`USER 10001`):** Bloquea escritura en archivos de sistema.
2. **Descartar todas las capabilities de Linux (`--cap-drop=ALL`) y usar filesystem solo lectura:** Un atacante no puede instalar binarios maliciosos en tiempo de ejecución.
3. **Documentar el perfil de hardening en `docs/hardening-contenedores.md`:** Plantilla reutilizable en Docker y Kubernetes.

#### Conceptos clave
- **Superficie de ataque:** Conjunto total de puntos de entrada, herramientas y privilegios disponibles que un atacante podría aprovechar si compromete un sistema.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/hardening-contenedores.md`:

```markdown
# Perfil de hardening de contenedores
- Imagen base mínima (`alpine` / `distroless`) sin `curl` ni compiladores en runtime.
- `USER 10001` (non-root) obligatorio.
- `readOnlyRootFilesystem: true`, `allowPrivilegeEscalation: false`, `cap_drop: [ALL]`.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/hardening-contenedores.md && echo "Perfil hardening contenedores listo"
```

Estas 3 reglas eliminan la gran mayoría de técnicas post-explotación dentro de contenedores.

**Salida esperada:**
```text
Perfil hardening contenedores listo
```

> **Trampa común:** Montar `/var/run/docker.sock` dentro de un contenedor de aplicación: equivale a darle acceso `root` total sobre todo el servidor físico.

**Si algo falla:**
- **En Kubernetes:** Activa *Pod Security Admission* en modo `restricted` en los namespaces productivos.

#### Ejercicio verificable 1
¿Por qué montar `/var/run/docker.sock` dentro de un contenedor de aplicación es un riesgo crítico de seguridad?

**Respuesta esperada:** Porque otorga control total sobre el daemon de Docker del host, permitiendo lanzar contenedores privilegiados y obtener acceso root en el servidor anfitrión

</details>

### Tema 2: Zero Trust, mTLS e identidad federada (OIDC) sin llaves estáticas en Cloud · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- sustituir llaves iam estáticas por identidades federadas efímeras (irsa en aws, workload identity en gcp): Credenciales que rotan solas cada hora
- usar mtls (via service mesh o proxies) para tráfico sensible entre microservicios: Cifrado y autenticación mutua en tránsito interno
- aplicar microsegmentación (`networkpolicies` / security groups) permitiendo solo los puertos exactos necesarios: Detiene movimiento lateral

**Problema real:** Un servicio interno acepta llamadas sin autenticación «porque solo viene de la VPC privada», permitiendo a un atacante interno vaciar la base de datos.

**Modelo mental:** **Zero Trust** significa «nunca confíes por red, verifica siempre identidad criptográfica»: cada servicio demuestra quién es con **mTLS** o **tokens OIDC efímeros** (*Workload Identity / IRSA*), sin llaves estáticas ni confianza implícita por IP.

#### Cómo funciona

```mermaid
flowchart LR
  Old["Red interna = confianza ciega"] -.-> ZT["Zero Trust: verificar identidad criptográfica (mTLS / OIDC) en CADA salto"]
```

1. **Sustituir llaves IAM estáticas por identidades federadas efímeras (IRSA en AWS, Workload Identity en GCP):** Credenciales que rotan solas cada hora.
2. **Usar mTLS (via Service Mesh o proxies) para tráfico sensible entre microservicios:** Cifrado y autenticación mutua en tránsito interno.
3. **Aplicar microsegmentación (`NetworkPolicies` / Security Groups) permitiendo solo los puertos exactos necesarios:** Detiene movimiento lateral.

#### Conceptos clave
- **Zero Trust:** Arquitectura de seguridad que exige autenticación, autorización y cifrado explícitos en cada solicitud independientemente de si proviene de internet o de la red interna.
- **Movimiento lateral:** Técnica mediante la cual un atacante que compromete un equipo o servicio salta hacia otros sistemas dentro de la red privada.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/zero-trust.md`:

```markdown
# Principios Zero Trust — Tienda Aurora
1. Ningún servicio confía solo por IP o estar en la misma VPC.
2. Autenticación mutua (mTLS o JWT interno) + mínimo privilegio por identidad.
3. Credenciales cloud efímeras (OIDC/Workload Identity) sin access keys permanentes.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/zero-trust.md && echo "Guia Zero Trust lista"
```

Con Zero Trust, incluso si un componente cae, el atacante queda aislado sin poder saltar al resto del sistema.

**Salida esperada:**
```text
Guia Zero Trust lista
```

> **Trampa común:** Crear un rol IAM con `"Action": "*", "Resource": "*"` «para que funcione rápido» y olvidarlo así en producción.

**Si algo falla:**
- **Buena práctica Cloud:** Mantén bases de datos y buckets S3/GCS estrictamente privados (*Block Public Access*) sin IP pública.

#### Ejercicio verificable 2
¿Qué cambia fundamentalmente el enfoque *Zero Trust* respecto a la seguridad perimetral tradicional?

**Respuesta esperada:** Elimina la confianza implícita por estar dentro de la red privada y exige verificar criptográficamente identidad y permisos en cada petición

</details>

### Tema 3: Seguridad en almacenamiento cloud, copias cifradas y segmentación de red · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- activar bloqueo global de acceso público en buckets de backups y documentos privados: Previene fugas por error humano
- cifrar discos, snapshots y backups con llaves kms y separar permisos de borrado: Protege incluso frente a ransomware
- exponer a internet únicamente el load balancer / cdn + waf: Nunca el puerto 5432, 3306 o 6379

**Problema real:** Un backup de base de datos se sube a un bucket con lectura pública y aparece indexado horas después.

**Modelo mental:** Aplica 3 seguros en nube: **Block Public Access** a nivel de cuenta, **cifrado en reposo con KMS** en BD y backups, y **bases de datos exclusivamente en subredes privadas** sin acceso directo desde internet.

#### Cómo funciona

```mermaid
flowchart LR
  Net["Internet"] --> LB["Load Balancer / WAF (público)"] --> App["Subred privada: App"] --> DB["Subred aislada: BD cifrada + KMS"]
```

1. **Activar bloqueo global de acceso público en buckets de backups y documentos privados:** Previene fugas por error humano.
2. **Cifrar discos, snapshots y backups con llaves KMS y separar permisos de borrado:** Protege incluso frente a ransomware.
3. **Exponer a internet únicamente el Load Balancer / CDN + WAF:** Nunca el puerto 5432, 3306 o 6379.

#### Conceptos clave
- **WAF (Web Application Firewall):** Cortafuegos de capa HTTP que filtra bots maliciosos, escaneos masivos e intentos conocidos de inyección antes de que lleguen a tu aplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/seguridad/aurora-sec` y crea o actualiza `docs/cloud-seguridad.md`:

```markdown
# Checklist de infraestructura Cloud segura
- Buckets privados con Block Public Access activado a nivel de cuenta.
- Bases de datos y cachés solo en subredes privadas (cero puertos 5432/6379 públicos).
- Backups cifrados e inmutables (Object Lock) para resistir ransomware.
```

Ejecuta en tu terminal dentro de `~/labs/seguridad/aurora-sec`:

```bash
test -f docs/cloud-seguridad.md && echo "Checklist Cloud segura listo"
```

Cierra las malas configuraciones cloud que protagonizan la mayoría de brechas reales.

**Salida esperada:**
```text
Checklist Cloud segura listo
```

**Trampa común:** Permitir `0.0.0.0/0` en el Security Group de SSH (puerto 22) o PostgreSQL (puerto 5432) «solo para probar» y dejarlo abierto.

**Si algo falla:**
- **Alternativa moderna a SSH público:** Usa AWS SSM Session Manager, GCP IAP o Tailscale sin abrir el puerto 22 a internet.

#### Ejercicio verificable 3
¿Por qué los backups críticos deben almacenarse con cifrado e inmutabilidad (*Object Lock / WORM*) y permisos separados?

**Respuesta esperada:** Para impedir que un atacante o ransomware con acceso a producción pueda cifrar o borrar las copias de seguridad necesarias para recuperar el negocio

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **Hardening de contenedores: usuario non-root, sistema de archivos solo lectura y cero capabilities extra**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
El backend confía en el `userId` enviado en el cuerpo JSON del cliente sin verificarlo contra el usuario autenticado del token (IDOR).

#### Procedimiento recomendado antes de programar (Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust))

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **Seguridad en Contenedores, Cloud e Identidad de Servicios (Zero Trust)** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 6](/curso/seguridad/6) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 8](/curso/seguridad/8).
