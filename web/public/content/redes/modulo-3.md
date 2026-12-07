# Módulo 3: DNS: Resolución de nombres y registros clave

**Objetivo:** Registros `A`, `AAAA`, `CNAME`, `MX`, `TXT`, caché TTL y diagnóstico con `dig`.

#### Problema de apertura
Cambiaste la IP de tu servidor hace 10 minutos, pero algunos usuarios siguen yendo al servidor viejo. ¿Por qué?

#### Marco teórico y modelo mental
DNS traduce nombres legibles (`api.ejemplo.com`) a direcciones IP consultando recursivamente servidores raíz, TLD y autoritativos, cacheando resultados según el TTL.

**Ficha conceptual (las 5 preguntas clave para DNS: Resolución de nombres y registros clave):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **DNS: Resolución de nombres y registros clave** dentro de `redes`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **DNS: Resolución de nombres y registros clave** en proyectos de redes. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `redes`. |
| **Por qué se aplica aquí** | Porque dominar **DNS: Resolución de nombres y registros clave** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **DNS: Resolución de nombres y registros clave**. |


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

- **Mapa de la pregunta:** **TE DAN:** Resuelve el caso de *Práctica guiada* sobre **DNS: Resolución de nombres y registros clave** justificando cada paso. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica datos y regla/principio del módulo. **Paso 2:** Aplica el procedimiento sin omitir pasos. **Resultado:** Para crear un alias que apunta a otro nombre de dominio.
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Identifica la falla lógica o técnica y corrígela: Un equipo cambia el TTL a 1 semana justo antes de migrar servidores de IP.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Identifica la falla lógica o técnica y corrígela: Un equipo cambia el TTL a 1 semana justo antes de migrar servidores de IP. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** Las redes de computadores operan por encapsulación en capas: IP enruta paquetes entre subredes (L3), TCP garantiza entrega ordenada con control de flujo (L4), UDP prioriza baja latencia y DNS/ARP resuelven nombres y direcciones físicas.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** Se violó una hipótesis o invariante del tema. **Corrección:** Verifica las condiciones de **DNS: Resolución de nombres y registros clave** y aplica la regla correcta.
- **Comprobación:** Comprueba tablas de enrutamiento, máscaras/CIDR o captura de paquetes verificando puertos y cabeceras esperadas.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Explico el modelo mental de **DNS: Resolución de nombres y registros clave** con mis palabras? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Completé el procedimiento paso a paso y el Ejercicio 1 sin ver la solución? — Si fallas, repite el *Ejemplo resuelto*.
3. **Criterio 3:** ¿Corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **DNS: Resolución de nombres y registros clave** dominado, cuentas con la base exacta para avanzar al siguiente módulo.
