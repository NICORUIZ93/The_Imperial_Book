# Módulo 13: BJT en pequeña señal (AC) y transistores MOSFET

> **De dónde venimos:** Dominas la polarización DC del BJT. Ahora superpones señales alternas para calcular ganancia de voltaje y dominas el MOSFET controlado por tensión.

## Objetivos de aprendizaje
- Calcular la resistencia interna \(r_e' = \frac{25\text{ mV}}{I_E}\) y la ganancia \(A_v \approx -\frac{R_C \parallel R_L}{r_e'}\).
- Diferenciar BJT (controlado por corriente) vs MOSFET (controlado por tensión \(V_{GS}\), corriente de compuerta nula).
- Dimensionar un MOSFET canal N como interruptor de potencia con diodo flyback.

## Aprende construyendo

### Tema 1: Amplificador emisor común y MOSFET de conmutación · Avanzado · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un pin de microcontrolador solo entrega 20 mA a 3.3 V/5 V y jamás puede mover un motor de 12 V / 3 A directamente; un MOSFET de nivel lógico lo resuelve con casi cero pérdidas.

> **Modelo mental:** El BJT se controla inyectando corriente continua en la base; el **MOSFET** se controla aplicando voltaje en una placa aislada (Gate, como un capacitor), por lo que en estado estable consume casi **cero corriente** de control.

#### Cómo funciona

En pequeña señal AC de un BJT emisor común (con capacitor de desacoplo en emisor), los capacitores son cortos, \(V_{CC}\) es tierra AC y la ganancia es \(A_v = -\frac{R_C \parallel R_L}{r_e'}\). En un **MOSFET canal N**, cuando \(V_{GS} > V_{GS(th)}\) suficientemente alto, el canal conduce con resistencia mínima \(R_{DS(on)}\) (miliohmios), disipando \(P = I_D^2 R_{DS(on)}\).

\[
r_e' \approx \frac{25\text{ mV}}{I_E}, \qquad A_v \approx -\frac{R_C \parallel R_L}{r_e'}, \qquad P_{\text{MOSFET}} = I_D^2 R_{DS(\text{on})}
\]

```mermaid
flowchart LR
  MCU["Pin 5 V (0 mA DC)"] --> Gate["Gate MOSFET canal N"]
  Gate -->|"Vgs > Vth"| On["Canal cerrado: Rds(on) ≈ 20 mΩ"]
  On --> Motor["Motor 12 V / 3 A + Diodo Flyback"]
```


> **En 60 segundos:** BJT amplifica con \(A_v = -(R_C \parallel R_L)/r_e'\). MOSFET conmuta cargas pesadas con \(I_G \approx 0\) y pérdidas mínimas \(I^2 R_{DS(on)}\).

> **Sí vs No:**
> - **Sí:** Colocar siempre un diodo *flyback* en antiparalelo sobre cualquier bobina, relé o motor conmutado por transistor.
> - **No:** Dejar la compuerta (Gate) de un MOSFET flotando sin resistencia *pull-down* (ej. 10 kΩ a tierra).

> **Predice antes de ejecutar:** Un MOSFET con \(R_{DS(on)} = 0.04\,\Omega\) conmuta un motor de \(5\text{ A}\). ¿Cuánta potencia disipa en calor?
>
> **Respuesta:** \(P = 5^2 \times 0.04 = 1.0\text{ W}\) (frente a varios Watts que perdería un BJT saturado).

> **Trampa común:** Usar un MOSFET estándar (\(V_{GS} = 10\text{ V}\) para saturar bien) conectado a un pin de 3.3 V sin verificar que sea *Logic-Level*.

#### Glosario del tema
- **Rds(on):** Resistencia drenaje-fuente del MOSFET completamente encendido; cuanto menor sea, menos se calienta.
- **Diodo flyback:** Diodo en antiparalelo con una carga inductiva que ofrece un camino seguro a la corriente cuando el transistor apaga.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/14_mosfet_ac.py` · Comando de verificación: `python3 src/14_mosfet_ac.py`.

**Paso 1 — Crea y ejecuta `src/14_mosfet_ac.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/14_mosfet_ac.py
IE = 2.5e-3
re = 0.025 / IE
Rc, RL = 2200.0, 4700.0
r_ac = (Rc * RL) / (Rc + RL)
Av = -r_ac / re
print(f"BJT AC -> re'={re:.1f} Ω, Av={Av:.1f} (inversor)")
I_motor, Rds_on = 5.0, 0.04
print(f"MOSFET 5A (Rds_on=40mΩ) -> P_disipada = {I_motor**2 * Rds_on:.2f} W")
EOF
python3 src/14_mosfet_ac.py
```

#### Ejercicio verificable 1

Calcula \(r_e'\) y \(A_v\) para \(I_E = 2.5\text{ mA}\), \(R_C = 2.2\text{ k}\Omega\), \(R_L = 4.7\text{ k}\Omega\).

**Respuesta esperada:** \(r_e' = 10\,\Omega\), \(R_C \parallel R_L = 1498.6\,\Omega\), \(A_v \approx -149.9\).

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
| **1** | \(I_E = 1\text{ mA} \implies r_e'\) | \(25\,\Omega\) |
| **2** | Signo negativo en \(A_v = -150\) | Invierte la fase \(180^\circ\) |
| **3** | Corriente DC en Gate de MOSFET ideal | \(0\text{ A}\) |
| **4** | Pérdida en MOSFET con \(I=4\text{ A}, R_{DS(on)}=50\text{ m}\Omega\) | \(0.8\text{ W}\) |
| **5** | Función de resistencia pull-down en Gate | Garantiza apagado limpio si el pin queda desconectado |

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
printf -- "- [Módulo 13] %s | Script: src/14_mosfet_ac.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

¿Por qué un MOSFET es el componente preferido en fuentes conmutadas y variadores PWM de motores?

**Respuesta esperada:** Por su altísima velocidad de conmutación, control por tensión con consumo mínimo de compuerta y bajísima \(R_{DS(on)}\).

</details>

## Bibliografía recomendada para profundizar
- **Principios de Electrónica (7ª ed.)** — Malvino & Bates, Cap. 10 y 13–14 (Amplificadores AC y MOSFET).

> **Hacia dónde vamos:** Ahora dominas el bloque integrado más versátil de toda la instrumentación y control analógico: [Módulo 14: Amplificadores operacionales](/curso/circuitos-electronica/14).
