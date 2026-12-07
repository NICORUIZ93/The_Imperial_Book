# Módulo 2: Matrices y transformaciones lineales

**Objetivo:** Operaciones matriciales, producto matriz-vector \(A\mathbf{x}\) como combinación lineal de columnas y composición.

#### Problema de apertura
Necesitas rotar y escalar coordenadas 2D en un videojuego o robot. ¿Cómo aplicas ambas transformaciones en un solo producto matricial?

#### Marco teórico y modelo mental
Una matriz \(A\) de \(m\times n\) codifica una transformación lineal que lleva vectores de \(\mathbb{R}^n\) a \(\mathbb{R}^m\). Multiplicar \(A\mathbf{x}\) equivale a combinar linealmente las columnas de \(A\) usando las entradas de \(\mathbf{x}\) como pesos.

### Tema 1: Matrices y transformaciones lineales · Fundamentos · 2 h

Una matriz \(A\) de \(m\times n\) codifica una transformación lineal que lleva vectores de \(\mathbb{R}^n\) a \(\mathbb{R}^m\). Multiplicar \(A\mathbf{x}\) equivale a combinar linealmente las columnas de \(A\) usando las entradas de \(\mathbf{x}\) como pesos.

#### Procedimiento y ejemplo resuelto paso a paso

Sean \(A = \begin{pmatrix}2 & 1\\ 0 & 3\end{pmatrix}\) y \(\mathbf{x} = \begin{pmatrix}4\\ -1\end{pmatrix}\). Paso 1: verifica dimensiones (\(2\times 2\) por \(2\times 1 \to 2\times 1\)). Paso 2: \(A\mathbf{x} = 4\begin{pmatrix}2\\0\end{pmatrix} + (-1)\begin{pmatrix}1\\3\end{pmatrix} = \begin{pmatrix}7\\ -3\end{pmatrix}\).

#### Práctica guiada (predice antes de desplegar)
Si \(A\) es \(3\times 2\) y \(B\) es \(2\times 4\), ¿qué dimensión tiene \(AB\) y existe \(BA\)?

<details>
<summary>Comprobar predicción</summary>

\(AB\) es \(3\times 4\); \(BA\) no existe porque las dimensiones internas \(4 \neq 3\) no coinciden.

</details>

#### Detecta el error
Un estudiante asume que \(AB = BA\) para cualesquiera matrices cuadradas. Muestra por qué la multiplicación matricial no es conmutativa.

### Ejercicios propuestos (con solución paso a paso)

#### Ejercicio 1 (Nivel 1 · Base)
Aplica directamente el concepto central de **Matrices y transformaciones lineales** al caso planteado en la práctica guiada y comprueba tus cálculos.

<details>
<summary>Ver solución paso a paso</summary>

- **Regla aplicada y por qué (teoría):** En álgebra lineal, los sistemas \(Ax = b\), bases y transformaciones se resuelven mediante reducción gaussiana, determinantes o ecuación característica \(\det(A - \lambda I) = 0\) conservando la independencia lineal.
- **Paso 1 · Planteamiento y cálculo:** **Resultado:** \(AB\) es \(3\times 4\); \(BA\) no existe porque las dimensiones internas \(4 \neq 3\) no coinciden.
- **Comprobación:** Sustituye la solución en \(Ax = b\) o verifica \(A v = \lambda v\) e independencia lineal.

</details>

