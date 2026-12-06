# Módulo 3: Despejes, ecuaciones lineales, fraccionarias y radicales

> **De dónde venimos:** Sabes factorizar y operar fracciones algebraicas. Ahora dominarás el despeje de fórmulas de ingeniería y ecuaciones con raíces y exponentes fraccionarios.

## Objetivos de aprendizaje
- Despejar cualquier variable de ecuaciones físicas y eléctricas sin dudar.
- Resolver ecuaciones racionales y radicales descartando soluciones extrañas.
- Resolver paso a paso el caso real de tus capturas: \((x+1)^{2/3} = x^2\).

## Aprende construyendo

### Tema 1: Despejes de ingeniería y ecuaciones con exponentes fraccionarios · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** En circuitos y control debes despejar \(R_2\), \(K\) o \(\omega_n\) dentro de fracciones o raíces; además, elevar a una potencia par puede introducir soluciones falsas.

> **Modelo mental:** Una ecuación es una balanza en equilibrio: cualquier operación que hagas a la izquierda (sumar, multiplicar, elevar al cubo) debes hacerla idéntica a la derecha.

#### Cómo funciona

Para despejar una variable que aparece en varios términos, primero elimina denominadores multiplicando por el MCD, agrupa todos los términos con la incógnita de un lado, saca **factor común** y divide. En el problema real \((x+1)^{2/3} = x^2\), elevamos ambos lados al cubo: \((x+1)^2 = x^6 \Rightarrow x^6 - (x+1)^2 = 0\), que es una **diferencia de cuadrados** \((x^3 - x - 1)(x^3 + x + 1) = 0\), con dos raíces reales simétricas (\(x \approx 1.3247\) y \(x \approx -0.6823\)).

\[
(x+1)^{2/3} = x^2 \iff (x+1)^2 = x^6 \iff (x^3 - x - 1)(x^3 + x + 1) = 0
\]

```mermaid
flowchart LR
  Eq["(x+1)^(2/3) = x²"] --> Cubo["Elevar al cubo: (x+1)² = x⁶"]
  Cubo --> Diff["Diferencia de cuadrados: (x³-x-1)(x³+x+1)=0"]
  Diff --> Check["Comprobar raíces reales en la ecuación original"]
```

> **En 60 segundos:** Para despejar: 1) quita denominadores, 2) agrupa incógnitas, 3) saca factor común, 4) divide. Comprueba siempre soluciones en ecuaciones con raíces.

> **Sí vs No:**
> - **Sí:** Sustituir las raíces obtenidas en la ecuación original cuando hayas elevado a una potencia o multiplicado por la incógnita.
> - **No:** Dividir ambos lados de una ecuación por \(x\) sin comprobar si \(x = 0\) era solución.

> **Predice antes de ejecutar:** Al despejar \(R_2\) de la resistencia en paralelo \(\frac{1}{R_{eq}} = \frac{1}{R_1} + \frac{1}{R_2}\), ¿qué fórmula obtienes?
>
> **Respuesta:** \(R_2 = \frac{R_1 \cdot R_{eq}}{R_1 - R_{eq}}\).

> **Trampa común:** Olvidar que si \(x^2 = 9\), existen DOS soluciones reales: \(x = +3\) y \(x = -3\).

#### Glosario del tema
- **Solución extraña:** Valor algebraico que aparece al elevar ambos lados de una ecuación a una potencia, pero no satisface la ecuación original.
- **Despeje explícito:** Aislar una variable en función únicamente de las demás magnitudes conocidas.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Math Lab (aurora-math)** · Carpeta única `~/labs/matematicas-base/aurora-math` · Archivo que creas ahora: `src/04_ecuaciones.py` · Comando de verificación: `python3 src/04_ecuaciones.py`.

**Paso 1 — Crea la carpeta viva y escribe `src/04_ecuaciones.py`:**
```bash
mkdir -p ~/labs/matematicas-base/aurora-math/{src,scripts}
cd ~/labs/matematicas-base/aurora-math
cat << 'EOF' > src/04_ecuaciones.py
def biseccion(f, a, b, tol=1e-9):
    for _ in range(100):
        m = (a + b) / 2
        if f(a) * f(m) <= 0: b = m
        else: a = m
    return (a + b) / 2

# Caso real: (x + 1)^(2/3) = x^2  =>  (x^3 - x - 1)(x^3 + x + 1) = 0
r1 = biseccion(lambda x: x**3 - x - 1, 1.0, 2.0)
r2 = biseccion(lambda x: x**3 + x + 1, -1.0, 0.0)
for r in [r1, r2]:
    lhs = ((r + 1)**2)**(1/3)
    rhs = r**2
    print(f"x = {r:.6f} -> izq={lhs:.6f}, der={rhs:.6f}")
EOF
python3 src/04_ecuaciones.py
```

#### Ejercicio verificable 1

Despeja \(C\) de la frecuencia de corte \(f_c = \frac{1}{2\pi R C}\) y ejecuta `src/04_ecuaciones.py` para verificar las dos raíces reales de \((x+1)^{2/3} = x^2\).

**Respuesta esperada:** \(C = \frac{1}{2\pi R f_c}\). Las raíces reales son \(x_1 \approx 1.324718\) y \(x_2 \approx -0.682328\).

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
| **1** | Despejar \(I\) de \(P = I^2 R\) | \(I = \sqrt{P/R}\) (para \(I \ge 0\)) |
| **2** | Resolver \(\frac{3}{x-2} = 5\) | \(x = \frac{13}{5} = 2.6\) |
| **3** | Resolver \(\sqrt{2x + 3} = 5\) | \(2x + 3 = 25 \Rightarrow x = 11\) |
| **4** | Despejar \(G\) de \(T = \frac{G}{1 + G H}\) | \(G = \frac{T}{1 - T H}\) |
| **5** | Resolver \(\frac{x}{2} + \frac{x}{3} = 10\) | \(\frac{5x}{6} = 10 \Rightarrow x = 12\) |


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
printf -- "- [Módulo 3] %s | Batería 5/5 verificada\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-agilidad.md
tail -n 5 docs/bitacora-agilidad.md
```

#### Ejercicio verificable 2

Despeja la ganancia \(G\) de la fórmula clásica de lazo cerrado \(T = \frac{G}{1 + G}\).

**Respuesta esperada:** \(T(1+G) = G \Rightarrow T = G(1-T) \Rightarrow G = \frac{T}{1-T}\).

</details>

## Bibliografía recomendada para profundizar
- **Precálculo (7ª ed.)** — James Stewart, Cap. 1.5 (Ecuaciones).
- **Álgebra Superior (Schaum)** — Murray R. Spiegel, Cap. 11–13 (Ecuaciones lineales y radicales).

> **Hacia dónde vamos:** En el [Módulo 4: Cuadráticas y completar el cuadrado](/curso/matematicas-base/4) aprenderás la técnica más usada en Laplace y Control.
