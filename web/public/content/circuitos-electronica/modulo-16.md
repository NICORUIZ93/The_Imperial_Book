# Módulo 16: Electrónica digital: sistemas numéricos, álgebra de Boole y mapas de Karnaugh

> **De dónde venimos:** Dominas la electrónica analógica continua. Ahora aprendes la lógica digital binaria (0 y 1) que sostiene microprocesadores, FPGAs y PLCs industriales.

## Objetivos de aprendizaje
- Aplicar tablas de verdad, compuertas básicas (AND, OR, NOT, XOR, NAND, NOR) y leyes de De Morgan.
- Simplificar funciones booleanas de 3 y 4 variables usando mapas de Karnaugh.
- Probar compuertas en tiempo real en el simulador interactivo de electrónica.

## Aprende construyendo

### Tema 1: Álgebra de Boole, De Morgan y simplificación con Karnaugh · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Implementar una tabla de verdad sin simplificar puede requerir 12 compuertas físicas; con un mapa de Karnaugh se reduce a 2 compuertas más rápidas, baratas y confiables.

> **Modelo mental:** Un mapa de Karnaugh ordena las casillas en **código Gray** (solo cambia 1 bit entre vecinas) para que al agrupar unos en bloques de 2, 4 u 8 las variables redundantes se cancelen visualmente.

#### Cómo funciona

Las dos leyes de **De Morgan** permiten convertir cualquier expresión a compuertas universales NAND o NOR: \(\overline{A\cdot B} = \bar{A} + \bar{B}\) y \(\overline{A + B} = \bar{A}\cdot\bar{B}\). En Karnaugh: forma los grupos rectangulares más grandes posibles de tamaño \(1, 2, 4, 8\) (recordando que los bordes opuestos se envuelven).

\[
\overline{A \cdot B} = \bar{A} + \bar{B}, \qquad \overline{A + B} = \bar{A} \cdot \bar{B}
\]

```mermaid
flowchart LR
  TT["Tabla de verdad (8 o 16 filas)"] --> KMap["Mapa de Karnaugh (código Gray)"]
  KMap --> Grp["Agrupar 1s en potencias de 2 (2,4,8)"]
  Grp --> Min["Expresión mínima en compuertas"]
```

[Simulador Interactivo: Compuertas Lógicas en vivo (Pestaña 4)](/visuals/temas/ingenieria/electronica-lab.html)

> **En 60 segundos:** De Morgan invierte operación y variables. Karnaugh agrupa en potencias de 2 (1, 2, 4, 8) usando código Gray para eliminar variables.

> **Sí vs No:**
> - **Sí:** Comprobar tu expresión simplificada de Karnaugh evaluando las 8 o 16 filas en Python contra la tabla original.
> - **No:** Formar grupos de 3 o 6 unos en un mapa de Karnaugh (solo valen potencias exactas de 2).

> **Predice antes de ejecutar:** Simplifica \(F = A\bar{B} + AB\) usando álgebra de Boole.
>
> **Respuesta:** \(F = A(\bar{B} + B) = A \cdot 1 = A\) (la variable \(B\) es redundante).

> **Trampa común:** Etiquetar las columnas del mapa de Karnaugh como `00, 01, 10, 11` en lugar de código Gray **`00, 01, 11, 10`**.

#### Glosario del tema
- **Código Gray:** Secuencia binaria donde dos códigos adyacentes difieren en exactamente un bit.
- **Compuerta universal:** NAND o NOR: con copias de una sola de ellas puede construirse cualquier función lógica.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/17_digital_comb.py` · Comando de verificación: `python3 src/17_digital_comb.py`.

**Paso 1 — Crea y ejecuta `src/17_digital_comb.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/17_digital_comb.py
# Verificación exhaustiva de De Morgan y simplificación booleana
for A in [0, 1]:
    for B in [0, 1]:
        assert (1 - (A & B)) == ((1 - A) | (1 - B))
        assert ((A & (1 - B)) | (A & B)) == A
print("Leyes de De Morgan y simplificación A·B' + A·B == A verificadas al 100%.")
EOF
python3 src/17_digital_comb.py
```

#### Ejercicio verificable 1

Ejecuta `src/17_digital_comb.py` y escribe la tabla de verdad de `XOR` (\(A \oplus B\)).

**Respuesta esperada:** `0,0→0`, `0,1→1`, `1,0→1`, `1,1→0` (vale 1 solo cuando las entradas son distintas).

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
| **1** | Binario `10110` a decimal | \(22\) |
| **2** | Negación de \(A + \bar{B}\) por De Morgan | \(\bar{A} \cdot B\) |
| **3** | Simplificar \(A + AB\) (absorción) | \(A\) |
| **4** | ¿Qué compuerta detecta si dos bits son distintos? | `XOR` |
| **5** | Orden Gray correcto para 2 bits en Karnaugh | `00, 01, 11, 10` |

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
printf -- "- [Módulo 16] %s | Script: src/17_digital_comb.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué un sumador completo de 1 bit necesita 3 entradas (A, B y Cin) y 2 salidas (S y Cout)?

**Respuesta esperada:** Para encadenar bits en paralelo recibiendo el acarreo previo (`Cin`) y propagando el acarreo saliente (`Cout`) al bit siguiente.

</details>

## Bibliografía recomendada para profundizar
- **Fundamentos de Sistemas Digitales (9ª ed.)** — Thomas L. Floyd, Cap. 3–4 (Compuertas, Boole y Karnaugh).

> **Hacia dónde vamos:** Cierra el curso añadiendo memoria, reloj y el Capstone integrador en el [Módulo 17: Electrónica secuencial y Capstone](/curso/circuitos-electronica/17).
