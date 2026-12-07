# Módulo 5: Estadística descriptiva y percentiles p50, p95, p99 (SLOs)

**Objetivo:** Media vs mediana, rango intercuartílico y lectura de colas largas mediante percentiles para Observabilidad.

#### Problema de apertura
En 100 peticiones, 95 tardan 20 ms y 5 tardan 2000 ms. ¿Por qué el p95 y el p99 cuentan historias completamente distintas a la media?

#### Marco teórico y modelo mental
En latencias web y tiempos de respuesta la distribución es fuertemente asimétrica hacia la derecha. La media se distorsiona con pocos valores extremos y oculta problemas de cola; por eso los SLOs de SRE se definen sobre **p95** y **p99**.

### Tema 1: Estadística descriptiva y percentiles p50, p95, p99 (SLOs) · Integración · 2 h

En latencias web y tiempos de respuesta la distribución es fuertemente asimétrica hacia la derecha. La media se distorsiona con pocos valores extremos y oculta problemas de cola; por eso los SLOs de SRE se definen sobre **p95** y **p99**.

#### Procedimiento y ejemplo resuelto paso a paso

Paso 1: ordena las 100 muestras. Paso 2: \(p_{50} = 20\,\text{ms}\), \(p_{95} = 20\,\text{ms}\), pero \(p_{99} = \mathbf{2000\,\text{ms}}\) (el 1 % más lento sufre 2 s de espera). Media = \(0.95(20) + 0.05(2000) = 119\,\text{ms}\).

#### Práctica guiada (predice antes de desplegar)
¿Puedes promediar los p99 de dos servidores para obtener el p99 global?

<details>
<summary>Comprobar predicción</summary>

**No.** Los percentiles no son aditivos ni promediables; necesitas combinar histogramas.

</details>

#### Detecta el error
Un equipo reporta «latencia media de 30 ms» como prueba de que nadie sufre lentitud. Explica el engaño.

