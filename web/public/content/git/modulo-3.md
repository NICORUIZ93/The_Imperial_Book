# Módulo 3: Automatización: Git Hooks, firma SSH/GPG y secretos

> Protege tu repositorio antes de que ocurra un incidente: hooks reproducibles compartidos en equipo, firma criptográfica de commits con llaves SSH y protocolo real ante filtración de secretos.

## Aprende construyendo

### Tema 1: Hooks versionados con `core.hooksPath` y firma de commits SSH · Avanzado · 35 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- versionar hooks compartibles en `.githooks/` sin depender de copiar `.git/hooks` manualmente;
- bloquear commits que incluyan archivos `.env` o claves privadas accidentalmente;
- firmar commits usando una llave SSH moderna (`gpg.format = ssh`).

> **Problema real:** la carpeta `.git/hooks/` no se sube al repositorio remoto; aunque escribas validaciones allí, nadie del equipo las tiene activas y los secretos terminan entrando igual en CI.

> **Modelo mental:** `git config core.hooksPath .githooks` redirige las puertas de seguridad de Git desde una carpeta local invisible hacia una carpeta versionada del propio proyecto.

#### Cómo funciona

```mermaid
flowchart LR
  Commit["git commit"] --> Hook[".githooks/pre-commit"]
  Hook -->|"detecta .env o patrón clave"| Block["Abortado antes de crear objeto"]
  Hook -->|"limpio (exit 0)"| Sign["Firma con llave SSH -> Commit verificado"]
```

1. Configurar `git config core.hooksPath .githooks` redirige los ganchos de Git desde `.git/hooks/` (ignorado por el repo) a una carpeta versionada compartida por todo el equipo.
2. Al lanzar `git commit`, `.githooks/pre-commit` escanea `git diff --cached --name-only` y aborta con `exit 1` si detecta archivos `.env` o `.pem`, impidiendo que el secreto entre siquiera al historial local.
3. Si el staging está limpio (`exit 0`), Git firma el objeto con tu llave SSH (`gpg.format = ssh`) para certificar autoría, recordando duplicar el chequeo en CI frente a `--no-verify`.

#### Glosario del tema
- **`core.hooksPath`:** opción de configuración de Git que apunta a un directorio versionado donde viven los hooks del repositorio.
- **Firma SSH de commits:** verificación criptográfica introducida en Git 2.34+ que autentica la autoría de cada commit usando tu llave pública SSH (`allowed_signers`).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Crea un hook `pre-commit` versionado en `.githooks/` que rechace cualquier archivo `.env` en staging y actívalo en el repositorio:

```bash
mkdir -p lab-hooks/.githooks && cd lab-hooks
git init -q -b main && git config user.name "Dev" && git config user.email "dev@ejemplo.dev"

cat <<'EOF' > .githooks/pre-commit
#!/bin/sh
if git diff --cached --name-only | grep -qE '(^|/)\.env(\.|$)|\.pem$'; then
  echo "ERROR: bloqueado intento de commitear credenciales (.env / .pem)" >&2
  exit 1
fi
EOF
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks

echo "API_KEY=secreto" > .env
git add .env
git commit -m "prueba bloqueo" || echo "Bloqueado correctamente por el hook"
```

> **Trampa común:** confiar únicamente en hooks locales como única barrera de seguridad. Un usuario puede saltarlos con `--no-verify`; los checks críticos siempre deben repetirse en CI en el servidor.

#### Ejercicio verificable 1
¿Qué flag desactiva la ejecución de los hooks `pre-commit` y `commit-msg`, razón por la cual CI también debe validar?

**Respuesta esperada:** --no-verify
</details>

### Tema 2: Respuesta correcta ante un secreto filtrado en Git · Avanzado · 25 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al finalizar este tema podrás:
- explicar por qué `git rm` deja el secreto visible en commits anteriores;
- seguir el orden obligatorio ante una fuga (rotar primero, limpiar historial después);
- usar herramientas dedicadas (`git filter-repo`) cuando debas purgar un archivo de toda la historia.

> **Problema real:** subes una API key real a un repositorio, haces otro commit borrando la línea y crees que está a salvo, pero bots automatizados escanean los diffs públicos en segundos y encuentran el commit original.

> **Modelo mental:** Git es inmutable por diseño: cada commit apunta al árbol completo del momento; borrar algo en el commit N+1 solo oculta el archivo en el presente mientras conserva la copia intacta en el commit N.

#### Cómo funciona

```mermaid
flowchart LR
  Leak["1. Secreto subido a remoto"] --> Rotate["2. ROTAR / REVOCAR credencial en el proveedor"]
  Rotate --> Purge["3. Purgar historial (git filter-repo)"]
  Purge --> Audit["4. Revisar logs de acceso y prevenir con hook/CI"]
```

1. En cuanto una credencial llega a un remoto, `git rm` es insuficiente porque el commit original sigue expuesto con `git log -S`; la acción urgente e innegociable es **rotar y revocar** la clave en el proveedor para neutralizar bots que escanean diffs al instante.
2. Solo con la credencial invalidada reescribes y purgas el archivo de todo el historial mediante `git filter-repo`.
3. Por último, auditas los logs de acceso en busca de uso indebido y blindas el flujo con hooks y escáneres en CI para evitar nuevas fugas.

#### Glosario del tema
- **Rotación de credenciales:** invalidar inmediatamente la clave comprometida y emitir una nueva antes de preocuparse por la limpieza cosmética de Git.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso
Comprueba cómo un secreto borrado con `git rm` permanece legible con `git log -S` y `git show`:

```bash
git rm -rf --cached .env 2>/dev/null || true
echo "DB_PASS=super_secreta_123" > app.env
git add app.env && git commit -qm "add env"
git rm -q app.env && git commit -qm "remove env"
# Cualquiera con acceso al repo recupera el secreto en 1 comando:
git log -S "super_secreta_123" -p --oneline
```

> **Trampa común:** reescribir el historial público con `git filter-repo` y olvidar revocar el token filtrado; para entonces la credencial ya pudo quedar cacheada en forks, CI o escáneres automáticos.

#### Ejercicio verificable 2
¿Qué debes hacer **antes** de limpiar el historial con `git filter-repo` si una clave real ya llegó a un remoto?

**Respuesta esperada:** rotar la clave|revocar la clave|rotar la credencial|revocar el secreto
</details>

## Construcción guiada del capítulo

### Comprueba lo construido

Configura `.githooks/pre-commit` en un proyecto nuevo con `core.hooksPath`, verifica que rechaza un `.env` añadido por error y deja un `README.md` describiendo cómo activar hooks al clonar (`git config core.hooksPath .githooks`).
