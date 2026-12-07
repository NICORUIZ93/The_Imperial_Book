# Módulo 1: Lógica proposicional, equivalencias y cuantificadores

**Objetivo:** Tablas de verdad, implicación \(P \implies Q\), De Morgan y cuantificadores \(\forall, \exists\).

#### Problema de apertura
Simplifica la condición de acceso `!(esAdmin && activo)`.

#### Marco teórico y modelo mental
Una implicación \(P \implies Q\) solo es falsa cuando \(P\) es verdadera y \(Q\) falsa; su contrarrecíproca equivalente es \(\neg Q \implies \neg P\).

### Tema 1: Lógica proposicional, equivalencias y cuantificadores · Fundamentos · 2 h

Una implicación \(P \implies Q\) solo es falsa cuando \(P\) es verdadera y \(Q\) falsa; su contrarrecíproca equivalente es \(\neg Q \implies \neg P\).

![Diagrama conceptual de matematicas-discretas](/content/figures/fundamentos/gap-discretas.svg)

#### Procedimiento y ejemplo resuelto paso a paso

**Paso 1:** Aplica De Morgan: \(\neg(P\land Q) \equiv \neg P \lor \neg Q\). **Paso 2:** Equivale a `!esAdmin || !activo`.

#### Práctica guiada (predice antes de desplegar)
¿Cuándo es falsa la proposición `Si llueve, la calle se moja`?

<details>
<summary>Comprobar predicción</summary>

Únicamente cuando llueve y la calle NO se moja.

</details>

#### Detecta el error
Un estudiante confunde la recíproca (\(Q \implies P\)) con la contrarrecíproca (\(\neg Q \implies \neg P\)).

