# Módulo 15: Filtros activos, fuentes reguladas (Zener + Op-Amp) y laboratorio Arduino

> **De dónde venimos:** Dominas Zener, BJT y Op-Amps por separado. Ahora los unes en subsistemas reales: filtros activos, fuentes lineales reguladas y proyectos prácticos con Arduino.

## Objetivos de aprendizaje
- Diseñar filtros activos pasa-bajos que filtran y amplifican sin efecto de carga.
- Combinar Zener + Op-Amp + BJT de paso para construir una fuente regulada de precisión.
- Acondicionar sensores y voltajes reales (0–25 V → 0–5 V ADC) para proyectos Arduino.

## Aprende construyendo

### Tema 1: Fuentes reguladas Zener + Op-Amp y acondicionamiento Arduino · Experto · 40 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

> **Problema real:** Un regulador Zener solo se desregula con corrientes altas; y conectar 12 V o 24 V directo a un pin analógico de Arduino (5 V máx.) destruye el microcontrolador al instante.

> **Modelo mental:** La fuente regulada une lo mejor de tres mundos: el **Zener** da el voltaje de referencia quieto, el **Op-Amp** compara y amplifica sin cargar al Zener, y el **transistor de paso** entrega los amperios pesados.

#### Cómo funciona

Con \(V_Z = 4.7\text{ V}\) en la entrada no inversora de un Op-Amp que maneja la base de un BJT NPN con realimentación desde el emisor, el voltaje regulado de salida es exactamente \(V_{out} = V_Z\left(1 + \frac{R_1}{R_2}\right)\). Para el banco de proyectos prácticos con **Arduino** (voltímetro, ohmímetro, PWM, sensor de nivel/humedad), siempre usa un divisor de entrada más un diodo de protección para limitar cualquier señal al rango seguro \(0\text{–}5\text{ V}\) del ADC de 10 bits (\(1024\) niveles, \(4.88\text{ mV/paso}\)).

\[
V_{\text{reg}} = V_Z\left(1 + \frac{R_1}{R_2}\right), \qquad \Delta V_{\text{ADC 10-bit}} = \frac{5\text{ V}}{1023} \approx 4.89\text{ mV}
\]

```mermaid
flowchart LR
  Z["Ref Zener 4.7 V"] --> Op["Op-Amp comparador"]
  Op --> BJT["BJT de paso (corriente alta)"]
  BJT --> Out["Salida regulada 9.4 V (R1=R2)"]
  Out -->|"Realimentación"| Op
```


> **En 60 segundos:** Zener da referencia, Op-Amp da precisión, BJT entrega corriente. En Arduino protege cada pin ADC para que nunca pase de 5 V.

> **Sí vs No:**
> - **Sí:** Incluir un buffer Op-Amp o divisor con \(R_1/R_2\) bien calculado antes de leer tensiones mayores a 5 V en un microcontrolador.
> - **No:** Alimentar un motor o relé directamente desde el pin digital de 5 V de un Arduino (usa MOSFET + flyback + fuente externa).

> **Predice antes de ejecutar:** Para diseñar un voltímetro Arduino (rango seguro 0–5 V) capaz de medir baterías hasta 25 V, ¿qué razón mínima \(R_1 : R_2\) necesitas en el divisor?
>
> **Respuesta:** Factor de división 5:1 (\(\frac{R_2}{R_1+R_2} = \frac{1}{5}\)), es decir **\(R_1 = 4 R_2\)** (por ejemplo \(R_1 = 40\text{ k}\Omega, R_2 = 10\text{ k}\Omega\)).

> **Trampa común:** Olvidar unir las tierras (GND) entre la fuente externa del motor y el Arduino: sin referencia común, las señales no tienen sentido.

#### Glosario del tema
- **ADC (Conversor A/D):** Circuito que convierte un voltaje continuo (0–5 V) en un número entero discreto (0–1023 en 10 bits).
- **PWM:** Modulación por ancho de pulso: varía el porcentaje de tiempo encendido (*duty cycle*) para regular brillo LED o velocidad de motores.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

#### Implementación paso a paso

> **Origen del ejemplo:** Proyecto **Aurora Electrónica Lab (aurora-elec)** · Carpeta única `~/labs/circuitos-electronica/aurora-elec` · Archivo que creas ahora: `src/16_fuentes_arduino.py` · Comando de verificación: `python3 src/16_fuentes_arduino.py`.

**Paso 1 — Crea y ejecuta `src/16_fuentes_arduino.py` dentro de tu carpeta viva:**
```bash
mkdir -p ~/labs/circuitos-electronica/aurora-elec/{src,scripts,docs}
cd ~/labs/circuitos-electronica/aurora-elec
cat << 'EOF' > src/16_fuentes_arduino.py
Vz, R1, R2 = 4.7, 10e3, 10e3
Vreg = Vz * (1 + R1 / R2)
print(f"Fuente regulada Zener+OpAmp -> Vout = {Vreg:.2f} V")
# Voltímetro Arduino 0-25V con divisor 40k / 10k
V_bat = 14.4
V_adc = V_bat * (10e3 / (40e3 + 10e3))
lectura = round((V_adc / 5.0) * 1023)
print(f"Batería {V_bat}V -> Pin ADC={V_adc:.2f}V -> cuenta={lectura}/1023")
EOF
python3 src/16_fuentes_arduino.py
```

#### Ejercicio verificable 1

Ejecuta `src/16_fuentes_arduino.py` y verifica la lectura del ADC para una batería de \(14.4\text{ V}\).

**Respuesta esperada:** `Pin ADC = 2.88 V -> cuenta = 589/1023` (totalmente seguro por debajo de 5 V).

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
| **1** | Fuente con \(V_Z=3.3\text{ V}, R_1=20\text{ k}\Omega, R_2=10\text{ k}\Omega\) | \(V_{reg} = 9.9\text{ V}\) |
| **2** | Resolución de ADC 10 bits en 0–5 V | \(4.89\text{ mV/paso}\) |
| **3** | PWM 5 V con duty cycle 40 % → valor promedio | \(2.0\text{ V}\) |
| **4** | Divisor 4:1 midiendo 20 V → voltaje en pin ADC | \(4.0\text{ V}\) |
| **5** | ¿Qué hace un filtro activo Sallen-Key frente a uno pasivo? | Permite orden 2 con ganancia y baja impedancia de salida sin inductores |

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
printf -- "- [Módulo 15] %s | Script: src/16_fuentes_arduino.py | Batería 5/5 OK\n" "$(date -u +%Y-%m-%d)" >> docs/bitacora-circuitos.md
tail -n 5 docs/bitacora-circuitos.md
```

#### Ejercicio verificable 2

De la lista de proyectos prácticos con Arduino (voltímetro, ohmímetro, PWM, cerradura binaria, sensor nivel), ¿cuál combina directamente divisor de voltaje + ADC?

**Respuesta esperada:** El **voltímetro** y el **ohmímetro** (mide la caída en una resistencia desconocida en serie con una resistencia patrón conocida).

</details>

## Bibliografía recomendada para profundizar
- **Diseño con Amplificadores Operacionales (3ª ed.)** — Sergio Franco, Cap. 3–4 (Filtros activos).
- **Principios de Electrónica (7ª ed.)** — Malvino & Bates, Cap. 24 (Fuentes reguladas).

> **Hacia dónde vamos:** Ahora das el salto al mundo binario del hardware en el [Módulo 16: Electrónica digital y mapas de Karnaugh](/curso/circuitos-electronica/16).
