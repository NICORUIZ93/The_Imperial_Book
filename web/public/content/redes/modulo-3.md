# Módulo 3: DNS: Resolución de nombres y registros clave

**Objetivo:** Registros `A`, `AAAA`, `CNAME`, `MX`, `TXT`, caché TTL y diagnóstico con `dig`.

#### Problema de apertura
Cambiaste la IP de tu servidor hace 10 minutos, pero algunos usuarios siguen yendo al servidor viejo. ¿Por qué?

#### Marco teórico y modelo mental
DNS traduce nombres legibles (`api.ejemplo.com`) a direcciones IP consultando recursivamente servidores raíz, TLD y autoritativos, cacheando resultados según el TTL.

### Tema 1: DNS: Resolución de nombres y registros clave · Aplicación · 1,5 h

DNS traduce nombres legibles (`api.ejemplo.com`) a direcciones IP consultando recursivamente servidores raíz, TLD y autoritativos, cacheando resultados según el TTL.

#### Procedimiento y ejemplo resuelto paso a paso

**Causa:** El **TTL** del registro DNS anterior aún no expiró en los resolvers intermedios.

#### Práctica guiada (predice antes de desplegar)
¿Para qué sirve un registro `CNAME`?

<details>
<summary>Comprobar predicción</summary>

Para crear un alias que apunta a otro nombre de dominio.

</details>

#### Detecta el error
Un equipo cambia el TTL a 1 semana justo antes de migrar servidores de IP.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Resuelve el caso de *Práctica guiada* sobre **DNS: Resolución de nombres y registros clave** justificando cada paso.

<details>
<summary>Ver solución paso a paso</summary>

**Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Para crear un alias que apunta a otro nombre de dominio.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un equipo cambia el TTL a 1 semana justo antes de migrar servidores de IP.

<details>
<summary>Ver solución paso a paso</summary>

**Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **DNS: Resolución de nombres y registros clave** y aplica la regla correcta.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **DNS: Resolución de nombres y registros clave** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **DNS: Resolución de nombres y registros clave** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
