# Módulo 3: ConfigMaps, Secrets y configuración desacoplada de la imagen

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **ConfigMaps, Secrets y configuración desacoplada de la imagen**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **ConfigMaps: inyectar parámetros y archivos de configuración en Pods**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **ConfigMaps, Secrets y configuración desacoplada de la imagen**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
Kubernetes funciona bajo un **bucle de reconciliación declarativo**: tú defines el estado deseado en manifiestos YAML (réplicas, sondas de salud, recursos) y los controladores observan continuamente el estado real del clúster para converger hacia él. Los Pods son efímeros por diseño; la estabilidad reside en Services, Deployments y probes bien configuradas. En este módulo aplicas exactamente ese principio al trabajar con **ConfigMaps, Secrets y configuración desacoplada de la imagen**.

**Ficha conceptual (las 5 preguntas clave para ConfigMaps, Secrets y configuración desacoplada de la imagen):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **ConfigMaps, Secrets y configuración desacoplada de la imagen** dentro de `kubernetes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **ConfigMaps, Secrets y configuración desacoplada de la imagen** en proyectos de kubernetes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `kubernetes`. |
| **Por qué se aplica aquí** | Porque dominar **ConfigMaps, Secrets y configuración desacoplada de la imagen** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **ConfigMaps, Secrets y configuración desacoplada de la imagen**. |


### Tema 1: ConfigMaps: inyectar parámetros y archivos de configuración en Pods · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- crear `manifests/04-configmap.yaml` con variables no sensibles (`app_env`, `log_level`): Nunca pongas contraseñas aquí
- elegir `envfrom` para variables planas o `volumemount` para archivos `.yml`/`.conf`: Los archivos montados incluso se actualizan en vivo tras unos segundos
- recordar que cambios en `envfrom` requieren reiniciar el pod (`kubectl rollout restart`): A diferencia de archivos montados

**Problema real:** Hornear URLs de entorno dentro de la imagen obliga a recompilar para cada ambiente.

**Modelo mental:** Un `ConfigMap` es un diccionario clave-valor o conjunto de archivos que Kubernetes enchufa al Pod como variables (`envFrom`) o archivos montados en un volumen.

#### Cómo funciona

```mermaid
flowchart LR
  CM["ConfigMap aurora-config"] -->|"envFrom / volumeMount"| Pod["Pod aurora-api"]
```

1. **Crear `manifests/04-configmap.yaml` con variables no sensibles (`APP_ENV`, `LOG_LEVEL`):** Nunca pongas contraseñas aquí.
2. **Elegir `envFrom` para variables planas o `volumeMount` para archivos `.yml`/`.conf`:** Los archivos montados incluso se actualizan en vivo tras unos segundos.
3. **Recordar que cambios en `envFrom` requieren reiniciar el Pod (`kubectl rollout restart`):** A diferencia de archivos montados.

#### Conceptos clave
- **`ConfigMap`:** Recurso de Kubernetes para almacenar configuración no confidencial separada de las imágenes de contenedor.
- **`envFrom`:** Inyecta todas las claves de un ConfigMap o Secret como variables de entorno del contenedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `manifests/04-configmap.yaml`:

```yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: aurora-config
  namespace: aurora
data:
  APP_ENV: "production"
  LOG_LEVEL: "info"
  CATALOGO_TIMEOUT_MS: "1500"
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f manifests/04-configmap.yaml && echo "ConfigMap aurora-config listo"
```

Este ConfigMap centraliza toda la configuración pública de `aurora-api` fuera del código.

**Salida esperada:**
```text
ConfigMap aurora-config listo
```

> **Trampa común:** Esperar que una variable inyectada por `envFrom` cambie en caliente dentro de un Pod ya corriendo: las variables de entorno solo se leen al arrancar el proceso.

**Si algo falla:**
- **Forzar recarga limpia:** Usa `kubectl -n aurora rollout restart deployment/aurora-api` o un hash del ConfigMap en las anotaciones de Helm/Kustomize.

#### Ejercicio verificable 1
Si modificas una clave de un `ConfigMap` que fue inyectado mediante `envFrom` en tus Pods, ¿se actualiza automáticamente dentro de los procesos ya en ejecución?

**Respuesta esperada:** No: las variables de entorno no cambian en caliente y requieren reiniciar/reemplazar los Pods

</details>

### Tema 2: Secrets en Kubernetes: por qué base64 NO es cifrado y gestión segura · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- nunca commitear manifiestos `secret` reales en git: Sube solo plantillas `.example` o definiciones `ExternalSecret`
- activar cifrado en reposo (*encryptionconfiguration*) en `etcd`: Sin ello, cualquiera con copia de `etcd` lee los secretos
- montar secretos como archivos de solo lectura cuando sea posible: Reduce exposición frente a volcados de `env`

**Problema real:** Alguien sube `04-secret.yaml` con `base64` a GitHub y cualquiera ejecuta `base64 -d` en 1 segundo leyendo la contraseña de producción.

**Modelo mental:** **Base64 es solo codificación, NO cifrado.** En producción los Secrets nunca entran en texto plano a Git: se sincronizan desde Vault / AWS Secrets Manager / GCP Secret Manager con **External Secrets Operator** o se cifran con **Sealed Secrets / SOPS** y se activa *Encryption at Rest* en `etcd`.

#### Cómo funciona

```mermaid
flowchart LR
  Vault["Secret Manager / Vault"] -->|"External Secrets Operator"| K8sSec["Secret K8s (cifrado en etcd)"] --> Pod["Montado :ro en Pod"]
```

1. **Nunca commitear manifiestos `Secret` reales en Git:** Sube solo plantillas `.example` o definiciones `ExternalSecret`.
2. **Activar cifrado en reposo (*EncryptionConfiguration*) en `etcd`:** Sin ello, cualquiera con copia de `etcd` lee los secretos.
3. **Montar secretos como archivos de solo lectura cuando sea posible:** Reduce exposición frente a volcados de `env`.

#### Conceptos clave
- **`Secret`:** Recurso de Kubernetes destinado a datos confidenciales (tokens, contraseñas, certificados TLS).
- **External Secrets Operator:** Controlador estándar que sincroniza secretos desde Vault/AWS/GCP hacia Secrets nativos de Kubernetes sin guardarlos en Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/gestion-secretos-k8s.md`:

```markdown
# Buenas prácticas de Secrets en Kubernetes
1. Jamás subir `kind: Secret` con valores reales a Git (`base64` se decodifica al instante).
2. Usar **External Secrets Operator** (AWS/GCP/Azure/Vault) o **Sealed Secrets / SOPS**.
3. Restringir lectura de Secrets por RBAC solo al namespace y ServiceAccount exacto.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/gestion-secretos-k8s.md && echo "Guia Secrets K8s lista"
```

Aplicar External Secrets + RBAC estricto es el estándar de auditoría en empresas reales.

**Salida esperada:**
```text
Guia Secrets K8s lista
```

> **Trampa común:** Dar permiso `get/list secrets` a nivel de clúster (`ClusterRole`) a un ServiceAccount de aplicación.

**Si algo falla:**
- **Crear un Secret temporal en local sin guardarlo en archivo:** `kubectl -n aurora create secret generic db-creds --from-literal=password=...`.

#### Ejercicio verificable 2
¿Por qué NUNCA debes subir un archivo YAML `kind: Secret` real a Git aunque sus valores aparezcan codificados en `base64`?

**Respuesta esperada:** Porque base64 es una codificación reversible trivial (base64 -d), no cifrado criptográfico

</details>

### Tema 3: Inyección segura en el Deployment y prevención de fugas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema sabrás:
- referenciar `aurora-config` con `configmapref`: Limpio y mantenible
- usar `optional: false` (por defecto) para fallar rápido si falta el configmap: Evita arrancar con configuración incompleta
- usar `subpath` con cuidado: Recuerda que `volumeMounts` con `subPath` NO recibe actualizaciones automáticas de ConfigMap

**Problema real:** Mezclar 25 variables sueltas copiadas y pegadas en cada Deployment dificulta mantener consistencia.

**Modelo mental:** `envFrom: [{ configMapRef: { name: aurora-config } }]` conecta todo el diccionario de configuración en 3 líneas legibles.

#### Cómo funciona

```mermaid
flowchart LR
  CM["aurora-config"] --> Dep["Deployment aurora-api"]
  Sec["db-creds (externo)"] --> Dep
```

1. **Referenciar `aurora-config` con `configMapRef`:** Limpio y mantenible.
2. **Usar `optional: false` (por defecto) para fallar rápido si falta el ConfigMap:** Evita arrancar con configuración incompleta.
3. **Usar `subPath` con cuidado:** Recuerda que `volumeMounts` con `subPath` NO recibe actualizaciones automáticas de ConfigMap.

#### Conceptos clave
- **`configMapRef`:** Referencia declarativa desde un Pod hacia un ConfigMap existente.
- **`subPath`:** Monta un único archivo de un volumen sin ocultar el directorio completo, pero desactiva actualizaciones automáticas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

Asegúrate de estar dentro de `~/labs/kubernetes/aurora-k8s` y crea o actualiza `docs/subpath-y-envfrom.md`:

```markdown
# Detalle experto de ConfigMaps
- `envFrom`: ideal para variables de entorno (requiere reiniciar Pod al cambiar).
- `volumeMount` sin `subPath`: actualiza archivos automáticamente.
- `volumeMount` con `subPath`: no se actualiza automáticamente en caliente.
```

Ejecuta en tu terminal dentro de `~/labs/kubernetes/aurora-k8s`:

```bash
test -f docs/subpath-y-envfrom.md && echo "Guia envFrom lista"
```

Conocer esa trampa de `subPath` ahorra horas de depuración cuando cambias un archivo de configuración en Kubernetes.

**Salida esperada:**
```text
Guia envFrom lista
```

**Trampa común:** Esperar recarga en caliente de un archivo montado con `subPath` tras editar el ConfigMap.

**Si algo falla:**
- **Solución:** Monta el directorio completo (ej. `/etc/aurora/config/`) sin `subPath` o usa `rollout restart`.

#### Ejercicio verificable 3
¿Qué limitación tiene montar un archivo de ConfigMap usando `subPath` respecto a montarlo como directorio normal?

**Respuesta esperada:** El archivo montado con subPath no recibe actualizaciones automáticas cuando cambia el ConfigMap

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **ConfigMaps: inyectar parámetros y archivos de configuración en Pods**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **ConfigMaps, Secrets y configuración desacoplada de la imagen** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
Un `Deployment` no define `readinessProbe` y recibe tráfico HTTP antes de que la aplicación termine de conectar a la base de datos, devolviendo errores 502/503 al usuario.

#### Procedimiento recomendado antes de programar (ConfigMaps, Secrets y configuración desacoplada de la imagen)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **ConfigMaps, Secrets y configuración desacoplada de la imagen** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **ConfigMaps, Secrets y configuración desacoplada de la imagen** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **ConfigMaps, Secrets y configuración desacoplada de la imagen** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **ConfigMaps, Secrets y configuración desacoplada de la imagen** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **ConfigMaps, Secrets y configuración desacoplada de la imagen** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **ConfigMaps, Secrets y configuración desacoplada de la imagen** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Cada instrucción en un `Dockerfile` genera una capa cacheable; los builds *multi-stage* separan la compilación del runtime mínimo reduciendo superficie de ataque y tamaño, mientras los volúmenes desacoplan el estado del ciclo de vida del contenedor.
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Inspecciona capas y tamaño con `docker history` / `docker images` y verifica conectividad/persistencia tras reiniciar el contenedor.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 2](/curso/kubernetes/2) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 4](/curso/kubernetes/4).
