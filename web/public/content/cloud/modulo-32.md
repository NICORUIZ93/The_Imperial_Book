# Módulo 32: DevOps y este curso — del laboratorio a la nube

**Objetivo:** Implementar y verificar en código o configuración práctica los mecanismos de **DevOps y este curso — del laboratorio a la nube**, comprobando su comportamiento con pruebas reproducibles.

## Aprende construyendo

#### Problema de apertura
Antes de escribir una sola línea de solución sobre **De cloud local a un proveedor cloud real**, imagina que en producción aparece un fallo o cuello de botella ligado directamente a **DevOps y este curso — del laboratorio a la nube**: ¿qué señal observarías primero para aislar la causa raíz sin adivinar ni romper lo que ya funciona?

#### Marco teórico y modelo mental
La arquitectura en la nube se apoya en el modelo de **responsabilidad compartida**, elasticidad bajo demanda, aislamiento de redes (VPC, subredes públicas/privadas) y control de identidad bajo el principio de **mínimo privilegio (IAM)**. Cada decisión técnica impacta directamente en disponibilidad, superficie de ataque y costo operativo. En este módulo aplicas exactamente ese principio al trabajar con **DevOps y este curso — del laboratorio a la nube**.

**Ficha conceptual (las 5 preguntas clave para DevOps y este curso — del laboratorio a la nube):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **DevOps y este curso — del laboratorio a la nube** dentro de `cloud`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **DevOps y este curso — del laboratorio a la nube** en proyectos de cloud. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `cloud`. |
| **Por qué se aplica aquí** | Porque dominar **DevOps y este curso — del laboratorio a la nube** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **DevOps y este curso — del laboratorio a la nube**. |


### Tema 1: De cloud local a un proveedor cloud real · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: identificar exactamente las dos piezas de configuración que cambian al migrar un proyecto Terraform desde Floci local hacia una cuenta AWS real (eliminación del endpoint personalizado local y sustitución de credenciales ficticias por roles IAM reales de mínimo privilegio).

**Problema real:** Copiar un bloque `provider "aws"` de laboratorio a producción olvidando un `endpoints { s3 = ... }` o claves estáticas hardcodeadas provoca despliegues fallidos en CI/CD o exposición crítica de credenciales de larga duración.

**Modelo mental:** La lógica declarativa de recursos (`resource`, `variable`, `output`) permanece idéntica entre Floci y la nube real; únicamente cambia la capa de conectividad e identidad en el `provider` (de endpoint local `http://localhost:4566` + `test/test` a resolución estándar por `region` + roles IAM temporales).

#### Conceptos clave
- **Override de endpoint en Terraform:** Bloque `endpoints { ... }` dentro del proveedor AWS que redirige las llamadas de API hacia un servidor local como Floci.
- **Rol IAM de mínimo privilegio:** Identidad temporal que concede exclusivamente las acciones y recursos necesarios para que Terraform ejecute el despliegue en producción.
- **Paridad declarativa:** Propiedad de la infraestructura como código donde los módulos de recursos no cambian al cambiar de entorno, solo sus variables y proveedor.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Dejar `skip_credentials_validation = true` o claves estáticas en los archivos `.tf` compartidos de producción en lugar de aislar las diferencias en archivos `.tfvars` o perfiles de entorno separados.
```
┌── Terraform contra Floci (local) ────────┐   ┌── Terraform contra AWS real ─────────┐
│ endpoints = { s3 = "http://localhost:4566" } │   │ region = "us-east-1"                        │
│ credenciales: test/test                          │   │ (sin endpoint personalizado: apunta directo) │
└─────────────────────────────────┘   │ credenciales: IAM reales, mínimo privilegio    │
                                                 └─────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo12/floci-a-real
cd academia-devops/src/modulo12/floci-a-real
```

Crea el archivo `floci.tf`:

```hcl
terraform {
  required_providers { local = { source = "hashicorp/local" } }
}
variable "endpoint" { default = "http://localhost:4566" }
variable "credenciales" { default = "test/test (marcador de posicion, Floci no las valida)" }
resource "local_file" "config_bucket" {
  filename = "bucket-config-floci.txt"
  content  = "endpoint=${var.endpoint}\ncredenciales=${var.credenciales}
"
}
```

Crea el archivo `produccion.tf.ejemplo`:

```text
terraform {
  required_providers { local = { source = "hashicorp/local" } }
}
variable "region" { default = "us-east-1" }
variable "credenciales" { default = "IAM real, rol con minimo privilegio (Modulo 11)" }
resource "local_file" "config_bucket" {
  filename = "bucket-config-produccion.txt"
  content  = "region=${var.region}\ncredenciales=${var.credenciales}
(sin endpoint personalizado: apunta directo a AWS real)
"
}
```

```bash
docker run --rm -v "$(pwd)":/trabajo -w /trabajo hashicorp/terraform:1.9 init >/dev/null
docker run --rm -v "$(pwd)":/trabajo -w /trabajo hashicorp/terraform:1.9 apply -auto-approve
```

```bash
mkdir -p ../produccion-preview
cp produccion.tf.ejemplo ../produccion-preview/produccion.tf
(cd ../produccion-preview && \
  docker run --rm -v "$(pwd)":/trabajo -w /trabajo hashicorp/terraform:1.9 init >/dev/null && \
  docker run --rm -v "$(pwd)":/trabajo -w /trabajo hashicorp/terraform:1.9 apply -auto-approve >/dev/null)
cp ../produccion-preview/bucket-config-produccion.txt .
diff <(grep -v '^$' bucket-config-floci.txt) <(sed 's/produccion/floci/' bucket-config-produccion.txt)
cat bucket-config-floci.txt
```

#### Ejercicio verificable 1
Ejecuta la comparación `diff` entre `bucket-config-floci.txt` y `bucket-config-produccion.txt` tras aplicar ambos proyectos con Terraform en Docker y verifica las dos líneas que difieren.

**Respuesta esperada:** La salida de `diff` y `cat` confirma exactamente dos diferencias estructurales: la sustitución de `endpoint=http://localhost:4566` por `region=us-east-1` (sin endpoint personalizado) y el cambio de credenciales `test/test` por credenciales IAM reales de mínimo privilegio.

</details>

### Tema 2: Gestión de secretos cloud-native · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: implementar el ciclo completo de gestión de secretos cloud-native desde su almacenamiento cifrado en Secrets Manager hasta su recuperación e inyección dinámica en tiempo de ejecución sin escribir secretos en archivos versionados.

**Problema real:** Subir por error un archivo `.env` o una clave API en texto plano a un repositorio Git compromete la credencial de forma permanente en el historial y obliga a rotaciones de emergencia en todos los entornos.

**Modelo mental:** En producción los secretos nunca viajan dentro del código ni de la imagen Docker; residen en un almacén gestionado (`Secrets Manager` / `Key Vault` / `Secret Manager`) y el pipeline o contenedor autenticado por rol IAM los solicita bajo demanda justo al arrancar.

#### Conceptos clave
- **Almacén de secretos gestionado:** Servicio cloud (como AWS Secrets Manager) que cifra valores sensibles en reposo con KMS, controla accesos por IAM y registra auditoría de cada lectura.
- **Inyección en tiempo de ejecución:** Práctica de pasar credenciales como variables de entorno en memoria al iniciar un proceso o contenedor sin persistirlas en disco dentro del repositorio.
- **Rotación de secretos:** Renovación periódica y automatizada de claves o contraseñas almacenadas sin necesidad de recompilar ni redeployar manualmente la aplicación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Trampa común:** Recuperar un secreto en el pipeline y volcarlo en un archivo `.env` dentro del artefacto o imprimir su valor completo en los logs de CI (`echo "$SECRETO"`), exponiéndolo en el historial de builds.
```
┌── Desarrollo local (Módulo 3) ────┐   ┌── Producción real (este tema) ──────────┐
│ .env (archivo local, nunca            │   │ Secrets Manager / Key Vault / Secret Manager │
│ versionado)                                 │                                                    │
│      │                                        │      │                                            │
│ Docker Compose lo lee                    │   │ Pipeline con rol IAM consulta el secreto      │
│ directamente                                 │   │ en el momento exacto del despliegue              │
└─────────────────────────┘   └───────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo12/secretos-cloud-native
cd academia-devops/src/modulo12/secretos-cloud-native
docker run -d --name localstack-secretos -p 4566:4566 localstack/localstack:3.7
sleep 8
docker run --rm --network host -e AWS_ACCESS_KEY_ID=test -e AWS_SECRET_ACCESS_KEY=test \
  amazon/aws-cli --endpoint-url=http://localhost:4566 secretsmanager create-secret \
  --name mi-api/api-key --secret-string "sk-real-gestionado-por-secrets-manager"
```

```bash
SECRETO=$(docker run --rm --network host -e AWS_ACCESS_KEY_ID=test -e AWS_SECRET_ACCESS_KEY=test \
  amazon/aws-cli --endpoint-url=http://localhost:4566 secretsmanager get-secret-value \
  --secret-id mi-api/api-key --query SecretString --output text)
docker run --rm -e API_KEY="$SECRETO" node:22-alpine node -e "console.log('API_KEY inyectada, longitud:', process.env.API_KEY.length)"
grep -r "sk-real-gestionado-por-secrets-manager" . 2>/dev/null || echo "no encontrado en ningún archivo versionado"
```

#### Ejercicio verificable 2
Ejecuta el flujo completo creando el secreto `mi-api/api-key`, inyectándolo en el contenedor `node:22-alpine` y comprobando con `grep -r` en el directorio del proyecto que no quedó rastro en disco; luego detén y elimina `localstack-secretos`.

**Respuesta esperada:** Node imprime `API_KEY inyectada, longitud: 38` (longitud de `sk-real-gestionado-por-secrets-manager`), `grep` imprime `no encontrado en ningún archivo versionado` y no quedan secretos guardados en archivos locales.

</details>

### Tema 3: IaC multi-nube · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diferenciar entre soporte sintáctico multi-proveedor en Terraform y portabilidad real entre nubes, encapsulando diferencias internas tras una misma interfaz de variables y outputs en módulos reutilizables.

**Problema real:** Escribir código Terraform duplicado por cada nube o creer que un mismo recurso `aws_s3_bucket` funciona en Azure o GCP genera acoplamiento fuerte, inconsistencias de nombres y migraciones traumáticas.

**Modelo mental:** La portabilidad en IaC sigue el principio de abstracción de interfaces: el módulo raíz consume contratos estables (`nombre_archivo`, `contenido`, `output ruta`), mientras cada submódulo traduce ese contrato a las convenciones y recursos nativos del proveedor destino.

#### Conceptos clave
- **Interfaz de módulo:** Conjunto de variables de entrada (`variable`) y salidas (`output`) que define cómo los consumidores interactúan con un módulo sin conocer su implementación interna.
- **Encapsulamiento de proveedor:** Diseño donde los nombres de recursos específicos y particularidades de cada nube quedan aislados dentro de submódulos dedicados.
- **Output unificado:** Valor expuesto con el mismo nombre desde módulos heterogéneos para permitir automatización común aguas arriba.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Intentar crear una mega-abstracción genérica que oculte características esenciales de cada proveedor (como políticas IAM o clases de almacenamiento específicas), terminando en un "mínimo común denominador" rígido lleno de condicionales frágiles.

```
┌── "Terraform soporta múltiples providers" ┐   ┌── "Mi infraestructura es realmente portable" ┐
│ Puedo escribir código para AWS Y Azure          │   │ Requiere módulos con la MISMA interfaz               │
│ en el mismo proyecto (verdad técnica trivial)     │ ≠ │ (variables/outputs) que internamente implementan │
│                                                        │   │ cada proveedor por separado                              │
└─────────────────────────────────────┘   └───────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo12/iac-multi-nube/modulos/almacenamiento-proveedor-a
mkdir -p academia-devops/src/modulo12/iac-multi-nube/modulos/almacenamiento-proveedor-b
cd academia-devops/src/modulo12/iac-multi-nube
```

Crea el archivo `modulos/almacenamiento-proveedor-a/main.tf`:

```hcl
variable "nombre_archivo" {}
variable "contenido" {}
resource "local_file" "almacenamiento" {
  filename = "${path.root}/salida-proveedor-a-${var.nombre_archivo}"
  content  = "proveedor=A
${var.contenido}"
}
output "ruta" { value = local_file.almacenamiento.filename }
```

Crea el archivo `modulos/almacenamiento-proveedor-b/main.tf`:

```hcl
variable "nombre_archivo" {}
variable "contenido" {}
resource "local_file" "almacenamiento" {
  filename = "${path.root}/objeto-proveedor-b-${var.nombre_archivo}"
  content  = "proveedor=B (nombres de recurso y de archivo distintos)
${var.contenido}"
}
output "ruta" { value = local_file.almacenamiento.filename }
```

Crea el archivo `main.tf`:

```hcl
terraform { required_providers { local = { source = "hashicorp/local" } } }
module "almacen_a" {
  source         = "./modulos/almacenamiento-proveedor-a"
  nombre_archivo = "config.txt"
  contenido      = "misma interfaz de entrada para ambos módulos"
}
module "almacen_b" {
  source         = "./modulos/almacenamiento-proveedor-b"
  nombre_archivo = "config.txt"
  contenido      = "misma interfaz de entrada para ambos módulos"
}
output "ruta_a" { value = module.almacen_a.ruta }
output "ruta_b" { value = module.almacen_b.ruta }
```

```bash
docker run --rm -v "$(pwd)":/trabajo -w /trabajo hashicorp/terraform:1.9 init >/dev/null
docker run --rm -v "$(pwd)":/trabajo -w /trabajo hashicorp/terraform:1.9 apply -auto-approve
```

```bash
cat salida-proveedor-a-config.txt
cat objeto-proveedor-b-config.txt
docker run --rm -v "$(pwd)":/trabajo -w /trabajo hashicorp/terraform:1.9 output -json | jq .
```

#### Ejercicio verificable 3
Añade en `main.tf` un módulo adicional o modifica el `contenido` de entrada manteniendo exactamente los mismos nombres de variables (`nombre_archivo`, `contenido`), aplica de nuevo con Terraform y verifica los `outputs` JSON con `jq`.

**Respuesta esperada:** `terraform output -json | jq .` muestra las claves `ruta_a` y `ruta_b` con las rutas diferenciadas (`salida-proveedor-a-config.txt` y `objeto-proveedor-b-config.txt`) producidas desde la misma interfaz de entrada.

</details>

### Tema 4: Checklist de salida a producción · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: construir y ejecutar una checklist automatizada de salida a producción (*Production Readiness Review*) que valide de manera objetiva evidencias de observabilidad, seguridad, resiliencia y documentación antes de liberar tráfico.

**Problema real:** Realizar lanzamientos a producción basados en confirmaciones verbales ("ya probamos que levanta") deja servicios en vivo sin logs estructurados, sin runbooks de emergencia y con archivos `.env` olvidados en el repositorio.

**Modelo mental:** Una checklist de salida a producción solo es confiable cuando se convierte en una puerta ejecutable (exit code `0` o `1`): cada criterio debe comprobar un artefacto concreto verificable por máquina, no una opinión subjetiva.

#### Conceptos clave
- **Production Readiness Review (PRR):** Revisión formal previa al pase a producción que verifica requisitos mínimos de operación, seguridad, observabilidad y recuperación.
- **Compuerta de calidad (Quality Gate):** Paso automatizado en CI/CD que bloquea el despliegue si alguna verificación obligatoria retorna un código de salida distinto de cero.
- **Runbook de incidentes:** Guía operativa paso a paso que indica síntomas, comandos de diagnóstico y procedimientos de rollback para resolver fallos en guardia.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Mantener una checklist extensa en un documento estático que nadie actualiza ni ejecuta antes de los despliegues, o marcar como cumplida la resiliencia sin haber probado realmente el procedimiento de rollback.

```
┌──────────────────────────────────────────┐
│      Checklist de salida a producción         │
├──────────────────────────────────────────┤
│ [ ] Observabilidad: logs, métricas, alerta   │
│ [ ] Seguridad: secretos fuera, imagen escaneada │
│ [ ] Resiliencia: healthchecks, rollback PROBADO │
│ [ ] Costos: límites de autoscaling, tags          │
│ [ ] Documentación: runbook de incidentes            │
└──────────────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo12/checklist-produccion
cd academia-devops/src/modulo12/checklist-produccion
mkdir -p proyecto-simulado
echo '{"level":"info","service":"api"}' > proyecto-simulado/ejemplo.log
```

Crea el archivo `verificar-checklist.sh`:

```bash
#!/usr/bin/env bash
# verificar-checklist.sh — revisa que el proyecto tenga lo mínimo para salir a producción
p=proyecto-simulado
cumplidos=0; total=0
revisar() {   # revisar <nombre> <comando que debe salir con 0>
  total=$((total + 1))
  if eval "$2"; then echo "[CUMPLE] $1"; cumplidos=$((cumplidos + 1)); else echo "[NO CUMPLE] $1"; fi
}
revisar observabilidad_logs_estructurados    "head -c1 $p/ejemplo.log 2>/dev/null | grep -q '{'"
revisar seguridad_sin_env_versionado         "test ! -e $p/.env"
revisar resiliencia_healthcheck_documentado  "test -f $p/healthcheck.md"
revisar documentacion_runbook_existe         "test -f $p/runbook.md"
echo; echo "Resumen: $cumplidos/$total items cumplidos"
[[ $cumplidos -eq $total ]]
```

```bash
chmod +x verificar-checklist.sh
./verificar-checklist.sh
echo "código de salida: $?"
```

```text
[CUMPLE] observabilidad_logs_estructurados
[CUMPLE] seguridad_sin_env_versionado
[NO CUMPLE] resiliencia_healthcheck_documentado
[NO CUMPLE] documentacion_runbook_existe

Resumen: 2/4 items cumplidos
código de salida: 1
```

#### Ejercicio verificable 4
Crea los artefactos faltantes `proyecto-simulado/healthcheck.md` (documentando la ruta y código esperado de salud) y `proyecto-simulado/runbook.md` (con pasos de mitigación), y vuelve a ejecutar `./verificar-checklist.sh; echo "código de salida: $?"`.

**Respuesta esperada:** Todos los ítems muestran `[CUMPLE]`, el resumen imprime `Resumen: 4/4 items cumplidos` y el código de salida cambia a `0`.

</details>

### Tema 5: GitOps con ArgoCD y FluxCD · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: explicar el modelo de reconciliación continua *pull-based* de GitOps (ArgoCD/FluxCD) frente al despliegue tradicional *push-based*, demostrando mediante un bucle de verificación cómo el controlador corrige automáticamente derivas manuales fuera de Git.

**Problema real:** Cuando un operador ejecuta un `kubectl edit` o `kubectl scale` manual en caliente para resolver una urgencia sin actualizar el repositorio, el estado del clúster diverge de Git (*configuration drift*) y el siguiente despliegue o reinicio revierte el cambio inesperadamente provocando otra caída.

**Modelo mental:** En GitOps el repositorio Git es la única fuente de verdad y las credenciales de escritura sobre el clúster nunca salen al exterior en CI: un agente dentro del clúster compara continuamente el estado deseado (Git) contra el estado vivo y reconcilia cualquier divergencia.

#### Conceptos clave
- **Reconciliación pull-based:** Ciclo continuo donde un controlador dentro del clúster extrae la configuración declarada desde Git y ajusta los recursos vivos para igualarlos.
- **Deriva de configuración (Drift):** Diferencia no registrada entre lo ejecutado en el clúster vivo y los manifiestos versionados en la rama principal de Git.
- **Fuente única de verdad (SSOT):** Principio operativo donde todo cambio autorizado a producción debe quedar registrado como commit en Git antes de aplicarse.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Permitir acceso manual `kubectl apply` a producción junto con ArgoCD/FluxCD con auto-sync habilitado sin educar al equipo: el agente revertirá el parche de emergencia en segundos si el cambio no se hizo primero mediante commit en Git.

```
┌── CD tradicional (push) ──────────────┐   ┌── GitOps (pull) ────────────────────┐
│ Pipeline CI/CD ──▶ kubectl apply           │   │ Repositorio Git (estado deseado)         │
│ (necesita credenciales de escritura          │   │        ▲                                    │
│  sobre el clúster)                                │   │        │ el agente CONSULTA continuamente   │
└─────────────────────────────────┘   │ ArgoCD/FluxCD (dentro del clúster)          │
                                                  │ reconcilia y revierte cambios manuales   │
                                                  └───────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo12/gitops-reconciliacion
cd academia-devops/src/modulo12/gitops-reconciliacion
docker run --rm -u "$(id -u):$(id -g)" -v "$(pwd)":/repo -w /repo --entrypoint sh alpine/git:2.45.2 -c "
  git init -q -b main &&
  git config user.email a@a.com && git config user.name a &&
  echo 'replicas: 3' > deployment-mi-api.yaml &&
  git add -A && git commit -q -m 'estado deseado inicial: 3 replicas'
"
cp deployment-mi-api.yaml estado-real-clúster.yaml
```

Crea el archivo `reconciliar.sh`:

```bash
#!/bin/sh
if ! diff -q deployment-mi-api.yaml estado-real-clúster.yaml >/dev/null 2>&1; then
  echo "DERIVA DETECTADA: el estado real no coincide con Git. Reconciliando..."
  cp deployment-mi-api.yaml estado-real-clúster.yaml
  echo "Reconciliado: estado real ahora coincide con Git."
else
  echo "Sin deriva: el estado real ya coincide con el declarado en Git."
fi
```

```bash
chmod +x reconciliar.sh
./reconciliar.sh
```

```bash
echo "replicas: 99" > estado-real-clúster.yaml
echo "--- cambio manual aplicado directamente al clúster, saltándose Git ---"
cat estado-real-clúster.yaml
./reconciliar.sh
cat estado-real-clúster.yaml
```

#### Ejercicio verificable 5
Actualiza `deployment-mi-api.yaml` en el repositorio Git simulado a `replicas: 5` realizando un nuevo commit con `alpine/git`, ejecuta `./reconciliar.sh` y confirma que el estado del clúster adopta el nuevo valor deseado tras la reconciliación.

**Respuesta esperada:** `./reconciliar.sh` detecta la diferencia frente al commit actualizado, imprime `DERIVA DETECTADA... Reconciliado: estado real ahora coincide con Git.` y `cat estado-real-clúster.yaml` muestra `replicas: 5`.

</details>

### Tema 6: Platform Engineering — Internal Developer Platforms (IDPs) · Avanzado · 20 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: diseñar una interfaz mínima de autoservicio propia de una Internal Developer Platform (IDP) que estandarice creación de repositorios, CI de seguridad, `Dockerfile` y manifiestos de Kubernetes con healthchecks para múltiples equipos sin duplicar configuración manual.

**Problema real:** Cuando cada equipo de producto arma desde cero sus propios pipelines, Dockerfiles y manifiestos de Kubernetes, se multiplican errores repetidos de seguridad, ausencia de probes de salud y una carga cognitiva enorme que frena la entrega de software.

**Modelo mental:** Una IDP trata la plataforma interna como un producto con *Golden Paths* (caminos dorados): ofrece plantillas de autoservicio parametrizadas que empaquetan las mejores prácticas de seguridad, observabilidad y despliegue sin impedir que el equipo se concentre en su lógica de negocio.

#### Conceptos clave
- **Internal Developer Platform (IDP):** Conjunto integrado de herramientas, plantillas y flujos de autoservicio construidos por el equipo de plataforma para acelerar el ciclo de vida de las aplicaciones.
- **Golden Path (Camino dorado):** Ruta soportada, preconfigurada y recomendada para crear, probar y desplegar un servicio cumpliendo estándares corporativos por defecto.
- **Autoservicio gobernado:** Capacidad de un desarrollador para aprovisionar infraestructura o pipelines en minutos mediante entradas simples sin tickets manuales ni pérdida de cumplimiento.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Construir una IDP tan rígida que bloquee necesidades legítimas de los equipos sin ofrecer puntos de extensión, o tan compleja de usar que los desarrolladores prefieran esquivarla copiando scripts viejos.

```
┌── Sin IDP ──────────────────────────┐   ┌── Con IDP ───────────────────────────┐
│ Equipo A construye su pipeline desde cero  │   │ Equipos A, B y C usan la MISMA plataforma  │
│ Equipo B construye el suyo, distinto           │   │ de autoservicio (orquesta Kubernetes,        │
│ Equipo C construye el suyo, inconsistente       │ ≠ │ Terraform, CI/CD, observabilidad, seguridad)  │
│ Resultado: inconsistencia, duplicación             │   │ Resultado: consistencia, menor fricción         │
└─────────────────────────────────┘   └───────────────────────────────────┘
```

```bash
mkdir -p academia-devops/src/modulo12/idp-minima
cd academia-devops/src/modulo12/idp-minima
```

Crea el archivo `crear-servicio.sh`:

```bash
#!/bin/sh
NOMBRE_SERVICIO=$1
if [ -z "$NOMBRE_SERVICIO" ]; then
  echo "Uso: ./crear-servicio.sh <nombre-del-servicio>"
  exit 1
fi
DIR="servicios/$NOMBRE_SERVICIO"
mkdir -p "$DIR/.github/workflows"
cat > "$DIR/Dockerfile" <<FIN
FROM node:22-alpine
WORKDIR /app
CMD ["node", "-e", "console.log('$NOMBRE_SERVICIO activo')"]
FIN
cat > "$DIR/.github/workflows/ci.yml" <<FIN
name: CI de $NOMBRE_SERVICIO
on: [pull_request]
jobs:
  escaneo-seguridad:
    runs-on: ubuntu-latest
    steps:
      - run: echo "escaneo estandar de la plataforma (Modulo 11)"
FIN
cat > "$DIR/deployment.yaml" <<FIN
apiVersion: apps/v1
kind: Deployment
metadata:
  name: $NOMBRE_SERVICIO
spec:
  replicas: 2
  template:
    spec:
      containers:
        - name: $NOMBRE_SERVICIO
          livenessProbe: { httpGet: { path: /health, port: 3000 } }
FIN
echo "Servicio '$NOMBRE_SERVICIO' creado con CI, seguridad y healthchecks preconfigurados."
```

```bash
chmod +x crear-servicio.sh
./crear-servicio.sh mi-nuevo-servicio
find servicios -type f
```

```bash
./crear-servicio.sh servicio-equipo-b
diff servicios/mi-nuevo-servicio/.github/workflows/ci.yml servicios/servicio-equipo-b/.github/workflows/ci.yml | grep -v "^[<>] name:"
echo "diferencias fuera del nombre del servicio: (vacío si son consistentes)"
```

#### Ejercicio verificable 6
Extiende `crear-servicio.sh` para incluir una `readinessProbe` junto a `livenessProbe` en `deployment.yaml`, crea un tercer servicio `servicio-pagos` y compara su `deployment.yaml` contra una plantilla actualizada verificando la consistencia.

**Respuesta esperada:** `find servicios/servicio-pagos -type f` lista `Dockerfile`, `.github/workflows/ci.yml` y `deployment.yaml`, y este último contiene tanto `livenessProbe` como `readinessProbe` configuradas sobre `/health` en el puerto `3000`.

</details>

### Tema 7: FinOps: costos visibles por servicio, etiquetas obligatorias y presupuestos con alertas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás: aplicar prácticas FinOps en infraestructura como código mediante `default_tags` obligatorios en Terraform, presupuestos segmentados por etiqueta de entorno con alertas pronosticadas (`FORECASTED`) y consultas de costo agrupadas en Cost Explorer. Prerrequisitos: Terraform con proveedor AWS y emulador local o cuenta de pruebas con créditos.

**Problema real:** Cuando decenas de microservicios comparten una cuenta sin etiquetado uniforme, la factura mensual aparece como un bloque opaco donde nadie sabe qué entorno (pruebas o producción) o qué equipo disparó el consumo hasta que el mes termina.

**Modelo mental:** FinOps técnico une tres piezas en cadena: `default_tags` garantiza atribución automática en cada recurso desde su nacimiento, `aws_budgets_budget` filtra por etiqueta (`user:entorno$...`) alertando sobre el *ritmo proyectado* (`FORECASTED` > 80%), y Cost Explorer traduce etiquetas en reportes de gasto por unidad de negocio.

#### Conceptos clave
- **`default_tags` (Terraform):** Bloque a nivel de proveedor AWS que inyecta automáticamente un conjunto obligatorio de etiquetas (`proyecto`, `entorno`, `equipo`) en todos los recursos compatibles.
- **Alerta `FORECASTED`:** Notificación de AWS Budgets que se dispara cuando la proyección estadística indica que el gasto superará el umbral antes de fin de mes.
- **Etiqueta de asignación de costos:** Etiqueta activada en facturación para desglosar métricas como `UnblendedCost` por proyecto, entorno o centro de costo en Cost Explorer.

#### CÓMO FUNCIONA
```mermaid
flowchart LR
    T["Terraform default_tags<br/>servicio, entorno, equipo"] --> R["recursos etiquetados"]
    R --> C["Cost Explorer: costo por etiqueta"]
    C --> B["Budget por entorno"]
    B -->|"pronóstico > 80 %"| A["alerta al equipo"]
```

1. **Atribución automática desde el nacimiento:** Configurar `default_tags` (`servicio`, `entorno`, `equipo`) en el proveedor de Terraform inyecta esas etiquetas en cada recurso creado sin depender de que cada desarrollador las escriba a mano.
2. **Visibilidad financiera en Cost Explorer:** Al activar esas etiquetas como *Cost Allocation Tags*, Cost Explorer desglosa el gasto real por equipo o entorno en vez de mostrar una sola factura opaca.
3. **Alerta preventiva por pronóstico:** Un `Budget` filtrado por entorno vigila la tendencia de gasto y avisa al equipo en cuanto el pronóstico mensual supera el `80 %`, dando margen para corregir desvíos antes del cierre de mes.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

**Trampa común:** Crear etiquetas en Terraform con nombres inconsistentes (`Env` vs `entorno`) o olvidar activar las etiquetas definidas por el usuario como *Cost Allocation Tags* en la consola de facturación, haciendo que `cost_filter` o `group-by` devuelvan grupos vacíos.

```hcl
provider "aws" {
  region = "us-east-1"
  default_tags {
    tags = {
      proyecto = "rutaflow"
      entorno  = var.entorno
      equipo   = "plataforma"
    }
  }
}

variable "entorno" { type = string }
```

```hcl
resource "aws_budgets_budget" "entorno" {
  name         = "rutaflow-${var.entorno}"
  budget_type  = "COST"
  limit_amount = var.entorno == "produccion" ? "800" : "150"
  limit_unit   = "USD"
  time_unit    = "MONTHLY"

  cost_filter {
    name   = "TagKeyValue"
    values = [format("user:entorno$%s", var.entorno)]
  }

  notification {
    comparison_operator        = "GREATER_THAN"
    threshold                  = 80
    threshold_type             = "PERCENTAGE"
    notification_type          = "FORECASTED" # avisa por el ritmo, antes de pasarse
    subscriber_email_addresses = ["plataforma@rutaflow.co"]
  }
}
```

```bash
cd infra
terraform plan -var entorno=pruebas
aws ce get-cost-and-usage --time-period Start=2026-11-01,End=2026-11-18 \
  --granularity MONTHLY --metrics UnblendedCost --group-by Type=TAG,Key=entorno
```

```text
terraform plan muestra los recursos con tags_all que incluyen proyecto = "rutaflow", entorno = "pruebas" y equipo = "plataforma", y el presupuesto rutaflow-pruebas con límite 150 USD.
La consulta de costos devuelve un grupo por valor de la etiqueta entorno (por ejemplo, entorno$produccion y entorno$pruebas) con su UnblendedCost.
```

#### Ejercicio verificable 7
Ejecuta `terraform plan -var entorno=produccion` comparando el cambio en `limit_amount` frente a `entorno=pruebas`, y verifica que la etiqueta `entorno` se propaga en `tags_all` y en el filtro `cost_filter` del recurso `aws_budgets_budget.entorno`.

**Respuesta esperada:** El plan de Terraform para `entorno=produccion` muestra el presupuesto `rutaflow-produccion` con `limit_amount = "800"`, `cost_filter` con `user:entorno$produccion` y `notification_type = "FORECASTED"` al `80`%.

</details>

#### Práctica guiada (predice antes de ejecutar)
Antes de abrir la respuesta o correr el comando/código de **De cloud local a un proveedor cloud real**, escribe en 2 líneas qué resultado exacto esperas obtener y qué cambiaría si alteras el parámetro principal del ejemplo.

<details>
<summary>Comprobar criterio de predicción</summary>

Tu predicción es válida si especifica el estado inicial, la transformación aplicada en **DevOps y este curso — del laboratorio a la nube** y el resultado observable (salida, HTTP status, consulta o traza) antes de verificarlo.

</details>

#### Detecta el error
No se configuran presupuestos ni alertas de facturación, y un bucle o recurso olvidado multiplica la factura mensual.

#### Procedimiento recomendado antes de programar (DevOps y este curso — del laboratorio a la nube)

- **Paso 1 — Modela primero la entrada, el estado y la salida esperada:** Antes de escribir código o comandos, anota qué datos entran, qué invariante debe cumplirse y qué error/caso borde debes evitar.
- **Paso 2 — Construye e instrumenta en incrementos pequeños:** Implementa una pieza verificable a la vez y valida su salida real (test unitario, consola o petición HTTP) antes de añadir la siguiente.
- **Paso 3 — Contrasta con la solución paso a paso:** Si tu salida difiere, revisa el caso de prueba mínimo que falla y compara línea a línea con la solución desplegable.

## Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Básico)
Reproduce el ejemplo principal de **DevOps y este curso — del laboratorio a la nube** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Reproduce el ejemplo principal de **DevOps y este curso — del laboratorio a la nube** desde tu terminal en la carpeta viva del curso y verifica la salida real paso a paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Confirma tu ruta actual con `pwd` dentro de la carpeta viva del curso.
2. Ejecuta el ejemplo base y valida que termina con código de salida `0`.
3. Modifica un parámetro de entrada y comprueba cómo cambia el resultado observado.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 2 (Nivel 2 · Intermedio)
Provoca de forma controlada un caso de error o entrada límite relacionado con **DevOps y este curso — del laboratorio a la nube** y corrígelo con una validación explícita.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Provoca de forma controlada un caso de error o entrada límite relacionado con **DevOps y este curso — del laboratorio a la nube** y corrígelo con una validación explícita. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Introduce un dato inválido (vacío, fuera de rango o mal formateado) y lee el mensaje exacto del error.
2. Añade una comprobación clara antes de ejecutar la operación principal.
3. Re-ejecuta con el caso válido y el caso límite para confirmar comportamiento predecible.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Ejercicio 3 (Nivel 3 · Aplicación)
Automatiza la comprobación del ejemplo principal de **DevOps y este curso — del laboratorio a la nube** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Automatiza la comprobación del ejemplo principal de **DevOps y este curso — del laboratorio a la nube** (mediante prueba unitaria, consulta de verificación o script reproducible) para detectar regresiones al modificar el código. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** La arquitectura en la nube aplica el principio de mínimo privilegio en IAM, aislamiento de red por subredes públicas/privadas en VPC, desacoplamiento asíncrono y escalado horizontal sin estado (*stateless*).
- **Paso 1 · Desarrollo paso a paso:** 1. Define una entrada conocida y su salida exacta esperada.
2. Escribe una aserción o comando de verificación que falle si el resultado diverge.
3. Ejecútalo y confirma que pasa en verde tras tu implementación.
- **Comprobación:** Verifica permisos IAM efectivos (sin `*` innecesarios), conectividad entre subredes y métricas de latencia/errores.

</details>

#### Verificación autónoma (rutas de retorno)
1. **Explicas con tus propias palabras el mecanismo o regla principal sin mirar el texto.** — *Si fallas:* relee el Tema 1 desde el principio.
2. **Reproduces el ejemplo o código principal desde cero y verificas la salida esperada.** — *Si fallas:* revisa [Módulo 31](/curso/cloud/31) para asegurar los requisitos previos.
3. **Resuelves los ejercicios propuestos antes de abrir la solución.** — *Si fallas:* repite el ejemplo paso a paso cambiando los datos de entrada.

#### Puente a la siguiente unidad
Continúa ahora con el [Módulo 33](/curso/cloud/33).
