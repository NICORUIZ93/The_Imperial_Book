# Módulo 5: Geometría analítica: rectas, pendientes, parábolas y circunferencias

> **De dónde venimos:** Dominas ecuaciones cuadráticas y álgebra. Ahora traduces ecuaciones a gráficas para leer pendientes, rectas de carga en electrónica y vértices de optimización.

## Objetivos de aprendizaje
- Construir la ecuación de una recta desde dos puntos o desde punto y pendiente.
- Interpretar rectas de carga DC en transistores y pendiente en gráficos de Bode.
- Hallar vértice, eje y cortes de parábolas y circunferencias.

## Aprende construyendo

### Tema 1: Rectas, pendientes, perpendicularidad y parábolas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Sin intuición gráfica, la recta de carga de un transistor BJT o la pendiente de una asíntota en Bode parecen fórmulas sin significado.

> **Modelo mental:** En \(y = mx + b\), **\(m\)** es cuánto subes (o bajas) por cada paso de 1 a la derecha, y **\(b\)** es la altura donde cruzas el eje vertical.

#### Cómo funciona

Dada una recta que pasa por \((x_1, y_1)\) y \((x_2, y_2)\), su pendiente es \(m = \frac{y_2-y_1}{x_2-x_1}\). Dos rectas son perpendiculares cuando \(m_1 \cdot m_2 = -1\). En una parábola \(y = ax^2+bx+c\), el vértice (máximo o mínimo) siempre está en \(x_v = -\frac{b}{2a}\).

\[
m = \frac{y_2 - y_1}{x_2 - x_1}, \qquad y - y_1 = m(x - x_1), \qquad x_v = -\frac{b}{2a}
\]

```mermaid
flowchart LR
  Pts["Puntos (0, 5 mA) y (10 V, 0)"] --> Slope["Pendiente m = -0.5 mA/V = -1/2kΩ"]
  Slope --> Line["Recta de carga: Ic = -0.5·Vce + 5"]
```

> **En 60 segundos:** Pendiente \(m = \Delta y / \Delta x\), vértice de parábola \(x_v = -b/(2a)\), circunferencia \((x-h)^2+(y-k)^2=r^2\).

> **Sí vs No:**
> - **Sí:** Dibujar siempre los dos puntos de corte con los ejes (\(x=0\) y \(y=0\)) para trazar una recta en 5 segundos.
> - **No:** Invertir la fórmula de pendiente escribiendo \(\Delta x / \Delta y\).

> **Predice antes de ejecutar:** Para la parábola \(P(I) = 12I - 2I^2\) (potencia en una carga), ¿en qué corriente \(I\) alcanza su máximo?
>
> **Respuesta:** Con \(a=-2, b=12\), el vértice está en \(I_v = -\frac{12}{2(-2)} = 3\text{ A}\), dando \(P_{max} = 18\text{ W}\).

> **Trampa común:** Olvidar el signo menos en \(x_v = -\frac{b}{2a}\) o confundir radio \(r\) con \(r^2\) en \(x^2+y^2=25\) (el radio es 5, no 25).

#### Glosario del tema
- **Pendiente (m):** Tasa de cambio constante de \(y\) respecto a \(x\).
- **Vértice:** Punto más alto (si \(a<0\)) o más bajo (si \(a>0\)) de una parábola.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/06_geometria.py` · Comando de verificación: `python3 src/06_geometria.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/06_geometria.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/06_geometria.py
a, b, c = -2, 12, 0
xv = -b / (2 * a)
yv = a*xv**2 + b*xv + c
print(f"Vértice de P(I)=12I-2I^2: I = {xv} A, Pmax = {yv} W")
EOF
python3 src/06_geometria.py
```

#### Ejercicio verificable 1

Halla la ecuación de la recta que pasa por \((0, 10)\) y \((5, 0)\) y el radio de \(x^2 + y^2 = 16\).

**Respuesta esperada:** \(y = -2x + 10\) y radio \(r = 4\).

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
| **1** | Pendiente entre \((1, 2)\) y \((4, 11)\) | \(m = \frac{11-2}{4-1} = 3\) |
| **2** | Recta perpendicular a \(y = 2x + 1\) por \((0,3)\) | \(y = -\frac{1}{2}x + 3\) |
| **3** | Vértice de \(y = x^2 - 6x + 5\) | \(x_v = 3, y_v = -4 \implies (3, -4)\) |
| **4** | Distancia entre \((0,0)\) y \((3,4)\) | \(\sqrt{3^2+4^2} = 5\) |
| **5** | Centro y radio de \((x+2)^2 + (y-3)^2 = 9\) | Centro \((-2, 3)\), radio \(r = 3\) |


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
printf -- "- [Módulo 5] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Cuál es el vértice de \(f(x) = 2x^2 - 8x + 10\)?

**Respuesta esperada:** \(x_v = 2, f(2) = 2 \implies (2, 2)\).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 1.10 y 3.1 (Rectas y funciones cuadráticas).

> **Hacia dónde vamos:** Con gráficas y rectas claras, pasa al [Módulo 6: Funciones, dominio e inversas](/curso/matematicas-base/6).
