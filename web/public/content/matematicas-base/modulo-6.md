# Módulo 6: Funciones, dominio, composición e inversas

> **De dónde venimos:** Sabes graficar rectas y parábolas. Ahora formalizas el bloque central de toda ingeniería: la función \(y = f(x)\), sus restricciones y su encadenamiento.

## Objetivos de aprendizaje
- Determinar el dominio real de cualquier función evitando divisiones por cero y raíces negativas.
- Componer funciones en cascada \(f(g(x))\) igual que bloques de un sistema de control.
- Calcular la función inversa \(f^{-1}(x)\) y comprobar \(f(f^{-1}(x)) = x\).

## Aprende construyendo

### Tema 1: Dominio, composición en cascada e inversas · Intermedio · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un error típico en sensores y software es evaluar una fórmula fuera de su dominio válido (dividir por cero o sacar \(\ln\) de un número negativo).

> **Modelo mental:** Una función es una caja negra con una entrada y **una única salida**. Componer \(f(g(x))\) es conectar la salida de la caja \(g\) directamente a la entrada de la caja \(f\).

#### Cómo funciona

Para hallar el dominio en números reales revisa solo tres alarmas: 1) denominadores \(\neq 0\), 2) interior de raíces pares \(\ge 0\), 3) argumento de logaritmos \(> 0\). Para hallar la inversa, intercambia \(x\) e \(y\) y despeja \(y\).

\[
(f \circ g)(x) = f(g(x)), \qquad f(f^{-1}(x)) = x
\]

```mermaid
flowchart LR
  X["Entrada x"] --> G["Bloque g(x)"]
  G -->|"u = g(x)"| F["Bloque f(u)"]
  F --> Y["Salida y = f(g(x))"]
```

> **En 60 segundos:** Dominio = entradas permitidas (no dividir por 0, no \(\sqrt{-}\), no \(\ln(\le 0)\)). Composición = bloques en serie.

> **Sí vs No:**
> - **Sí:** Evaluar siempre la función interior \(g(x)\) primero al calcular \(f(g(x))\).
> - **No:** Asumir que \(f(g(x))\) es igual a \(g(f(x))\); en general la composición no es conmutativa.

> **Predice antes de ejecutar:** Si \(f(x) = 3x + 2\), ¿cuál es su función inversa \(f^{-1}(x)\)?
>
> **Respuesta:** \(f^{-1}(x) = \frac{x - 2}{3}\). Comprueba: \(f(f^{-1}(8)) = f(2) = 8\).

> **Trampa común:** Confundir la notación de función inversa \(f^{-1}(x)\) con el recíproco \(1/f(x)\).

#### Glosario del tema
- **Dominio:** Conjunto de todas las entradas válidas para las cuales la función produce un número real definido.
- **Composición:** Aplicación encadenada de dos funciones donde la salida de una es la entrada de la otra.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/07_funciones.py` · Comando de verificación: `python3 src/07_funciones.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/07_funciones.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/07_funciones.py
f = lambda x: 3*x + 2
f_inv = lambda y: (y - 2) / 3
for val in [-4, 0, 5, 11]:
    assert abs(f(f_inv(val)) - val) < 1e-12
print("Composición f(f^-1(x)) == x verificada en todos los puntos.")
EOF
python3 src/07_funciones.py
```

#### Ejercicio verificable 1

Halla el dominio de \(h(x) = \frac{\sqrt{x - 2}}{x - 5}\) y calcula \(f(g(3))\) si \(f(u)=u^2+1\) y \(g(x)=2x-1\).

**Respuesta esperada:** Dominio: \([2, 5) \cup (5, \infty)\) (es decir \(x \ge 2\) y \(x \neq 5\)). \(g(3)=5 \implies f(5)=26\).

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
| **1** | Dominio de \(1/(x^2 - 9)\) | \(\mathbb{R} \setminus \{-3, 3\}\) |
| **2** | Dominio de \(\sqrt{4 - x}\) | \(x \le 4\) |
| **3** | Inversa de \(f(x) = 5x - 10\) | \(f^{-1}(x) = (x+10)/5\) |
| **4** | \(f(g(x))\) con \(f(u)=e^u, g(x)=-2x\) | \(e^{-2x}\) |
| **5** | Si \(f(x) = x^2 + 3x\), evaluar \(f(a+h) - f(a)\) | \(2ah + h^2 + 3h\) |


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
printf -- "- [Módulo 6] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

¿Por qué \(f(x) = x^2\) sobre todos los reales necesita restringir su dominio a \(x \ge 0\) para tener inversa \(\sqrt{x}\)?

**Respuesta esperada:** Porque sin restringirla, dos entradas distintas (ej. \(-2\) y \(+2\)) dan la misma salida \(4\) (no es inyectiva).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 2.1, 2.7 y 2.8 (Funciones, composición e inversas).

> **Hacia dónde vamos:** Ahora conocerás las dos funciones más importantes de los transitorios y de Bode: [Módulo 7: Exponenciales y logaritmos](/curso/matematicas-base/7).
