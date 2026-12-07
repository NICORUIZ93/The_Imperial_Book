# Módulo 5: Networking, HTTP y automatización práctica

**Objetivo:** Clientes HTTP (`urllib`/`requests`), códigos de estado, timeouts obligatorios y sockets TCP básicos.

#### Problema de apertura
Un script de monitoreo se queda congelado 2 horas cuando un servidor remoto deja de responder paquetes.

#### Marco teórico y modelo mental
Toda llamada de red debe definir un **`timeout`** explícito y verificar el código de estado HTTP antes de parsear el cuerpo JSON, porque la red externa puede colgar indefinidamente o devolver HTML de error.

**Ficha conceptual (las 5 preguntas clave para Networking, HTTP y automatización práctica):**

| Pregunta | Respuesta directa |
|---|---|
| **Qué es** | Modelo técnico y conjunto de mecanismos de **Networking, HTTP y automatización práctica** dentro de `python`. |
| **Para qué sirve** | Para diseñar, implementar y depurar soluciones reales de **Networking, HTTP y automatización práctica** en proyectos de python. |
| **De dónde sale** | De la arquitectura, especificaciones oficiales y mejores prácticas de `python`. |
| **Por qué se aplica aquí** | Porque dominar **Networking, HTTP y automatización práctica** evita fallos silenciosos, deuda técnica y cuellos de botella en producción. |
| **Cómo se comprueba** | Ejecutando pruebas reproducibles, validando casos borde e inspeccionando la salida o métricas reales de **Networking, HTTP y automatización práctica**. |


### Tema 1: Networking, HTTP y automatización práctica · Aplicación · 2,5 h

Toda llamada de red debe definir un **`timeout`** explícito y verificar el código de estado HTTP antes de parsear el cuerpo JSON, porque la red externa puede colgar indefinidamente o devolver HTML de error.

#### Procedimiento y ejemplo resuelto paso a paso

```python
import socket
sock = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
sock.settimeout(1.5)
try:
    estado = sock.connect_ex(('127.0.0.1', 80))
    print('Abierto' if estado == 0 else 'Cerrado/Filtrado')
finally:
    sock.close()
```

#### Práctica guiada (predice antes de desplegar)
¿Qué devuelve `connect_ex` cuando la conexión TCP tiene éxito?

<details>
<summary>Comprobar predicción</summary>

Devuelve `0` (código de error cero).

</details>

#### Detecta el error
Un desarrollador hace `requests.get(url)` sin `timeout=`. Explica por qué el hilo queda bloqueado indefinidamente.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Networking, HTTP y automatización práctica** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Aplica directamente el concepto central de **Networking, HTTP y automatización práctica** al caso planteado en la práctica guiada y comprueba tus cálculos. **TE PIDEN:** Entregar la implementación, comando o análisis verificado.
- **Regla aplicada y por qué (teoría):** En interfaces reactivas modernas, el flujo de datos unidireccional actualiza el DOM solo cuando cambia el estado (signals/hooks/observables), evitando mutaciones directas y fugas de memoria al cancelar suscripciones en el desmontaje.
- **Paso 1 · Desarrollo paso a paso:** **Paso 1:** Identifica los datos del problema y verifica las condiciones del método. **Paso 2:** Ejecuta la operación o transformación sin omitir signos. **Resultado:** Devuelve `0` (código de error cero).
- **Comprobación:** Comprueba en el navegador o test de componente que el estado inicial, las transiciones y la limpieza de efectos funcionen sin errores.

</details>

#### Ejercicio 2 (Nivel 2 · Análisis de error)
Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un desarrollador hace `requests.get(url)` sin `timeout=`. Explica por qué el hilo queda bloqueado indefinidamente.

<details>
<summary>Ver solución paso a paso</summary>

- **Mapa de la pregunta:** **TE DAN:** Explica por escrito y corrige el fallo planteado en la sección *Detecta el error*: Un desarrollador hace `requests.get(url)` sin `timeout=`. **TE PIDEN:** Explica por qué el hilo queda bloqueado indefinidamente.
- **Regla aplicada y por qué (teoría):** Una API REST robusta valida esquemas de entrada en el borde (DTOs), separa controladores HTTP de la lógica de dominio/servicios, mapea errores a códigos HTTP semánticos (`400`, `404`, `409`, `500`) y evita filtrar detalles internos.
- **Paso 1 · Desarrollo paso a paso:** **Diagnóstico:** El error proviene de omitir una hipótesis o regla estructural del tema. **Corrección:** Reaplica la definición formal de **Networking, HTTP y automatización práctica** verificando dimensiones/tipos/condiciones antes de concluir.
- **Comprobación:** Envía peticiones de prueba (válida e inválida) verificando código de estado HTTP, *payload* JSON y cabeceras.

</details>

### Verificación autónoma y rutas de retorno
1. **Criterio 1:** ¿Puedo explicar con mis palabras el porqué de **Networking, HTTP y automatización práctica** sin leer fórmulas? — Si fallas, relee *Marco teórico y modelo mental*.
2. **Criterio 2:** ¿Resolví el ejemplo paso a paso y el Ejercicio 1 sin consultar la solución hasta terminar? — Si fallas, repite el *Procedimiento paso a paso*.
3. **Criterio 3:** ¿Detecté y corregí el error típico del Ejercicio 2? — Si fallas, repasa *Detecta el error*.

#### Puente al siguiente módulo
Con **Networking, HTTP y automatización práctica** consolidado, ya cuentas con el prerrequisito exacto para avanzar al siguiente módulo de la secuencia.
