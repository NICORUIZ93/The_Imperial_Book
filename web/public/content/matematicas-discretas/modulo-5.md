# Módulo 5: Teoría de grafos y recurrencias de algoritmos

**Objetivo:** Grafos dirigidos/no dirigidos, árboles (\(|E| = |V|-1\)), grados y recurrencias tipo Divide y Vencerás.

#### Marco teórico y modelo mental
Un grafo \(G=(V,E)\) modela redes, dependencias de paquetes (DAG) y rutas. En todo grafo no dirigido, la suma de grados de todos los vértices es exactamente \(2|E|\).

### Tema 1: Teoría de grafos y recurrencias de algoritmos · Integración · 2 h

Un grafo \(G=(V,E)\) modela redes, dependencias de paquetes (DAG) y rutas. En todo grafo no dirigido, la suma de grados de todos los vértices es exactamente \(2|E|\).

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Todo árbol conexo acíclico cumple \(|E| = |V| - 1\). **Paso 2:** \(12 - 1 = 11\) aristas.

#### Práctica guiada (predice antes de desplegar)
¿Qué propiedad define a un DAG (como el historial de Git)?

<details>
<summary>Comprobar predicción</summary>

Es un grafo dirigido sin ciclos.

</details>

#### Detecta el error
Un estudiante cuenta cada arista una sola vez al sumar los grados de los vértices.

