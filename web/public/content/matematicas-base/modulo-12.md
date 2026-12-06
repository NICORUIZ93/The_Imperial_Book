# Módulo 12: Matrices, determinantes, regla de Cramer y matriz inversa

> **De dónde venimos:** Sabes resolver sistemas por Gauss. Ahora das el salto al lenguaje compacto \(A\mathbf{x} = \mathbf{b}\) usado en el espacio de estados moderno del Ogata.

## Objetivos de aprendizaje
- Multiplicar matrices comprobando compatibilidad de dimensiones.
- Calcular determinantes 2×2 y 3×3 e interpretar \(\det(A) = 0\).
- Hallar la inversa \(A^{-1}\) de matrices 2×2 y aplicar Cramer en sistemas pequeños.

## Aprende construyendo

### Tema 1: Producto matricial, determinantes e inversa A⁻¹ · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En el espacio de estados \(\dot{\mathbf{x}} = A\mathbf{x} + B\mathbf{u}\), la función de transferencia es \(G(s) = C(sI - A)^{-1}B\). Sin manejar inversas y determinantes esa fórmula es ilegible.

> **Modelo mental:** Una matriz es una máquina que rota y estira vectores; su **determinante** mide por cuánto multiplica el área (o volumen). Si \(\det(A)=0\), aplastó el espacio y no se puede deshacer (no hay inversa).

#### Cómo funciona

Para multiplicar \(A_{m\times n} B_{n\times p}\), cada entrada \((i,j)\) es el producto punto de la **fila \(i\) de \(A\)** con la **columna \(j\) de \(B\)**. Para una matriz 2×2 \(\begin{pmatrix}a&b\\c&d\end{pmatrix}\), su determinante es \(ad-bc\) y su inversa es \(\frac{1}{ad-bc}\begin{pmatrix}d&-b\\-c&a\end{pmatrix}\).

\[
A^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}, \qquad \det(A) \neq 0
\]

```mermaid
flowchart LR
  A["Matriz A (2×2)"] --> Det{"¿det(A) = ad - bc ≠ 0?"}
  Det -->|Sí| Inv["Existe A⁻¹ -> solución única x = A⁻¹b"]
  Det -->|No| Sing["Matriz singular (sin inversa)"]
```

> **En 60 segundos:** Fila por columna para multiplicar; en 2×2 intercambia diagonal principal, cambia signo a la secundaria y divide por \(ad-bc\).

> **Sí vs No:**
> - **Sí:** Comprobar siempre \(A \cdot A^{-1} = I\) tras calcular una matriz inversa.
> - **No:** Suponer que \(AB = BA\): el orden del producto matricial SÍ altera el resultado.

> **Predice antes de ejecutar:** ¿Cuál es la inversa de \(A = \begin{pmatrix} 4 & 1 \\ 2 & 1 \end{pmatrix}\)?
>
> **Respuesta:** \(\det(A) = 4(1)-1(2) = 2\), así que \(A^{-1} = \frac{1}{2}\begin{pmatrix} 1 & -1 \\ -2 & 4 \end{pmatrix} = \begin{pmatrix} 0.5 & -0.5 \\ -1 & 2 \end{pmatrix}\).

> **Trampa común:** Olvidar dividir por el determinante al escribir la inversa 2×2.

#### Glosario del tema
- **Matriz identidad (I):** Matriz cuadrada con 1s en la diagonal principal y 0s fuera; actúa como el número 1 en multiplicación.
- **Matriz singular:** Matriz cuadrada con \(\det(A) = 0\) que no posee inversa.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/13_matrices.py` · Comando de verificación: `python3 src/13_matrices.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/13_matrices.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/13_matrices.py
def det2(A): return A[0][0]*A[1][1] - A[0][1]*A[1][0]
def inv2(A):
    d = det2(A)
    return [[A[1][1]/d, -A[0][1]/d], [-A[1][0]/d, A[0][0]/d]]

A = [[4, 1], [2, 1]]
print("det(A) =", det2(A), "| A^-1 =", inv2(A))
EOF
python3 src/13_matrices.py
```

#### Ejercicio verificable 1

Calcula el determinante de \(\begin{pmatrix} 3 & 2 \\ 1 & 4 \end{pmatrix}\) y su matriz inversa.

**Respuesta esperada:** \(\det = 10\), \(A^{-1} = \begin{pmatrix} 0.4 & -0.2 \\ -0.1 & 0.3 \end{pmatrix}\).

</details>

### Tema 2: Batería de agilidad graduada (5 problemas con solución paso a paso) · Aplicación · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En Cálculo, Circuitos y Control (Ogata) no te frenan los conceptos profundos, sino dudar 40 segundos en un signo, un despeje o un complejo. La agilidad mecánica libera tu mente para el problema de ingeniería.

> **Modelo mental:** Practicar matemáticas es como tocar escalas musicales: primero despacio y exacto, luego a velocidad fluida sin mirar las notas.

#### Cómo funciona

Resuelve primero los 5 problemas en papel sin mirar la columna derecha; luego comprueba cada respuesta y anota en tu cuaderno de errores cualquier fallo de signo o despeje para repetirlo en 48 horas.

| # | Problema de agilidad | Resultado exacto y clave rápida |
|---|---|---|
| **1** | \(\det\begin{pmatrix}5&2\\3&4\end{pmatrix}\) | \(20 - 6 = 14\) |
| **2** | \(\begin{pmatrix}1&2\\0&1\end{pmatrix}\begin{pmatrix}3\\4\end{pmatrix}\) | \(\begin{pmatrix}11\\4\end{pmatrix}\) |
| **3** | ¿Tiene inversa \(\begin{pmatrix}2&4\\1&2\end{pmatrix}\)? | No, \(\det = 4-4 = 0\) |
| **4** | Determinante de \(\text{diag}(2, -3, 5)\) | \(2(-3)(5) = -30\) |
| **5** | \((sI - A)\) para \(A = \begin{pmatrix}0&1\\-2&-3\end{pmatrix}\) | \(\begin{pmatrix}s&-1\\2&s+3\end{pmatrix}\) |


> **En 60 segundos:** Completa la batería de 5 ejercicios en menos de 8 minutos con 100 % de precisión antes de avanzar al siguiente módulo.

> **Trampa común:** Leer la solución creyendo que "ya la entendiste" sin haber resuelto el ejercicio a mano con lápiz y papel.

#### Glosario del tema
- **Agilidad algebraica:** Capacidad de transformar expresiones matemáticas sin errores de signo en pocos segundos.
- **Verificación simbólica:** Comprobación de tu resultado manual usando Python/SymPy para detectar fallos ocultos.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que actualizas ahora: `docs/bitacora-agilidad.md` · Comando de verificación: `tail -n 5 docs/bitacora-agilidad.md`.

**Paso 1 — Registra tu tiempo y precisión en la batería de agilidad:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/docs
cd ~/labs/matematicas-base/aurora-math
printf -- "- [Módulo 12] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

En el ejercicio 5 de la batería, ¿qué polinomio se obtiene al calcular \(\det(sI - A)\)?

**Respuesta esperada:** \(s(s+3) - (-1)(2) = s^2 + 3s + 2\) (¡exactamente el polinomio característico del sistema!).

</details>

## Bibliografía recomendada para profundizar
- **Álgebra Lineal y sus Aplicaciones (4ª ed.)** — David C. Lay, Cap. 2.1–2.2 y 3.1 (Matrices, inversas y determinantes).

> **Hacia dónde vamos:** Acabas de tocar el corazón del espacio de estados: profundízalo en el [Módulo 13: Autovalores y autovectores](/curso/matematicas-base/13).
