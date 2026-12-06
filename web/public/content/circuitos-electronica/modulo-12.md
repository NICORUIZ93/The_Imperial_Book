# Módulo 12: Transistor BJT: polarización DC, punto Q, recta de carga y Par Darlington

> **De dónde venimos:** Dominas diodos. Ahora estudias el transistor bipolar (BJT) y resuelves paso a paso los **4 ejercicios reales de tus capturas** (polarización fija, punto Q, recta de carga y Par Darlington).

## Objetivos de aprendizaje
- Distinguir corte, región activa (amplificador) y saturación (interruptor).
- Calcular \(I_B, I_C, V_{CEQ}\) y trazar la recta de carga DC sin fallar.
- Resolver el Par Darlington (\(\beta_{tot} \approx \beta_1\beta_2\), \(V_{BE,tot} \approx 1.4\text{ V}\)) y verificar en el simulador interactivo.

## Aprende construyendo

### Tema 1: Análisis DC del BJT, recta de carga y los 4 ejercicios reales · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Si polarizas mal un transistor BJT, tu amplificador recorta la señal por saturación o corte; si olvidas verificar \(I_{C,sat}\), reportas un \(V_{CE}\) negativo imposible.

> **Modelo mental:** El BJT es una válvula de agua controlada por una llavecita pequeña: una corriente diminuta en la **base** (\(I_B\) en \(\mu\text{A}\)) controla una corriente \(\beta\) veces mayor del **colector** (\(I_C = \beta I_B\) en \(\text{mA}\)), hasta que la tubería se abre al máximo (**saturación**, \(V_{CE} \approx 0.2\text{ V}\)).

#### Cómo funciona

En polarización fija NPN: 1) malla base-emisor \(I_B = \frac{V_{CC} - 0.7}{R_B}\); 2) prueba activa \(I_C = \beta I_B\) y compárala con \(I_{C,sat} = \frac{V_{CC} - 0.2}{R_C}\); 3) si \(I_C < I_{C,sat}\), está en **activa** y \(V_{CEQ} = V_{CC} - I_C R_C\). En un **Par Darlington** (dos BJT en cascada), hay DOS uniones base-emisor (\(2 \times 0.7 = 1.4\text{ V}\)) y la ganancia total es \(\beta_{tot} \approx \beta_1 \beta_2\).

\[
I_B = \frac{V_{CC} - 0.7}{R_B}, \qquad I_C = \beta I_B, \qquad V_{CEQ} = V_{CC} - I_C R_C, \qquad \beta_{\text{Darlington}} \approx \beta_1 \beta_2
\]

```mermaid
flowchart LR
  M1["1. Malla Base: IB = (Vcc - 0.7)/Rb"] --> M2["2. Calcular β·IB vs Icsat"]
  M2 -->|"β·IB < Icsat"| Act["Región ACTIVA: Vceq = Vcc - Ic·Rc"]
  M2 -->|"β·IB ≥ Icsat"| Sat["SATURACIÓN: Vce ≈ 0.2 V"]
```

[Simulador Interactivo: BJT Punto Q y Recta de Carga DC (Pestaña 1)](/visuals/temas/ingenieria/electronica-lab.html)

> **En 60 segundos:** Primero malla de base (\(0.7\text{ V}\)), luego \(I_C = \beta I_B\) verificando no pasar \(I_{C,sat}\), finalmente \(V_{CEQ} = V_{CC} - I_C R_C\). En Darlington: \(1.4\text{ V}\) y \(\beta_1\beta_2\).

> **Sí vs No:**
> - **Sí:** Comprobar siempre que \(0.2\text{ V} < V_{CEQ} < V_{CC}\); un \(V_{CEQ}\) negativo indica saturación real.
> - **No:** Asumir \(I_C = \beta I_B\) cuando el transistor está saturado.

> **Predice antes de ejecutar:** Ejercicio real de captura: NPN con \(V_{CC} = 10\text{ V}, R_B = 330\text{ k}\Omega, R_C = 2.2\text{ k}\Omega, \beta = 100, V_{BE} = 0.7\text{ V}\). ¿Cuánto valen \(I_B, I_C\) y \(V_{CEQ}\)?
>
> **Respuesta:** \(I_B = \frac{9.3}{330\text{ k}} = 28.18\,\mu\text{A}\), \(I_C = 2.82\text{ mA}\), \(V_{CEQ} = 10 - (2.82\text{ mA})(2.2\text{ k}\Omega) = 3.80\text{ V}\) (región activa).

> **Trampa común:** Olvidar que en un Par Darlington la caída base-emisor total es \(1.4\text{ V}\) (dos uniones en serie), no \(0.7\text{ V}\).

#### Glosario del tema
- **Punto Q:** Par \((V_{CEQ}, I_{CQ})\) en reposo sin señal AC; para amplificación máxima se centra cerca de \(V_{CC}/2\).
- **Par Darlington:** Acoplamiento de dos transistores donde el emisor del primero alimenta la base del segundo, logrando altísima ganancia \(\beta_1\beta_2\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/13_bjt_dc.py` · Comando de verificación: `python3 src/13_bjt_dc.py`.

**Paso 1 — Crea y ejecuta `src/13_bjt_dc.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/13_bjt_dc.py
# Verificación de los ejercicios reales de tus capturas:
def bjt_fija(nombre, vcc, rb, rc, beta, vbe=0.7):
    ib = (vcc - vbe) / rb
    ic_sat = (vcc - 0.2) / rc
    sat = beta * ib >= ic_sat
    ic = ic_sat if sat else beta * ib
    vce = 0.2 if sat else vcc - ic * rc
    print(f"{nombre}: IB={ib*1e6:.2f} µA | IC={ic*1e3:.2f} mA | VCEQ={vce:.2f} V | {'SAT' if sat else 'ACTIVA'}")

bjt_fija("Captura NPN fija", 10, 330e3, 2.2e3, 100)
bjt_fija("Captura Punto Q (β=90)", 10, 220e3, 1.5e3, 90)
# Captura Par Darlington: Vcc=18V, β1=140, β2=180, Rb=2MΩ
ib1 = (18 - 1.4) / 2e6
ic2 = 140 * 180 * ib1
print(f"Captura Darlington: IB1={ib1*1e6:.2f} µA | βtot={140*180} | IC2={ic2*1e3:.1f} mA")
EOF
python3 src/13_bjt_dc.py
```

#### Ejercicio verificable 1

Ejecuta `src/13_bjt_dc.py` y verifica el valor de \(I_{C2}\) en el Par Darlington (\(V_{CC}=18\text{ V}, R_B=2\text{ M}\Omega, \beta_1=140, \beta_2=180\)).

**Respuesta esperada:** \(I_{B1} = 8.30\,\mu\text{A}\), \(\beta_{tot} = 25200\), \(I_{C2} \approx 209.2\text{ mA}\) (sujeto a límite de \(R_C\) si existe).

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
| **1** | \(V_{CC}=10\text{ V}, R_B=330\text{ k}\Omega, R_C=2.2\text{ k}\Omega, \beta=100\) | \(I_B=28.2\,\mu\text{A}, I_C=2.82\text{ mA}, V_{CE}=3.80\text{ V}\) |
| **2** | Recta de carga con \(V_{CC}=12\text{ V}, R_C=1\text{ k}\Omega\) | Corte \(12\text{ V}\), saturación \(12\text{ mA}\) |
| **3** | Si \(I_B = 198\,\mu\text{A}\) y \(\beta = 200 \implies I_C\) | \(39.6\text{ mA}\) |
| **4** | Darlington con \(\beta_1=100, \beta_2=150\) | \(\beta_{tot} \approx 15000, V_{BE,tot} \approx 1.4\text{ V}\) |
| **5** | Si \(V_{CC} - \beta I_B R_C\) sale negativo, ¿en qué región está? | Saturación (\(V_{CE} \approx 0.2\text{ V}\)) |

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
printf -- "- [Módulo 12] %s | Script: src/13_bjt_dc.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué la polarización por divisor de voltaje con resistencia de emisor \(R_E\) es superior en la práctica a la polarización fija?

**Respuesta esperada:** Porque estabiliza el punto Q haciéndolo casi independiente de variaciones de \(\beta\) por temperatura o lote del transistor.

</details>

## Bibliografía recomendada para profundizar
- **Electrónica: Teoría de Circuitos y Dispositivos Electrónicos (10ª ed.)** — Boylestad & Nashelsky, Cap. 4 (Polarización DC del BJT).
- **Principios de Electrónica (7ª ed.)** — Malvino & Bates, Cap. 7–8.

> **Hacia dónde vamos:** Ahora verás al BJT amplificando señales AC y conocerás el rey de la conmutación moderna en el [Módulo 13: BJT AC y MOSFET](/curso/circuitos-electronica/13).
