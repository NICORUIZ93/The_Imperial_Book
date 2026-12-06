# Módulo 3: Leyes de Kirchhoff (LKC y LKV), análisis de nodos y análisis de mallas

> **De dónde venimos:** Dominas redes serie-paralelo. Ahora adquieres las dos herramientas universales capaces de resolver cualquier circuito lineal sin importar cuántas fuentes tenga.

## Objetivos de aprendizaje
- Aplicar LKC (conservación de carga en nodos) y LKV (conservación de energía en mallas).
- Plantear el método sistemático de voltajes de nodo eligiendo referencia GND.
- Plantear el método de corrientes de malla y resolver el sistema con Gauss/Python.

## Aprende construyendo

### Tema 1: LKC, LKV, análisis nodal y análisis de mallas · Básico · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un puente de Wheatstone o un circuito con dos fuentes de voltaje no se puede reducir a serie/paralelo; necesitas un método sistemático infalible.

> **Modelo mental:** **LKC** dice que en una tubería en T el agua que entra es igual a la que sale (\(\sum I = 0\)). **LKV** dice que si das una vuelta completa por una montaña y regresas al inicio, las subidas menos las bajadas suman cero (\(\sum V = 0\)).

#### Cómo funciona

En **análisis nodal**: escoge un nodo de referencia (0 V), etiqueta cada otro nodo (\(V_1, V_2\)) y escribe la suma de corrientes saliendo igual a cero (\(\frac{V_1-V_a}{R} + \dots = 0\)). En **mallas**: asigna corrientes horarias \(I_1, I_2\) a cada ventana y suma caídas de tensión alrededor del lazo.

\[
\sum I_{\text{entran}} = \sum I_{\text{salen}} \; (\text{LKC}), \qquad \sum V_{\text{malla}} = 0 \; (\text{LKV})
\]

```mermaid
flowchart LR
  Circ["Circuito con varias fuentes"] --> Choice{"¿Menos nodos o menos mallas?"}
  Choice -->|Menos nodos| Nod["Método Nodal (LKC -> V1, V2)"]
  Choice -->|Menos mallas| Mesh["Método de Mallas (LKV -> I1, I2)"]
  Nod & Mesh --> Gauss["Resolver sistema lineal Ax = b"]
```


> **En 60 segundos:** LKC en nodos → voltajes de nodo; LKV en lazos → corrientes de malla. Elige siempre el método que produzca menos ecuaciones.

> **Sí vs No:**
> - **Sí:** Elegir como nodo de referencia (tierra) el nodo al que estén conectadas más ramas o fuentes de voltaje.
> - **No:** Mezclar direcciones de corriente inconsistentes al escribir las ecuaciones de un mismo nodo.

> **Predice antes de ejecutar:** En un nodo único \(V_A\) conectado a \(12\text{ V}\) vía \(2\,\Omega\), a \(0\text{ V}\) vía \(4\,\Omega\) y a \(6\text{ V}\) vía \(4\,\Omega\), ¿cuánto vale \(V_A\)?
>
> **Respuesta:** \(\frac{V_A-12}{2} + \frac{V_A}{4} + \frac{V_A-6}{4} = 0 \implies 2(V_A-12)+V_A+(V_A-6)=0 \implies 4V_A = 30 \implies V_A = 7.5\text{ V}\).

> **Trampa común:** Olvidar restar la corriente de la malla vecina en las resistencias compartidas entre dos mallas.

#### Glosario del tema
- **LKC:** Ley de Corrientes de Kirchhoff: la suma algebraica de corrientes en un nodo es cero.
- **LKV:** Ley de Voltajes de Kirchhoff: la suma algebraica de tensiones en cualquier lazo cerrado es cero.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/04_kirchhoff.py` · Comando de verificación: `python3 src/04_kirchhoff.py`.

**Paso 1 — Crea y ejecuta `src/04_kirchhoff.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/04_kirchhoff.py
# Ejemplo nodal: (Va-12)/2 + Va/4 + (Va-6)/4 = 0 => 4*Va = 30
Va = 30 / 4
I1 = (12 - Va) / 2
I2 = Va / 4
I3 = (Va - 6) / 4
print(f"Va = {Va:.2f} V | I1={I1:.3f} A, I2={I2:.3f} A, I3={I3:.3f} A | Balance LKC={I1 - I2 - I3:.6f}")
EOF
python3 src/04_kirchhoff.py
```

#### Ejercicio verificable 1

Verifica con `src/04_kirchhoff.py` que la suma de corrientes en el nodo \(V_A\) da exactamente `0.000000`.

**Respuesta esperada:** \(V_A = 7.50\text{ V}\), \(I_1 = 2.25\text{ A}\), \(I_2 = 1.875\text{ A}\), \(I_3 = 0.375\text{ A}\) (\(2.25 = 1.875 + 0.375\)).

</details>

### Tema 2: Batería de agilidad y verificación de ingeniería · Aplicación · 30 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Resolver circuitos y electrónica con fluidez exige dominar unidades (\(\mu\text{A}, \text{mA}, \text{k}\Omega, \mu\text{F}\)) y reconocer la ecuación correcta sin titubear.

> **Modelo mental:** Cada ejercicio resuelto a mano y verificado con Python entrena tu intuición física: antes de mirar el número exacto, estima siempre si debe dar voltios, miliamperios o microamperios.

#### Cómo funciona

Trabaja estos 5 ejercicios graduados a mano y verifica tus resultados. Si fallas en prefijos o signos, anota la causa en tu bitácora y repite el ejercicio al día siguiente.

| # | Problema de agilidad | Solución verificada |
|---|---|---|
| **1** | Entran 3 A y 5 A a un nodo, sale 2 A por una rama → cuarta rama | Salen \(6\text{ A}\) |
| **2** | Fuente 15 V con caídas de 4 V y 6 V → tercera caída | \(5\text{ V}\) |
| **3** | Sistema de mallas \(5I_1 - 2I_2 = 10, -2I_1 + 4I_2 = 0\) | \(I_1 = 2.5\text{ A}, I_2 = 1.25\text{ A}\) |
| **4** | Conservación física detrás de LKC | Conservación de la carga eléctrica |
| **5** | Conservación física detrás de LKV | Conservación de la energía |

> **En 60 segundos:** Verifica siempre unidades SI (\(\text{V}, \text{A}, \Omega, \text{F}, \text{H}\)) y haz un balance de potencia o prueba de límites para detectar errores en segundos.

> **Trampa común:** Mezclar \(\text{k}\Omega\) directamente con \(\text{A}\) sin pasar a \(\Omega\) (o recordar el atajo: \(\text{V} / \text{k}\Omega = \text{mA}\)).

#### Glosario del tema
- **Atajo de unidades:** Voltios divididos entre kiloohmios producen directamente miliamperios (\(\text{V}/\text{k}\Omega = \text{mA}\)).
- **Verificación física:** Comprobación de que voltajes y corrientes están dentro de los límites de la fuente de alimentación.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que actualizas ahora: `docs/bitacora-circuitos.md` · Comando de verificación: `tail -n 5 docs/bitacora-circuitos.md`.

**Paso 1 — Registra el cierre verificado de este módulo en tu bitácora:**
```bash
cd ~/labs/circuitos-electronica/aurora-elec
printf -- "- [Módulo 3] %s | Script: src/04_kirchhoff.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

Si un circuito tiene 4 nodos (1 referencia + 3 incógnitas) y 2 mallas cerradas, ¿qué método conviene plantear primero?

**Respuesta esperada:** Análisis de **mallas**, porque requiere solo 2 ecuaciones en lugar de 3.

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Circuitos Eléctricos (5ª ed.)** — Alexander & Sadiku, Cap. 3 (Análisis nodal y de malla).
- **Análisis de Circuitos en Ingeniería (8ª ed.)** — Hayt, Kemmerly & Durbin, Cap. 4.

> **Hacia dónde vamos:** Ahora simplificarás redes gigantes en dos solos componentes en el [Módulo 4: Thévenin, Norton y superposición](/curso/circuitos-electronica/4).
