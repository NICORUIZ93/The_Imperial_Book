# Módulo 11: Vectores en R² y R³ y sistemas de ecuaciones lineales (Gauss-Jordan)

> **De dónde venimos:** Dominas números complejos. Ahora resolverás con método cualquier sistema de 2×2 o 3×3 salido de mallas de Kirchhoff, nodos o equilibrio mecánico.

## Objetivos de aprendizaje
- Operar vectores (suma, magnitud, producto punto y ortogonalidad).
- Plantear sistemas lineales en matriz aumentada \([A \mid b]\).
- Resolver sistemas 2×2 y 3×3 mediante eliminación de Gauss-Jordan paso a paso.

## Aprende construyendo

### Tema 1: Vectores, producto punto y eliminación de Gauss-Jordan · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un circuito con 3 mallas genera 3 ecuaciones simultáneas; despejar a ciegas por sustitución produce cadenas interminables de errores de signo.

> **Modelo mental:** Un sistema 2×2 son dos rectas buscando su punto de cruce. Gauss-Jordan hace operaciones limpias de fila (intercambiar, escalar, sumar múltiplos) para dejar una escalera donde las incógnitas salen despejadas solas.

#### Cómo funciona

Escribe los coeficientes en una matriz aumentada \([A \mid b]\). Haz ceros debajo de cada pivote diagonal (eliminación hacia adelante) y luego despeja de abajo hacia arriba (o haz ceros arriba para Gauss-Jordan). En vectores, el **producto punto** \(\mathbf{u}\cdot\mathbf{v} = \sum u_i v_i = |u||v|\cos\theta\) vale 0 exactamente cuando los vectores son perpendiculares.

\[
\mathbf{u} \cdot \mathbf{v} = u_1 v_1 + u_2 v_2 + u_3 v_3 = |\mathbf{u}||\mathbf{v}|\cos\theta
\]

```mermaid
flowchart LR
  Sys["Sistema 3×3 (Kirchhoff)"] --> Aug["Matriz aumentada [A | b]"]
  Aug --> Piv["Hacer ceros bajo pivotes (Gauss)"]
  Piv --> Sol["Sustitución hacia atrás -> I1, I2, I3"]
```

> **En 60 segundos:** Gauss convierte cualquier sistema lineal \(Ax=b\) en una escalera triangular fácil de resolver. Producto punto = 0 equivale a perpendicularidad.

> **Sí vs No:**
> - **Sí:** Comprobar siempre la solución sustituyendo los valores hallados en TODAS las ecuaciones originales.
> - **No:** Modificar una fila olvidando aplicar exactamente la misma operación al término independiente de la columna derecha.

> **Predice antes de ejecutar:** Si al reducir una matriz aumentada aparece la fila \([0 \; 0 \; 0 \mid 5]\), ¿qué significa?
>
> **Respuesta:** Representa \(0 = 5\) (contradicción): el sistema es **inconsistente** y no tiene solución.

> **Trampa común:** Elegir un pivote igual a 0: si ocurre, simplemente intercambia esa fila con otra inferior que tenga pivote distinto de cero.

#### Glosario del tema
- **Matriz aumentada:** Matriz que agrupa los coeficientes del sistema junto a la columna de términos independientes.
- **Pivote:** Primer elemento distinto de cero en una fila usado para anular los elementos debajo de él.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/12_vectores_gauss.py` · Comando de verificación: `python3 src/12_vectores_gauss.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/12_vectores_gauss.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/12_vectores_gauss.py
def gauss(A, b):
    n = len(b)
    M = [row[:] + [b[i]] for i, row in enumerate(A)]
    for i in range(n):
        piv = M[i][i]
        M[i] = [v / piv for v in M[i]]
        for j in range(n):
            if j != i:
                f = M[j][i]
                M[j] = [M[j][k] - f * M[i][k] for k in range(n + 1)]
    return [M[i][-1] for i in range(n)]

# Ejemplo: 2x + y = 7, x - y = 2 -> x=3, y=1
print("Solución [x, y] =", gauss([[2.0, 1.0], [1.0, -1.0]], [7.0, 2.0]))
EOF
python3 src/12_vectores_gauss.py
```

#### Ejercicio verificable 1

Resuelve por Gauss el sistema \(2I_1 - I_2 = 5\), \(-I_1 + 3I_2 = 5\) y verifica que \((2, -1)\) y \((1, 2)\) son ortogonales.

**Respuesta esperada:** \(I_1 = 4\text{ A}, I_2 = 3\text{ A}\). Producto punto \(2(1) + (-1)(2) = 0\) (ortogonales).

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
| **1** | Magnitud de \((3, 4, 0)\) | \(5\) |
| **2** | Producto punto \((1,2,3)\cdot(4,-1,2)\) | \(4 - 2 + 6 = 8\) |
| **3** | Resolver \(x+y=10, x-y=4\) | \(x=7, y=3\) |
| **4** | Resolver \(3x+2y=12, x+y=5\) | \(x=2, y=3\) |
| **5** | ¿Son ortogonales \((3, -6)\) y \((2, 1)\)? | Sí, \(3(2)+(-6)(1)=0\) |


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
printf -- "- [Módulo 11] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Qué indica una fila completa de ceros \([0 \; 0 \; 0 \mid 0]\) al terminar Gauss?

**Respuesta esperada:** Que una ecuación era redundante (dependiente) y el sistema tiene **infinitas soluciones** (si no hay contradicciones).

</details>

## Bibliografía recomendada para profundizar
- **Álgebra Lineal y sus Aplicaciones (4ª ed.)** — David C. Lay, Cap. 1.1–1.3 (Sistemas lineales y reducción por filas).

> **Hacia dónde vamos:** Ahora condensarás estos sistemas en álgebra matricial y determinantes en el [Módulo 12: Matrices y determinantes](/curso/matematicas-base/12).
