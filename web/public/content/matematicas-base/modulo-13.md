# Módulo 13: Autovalores, autovectores y puente al Espacio de Estados

> **De dónde venimos:** Ya sabes calcular \(\det(sI - A)\). Ahora descubres el significado geométrico y dinámico de los **autovalores**: son literalmente los polos de un sistema de control.

## Objetivos de aprendizaje
- Comprender \(A\mathbf{v} = \lambda\mathbf{v}\) como direcciones invariantes de una matriz.
- Calcular el polinomio característico \(\det(A - \lambda I) = 0\) y hallar autovalores y autovectores 2×2.
- Conectar los autovalores de \(A\) con la estabilidad del modelo \(\dot{\mathbf{x}} = A\mathbf{x} + B\mathbf{u}\).

## Aprende construyendo

### Tema 1: Polinomio característico, autovalores λ y estabilidad de sistemas · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En los capítulos finales de Control (Ogata), diseñar un observador o ubicar polos por realimentación de estados consiste en mover los autovalores de \(A - BK\).

> **Modelo mental:** Al aplicar una matriz \(A\), casi todos los vectores cambian de dirección; los **autovectores** son las direcciones especiales que NO giran, solo se estiran o encogen por el factor **\(\lambda\)** (autovalor).

#### Cómo funciona

Para hallar autovalores resuelve \(\det(A - \lambda I) = 0\) (equivalentemente \(\det(\lambda I - A) = 0\)). En cualquier matriz 2×2 hay un atajo infalible: \(\lambda^2 - \text{tr}(A)\lambda + \det(A) = 0\), donde \(\text{tr}(A) = a_{11} + a_{22}\) es la suma de la diagonal. Si todos los autovalores tienen parte real negativa (\(\text{Re}(\lambda_i) < 0\)), el sistema continuo es **asintóticamente estable**.

\[
\det(\lambda I - A) = 0 \iff \lambda^2 - \text{tr}(A)\lambda + \det(A) = 0
\]

```mermaid
flowchart LR
  A["Matriz A del sistema"] --> Poly["det(λI - A) = 0"]
  Poly --> Eig["Autovalores λ₁, λ₂ (= Polos)"]
  Eig --> Stab{"¿Re(λ) < 0 para todos?"}
  Stab -->|Sí| OK["Sistema estable"]
  Stab -->|No| Bad["Sistema inestable / marginal"]
```

> **En 60 segundos:** Autovalores de \(A\) = polos del sistema. Atajo 2×2: \(\lambda^2 - \text{traza}\cdot\lambda + \det = 0\).

> **Sí vs No:**
> - **Sí:** Comprobar que la suma de tus autovalores iguala a la traza de \(A\) y su producto iguala a \(\det(A)\).
> - **No:** Confundir el vector cero \(\mathbf{0}\) con un autovector: por definición, un autovector debe ser no nulo.

> **Predice antes de ejecutar:** Para \(A = \begin{pmatrix} 0 & 1 \\ -6 & -5 \end{pmatrix}\), usa el atajo traza/determinante para hallar sus autovalores.
>
> **Respuesta:** Traza = \(-5\), \(\det = 6 \implies \lambda^2 + 5\lambda + 6 = 0 \implies \lambda_1 = -2, \lambda_2 = -3\) (estable).

> **Trampa común:** Olvidar el signo menos delante de la traza en \(\lambda^2 - \text{tr}(A)\lambda + \det(A) = 0\).

#### Glosario del tema
- **Traza tr(A):** Suma de los elementos de la diagonal principal de una matriz cuadrada; siempre igual a la suma de autovalores.
- **Espacio de estados:** Representación matricial de sistemas dinámicos de orden \(n\) mediante \(\dot{\mathbf{x}} = A\mathbf{x} + B\mathbf{u}\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/14_autovalores.py` · Comando de verificación: `python3 src/14_autovalores.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/14_autovalores.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/14_autovalores.py
import cmath
A = [[0, 1], [-6, -5]]
tr = A[0][0] + A[1][1]
dt = A[0][0]*A[1][1] - A[0][1]*A[1][0]
disc = tr**2 - 4*dt
l1 = (tr + cmath.sqrt(disc)) / 2
l2 = (tr - cmath.sqrt(disc)) / 2
print(f"Traza={tr}, Det={dt} -> Autovalores: {l1}, {l2}")
print("¿Sistema estable?:", l1.real < 0 and l2.real < 0)
EOF
python3 src/14_autovalores.py
```

#### Ejercicio verificable 1

Calcula los autovalores de \(A = \begin{pmatrix} 0 & 1 \\ -13 & -4 \end{pmatrix}\) y determina si el sistema es estable.

**Respuesta esperada:** \(\lambda^2 + 4\lambda + 13 = 0 \implies \lambda = -2 \pm 3j\). Estable porque \(\text{Re}(\lambda) = -2 < 0\).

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
| **1** | Autovalores de \(\begin{pmatrix} -3 & 0 \\ 0 & -7 \end{pmatrix}\) | \(-3\) y \(-7\) (diagonal) |
| **2** | Traza y det de \(\begin{pmatrix} 0 & 1 \\ -8 & -6 \end{pmatrix}\) | Traza \(-6\), det \(8 \implies \lambda = -2, -4\) |
| **3** | ¿Es estable \(\lambda = -1 \pm 5j\)? | Sí (\(\text{Re} = -1 < 0\)) |
| **4** | ¿Es estable \(\lambda = +0.5, -4\)? | No (basta un polo en el semiplano derecho) |
| **5** | Suma y producto de autovalores de \(\begin{pmatrix} 2 & 1 \\ 0 & -5 \end{pmatrix}\) | Suma \(-3\), producto \(-10\) |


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
printf -- "- [Módulo 13] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Por qué basta un solo autovalor con parte real positiva para que todo el sistema sea inestable?

**Respuesta esperada:** Porque introduce un modo \(e^{+\sigma t}\) que crece exponencialmente hacia infinito aunque los demás modos decaigan.

</details>

## Bibliografía recomendada para profundizar
- **Álgebra Lineal y sus Aplicaciones (4ª ed.)** — David C. Lay, Cap. 5.1–5.2 (Valores propios y ecuación característica).
- **Ingeniería de Control Moderna (5ª ed.)** — Katsuhiko Ogata, Cap. 9–10 (Espacio de estados).

> **Hacia dónde vamos:** Ahora dominas el plano complejo y el álgebra lineal; en el [Módulo 14: Polos, ceros y teorema de residuos](/curso/matematicas-base/14) aprenderás el atajo ultrarrápido de fracciones parciales.
