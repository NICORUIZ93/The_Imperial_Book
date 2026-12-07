# Módulo 0: Orientación y Puerta de Entrada

> **Contrato del curso (Regla 1 y 2 — Grafo de Dependencias)**
> - **Prerrequisitos declarados:** [Electrónica I](/curso/electronica-i/1) y [Circuitos II](/curso/circuitos-ii/1).
> - **Resultado verificable:** Diseñar etapas amplificadoras multietapa, compensar ancho de banda/slew-rate, estabilizar lazos con realimentación y diseñar filtros activos, osciladores y reguladores lineales.
> - **Qué NO cubre (Fuente Única de Verdad):** No cubre electrónica de potencia conmutada ([Electrónica de Potencia](/curso/electronica-potencia/0)) ni diseño físico de PCB (`diseno-pcb`).

**Objetivo:** Verificar que dominas los modelos DC y de pequeña señal de BJT, MOSFET y Op-Amp ideal mediante un diagnóstico de 10 preguntas antes de pasar a las imperfecciones reales del Módulo 1.

#### Problema de apertura
En Electrónica I asumiste que un Op-Amp tiene ganancia infinita, ancho de banda infinito y corriente de entrada nula. ¿Qué ocurre cuando amplificas la señal de un sensor de \(5\,\text{mV}\) a \(50\,\text{kHz}\) con un Op-Amp real de \(\text{GBWP} = 1\,\text{MHz}\) y \(V_{\text{OS}} = 3\,\text{mV}\)? Tu señal útil se distorsiona, se atenúa o se satura contra los rieles. Este curso cierra exactamente esa brecha entre el modelo ideal de libro y el diseño analógico real de laboratorio.

#### Mapa del curso (Módulos 1 al 9)
| Módulo | Tema central | Pregunta clave que resuelve |
|---|---|---|
| [M1](/curso/electronica-analogica/1) | Op-Amp real: Offset, Bias, GBWP y Slew Rate | ¿Hasta qué frecuencia y amplitud amplifica sin recortar ni desviarse? |
| [M2](/curso/electronica-analogica/2) | Multietapa, par diferencial y espejos de corriente | ¿Cómo acoplar ganancia y rechazar ruido común sin capacitores enormes? |
| [M3](/curso/electronica-analogica/3) | Respuesta en frecuencia (BJT/MOSFET) y efecto Miller | ¿Qué polo limita \(f_L\) y \(f_H\) de mi amplificador? |
| [M4](/curso/electronica-analogica/4) | Las 4 topologías de realimentación negativa | ¿Cómo intercambiar ganancia por linealidad e impedancias exactas? |
| [M5](/curso/electronica-analogica/5) | Estabilidad y compensación por polo dominante | ¿Cómo evitar que un amplificador realimentado oscile con carga capacitiva? |
| [M6](/curso/electronica-analogica/6) | Filtros activos (Sallen-Key y MFB) | ¿Cómo diseñar filtros Butterworth/Chebyshev de 2.º orden y cascadas? |
| [M7](/curso/electronica-analogica/7) | Osciladores (Wien, Colpitts, 555) | ¿Cómo cumplir \(\lvert A\beta\rvert = 1\) y \(\angle A\beta=0^\circ\) para generar señal estable? |
| [M8](/curso/electronica-analogica/8) | Ruido térmico, shot y SNR | ¿Cuál es la señal mínima detectable antes de perderse en el piso de ruido? |
| [M9](/curso/electronica-analogica/9) | Reguladores lineales, LDOs y diseño integrador | ¿Cómo entregar \(3.3\,\text{V}\) limpios controlando caída mínima y disipación térmica? |

### Tema 1: Diagnóstico inicial de prerrequisitos (10 preguntas) · Fundamentos · 30 min

Resuelve las 10 preguntas sin consultar apuntes. Si fallas más de 2 en un bloque, repasa el módulo enlazado antes de iniciar el Módulo 1.

#### Bloque A · Op-Amp ideal (repaso: [Electrónica I, M10](/curso/electronica-i/10))
1. En un amplificador **inversor** ideal con \(R_{\text{in}} = 10\,\text{k}\Omega\) y \(R_f = 100\,\text{k}\Omega\), si \(V_{\text{in}} = 0.2\,\text{V}\), ¿cuál es \(V_o\) y cuál es la impedancia de entrada vista por la fuente?
2. En un amplificador **no inversor** ideal con \(R_1 = 2\,\text{k}\Omega\) y \(R_2 = 18\,\text{k}\Omega\), ¿cuál es la ganancia de lazo cerrado \(A_v\)?
3. Un seguidor de voltaje alimentado con \(\pm 12\,\text{V}\) recibe \(V_{\text{in}} = 15\,\text{V}\). ¿Qué valor real aparece en la salida?

#### Bloque B · BJT y MOSFET (repaso: [Electrónica I, M7–M9](/curso/electronica-i/7))
4. Un BJT NPN en región activa tiene \(I_C = 2\,\text{mA}\) y \(\beta = 100\) a \(V_T = 25\,\text{mV}\). Calcula \(g_m\) y \(r_\pi\).
5. En un amplificador BJT emisor común con \(R_C = 4\,\text{k}\Omega\), \(R_L = 4\,\text{k}\Omega\), \(g_m = 40\,\text{mS}\) y emisor puenteado en AC, ¿cuál es \(A_v\)?
6. Un NMOS tiene \(V_{th} = 1.5\,\text{V}\), \(k_n = 4\,\text{mA/V}^2\) y \(V_{GS} = 3.5\,\text{V}\). ¿Qué \(V_{DS}\) mínimo necesita para estar en saturación y cuánto vale \(I_D\)?
7. ¿Por qué un MOSFET prácticamente no consume corriente DC en la compuerta (\(I_G \approx 0\)) mientras un BJT requiere \(I_B = I_C/\beta\)?

#### Bloque C · Respuesta en frecuencia y decibelios (repaso: [Circuitos II, M5](/curso/circuitos-ii/5))
8. Una ganancia de voltaje \(A_v = 100\) en magnitud lineal, ¿a cuántos decibelios (\(\text{dB}\)) equivale?
9. En un filtro RC pasa-bajos con \(R = 1.59\,\text{k}\Omega\) y \(C = 10\,\text{nF}\), ¿cuál es la frecuencia de corte \(f_c\) (\(-3\,\text{dB}\))?
10. ¿Qué pendiente de atenuación tiene un polo simple por encima de su frecuencia de corte (en \(\text{dB/década}\)) y cuánto desfase aporta a \(f = 10 f_c\)?

<details>
<summary>Ver soluciones del diagnóstico (10 preguntas)</summary>

1. **Inversor ideal:** \(V_o = -\frac{R_f}{R_{\text{in}}}V_{\text{in}} = -10(0.2) = \mathbf{-2\,\text{V}}\). Como el nodo inversor es tierra virtual, \(Z_{\text{in}} = R_{\text{in}} = \mathbf{10\,\text{k}\Omega}\).
2. **No inversor ideal:** \(A_v = 1 + \frac{R_2}{R_1} = 1 + \frac{18}{2} = \mathbf{10\,(20\,\text{dB})}\).
3. **Saturación contra riel:** No puede superar la alimentación positiva; satura en \(\mathbf{+12\,\text{V}}\) (o ~\(10.5\text{–}11.8\,\text{V}\) en un Op-Amp no rail-to-rail).
4. **Parámetros BJT:** \(g_m = \frac{I_C}{V_T} = \frac{2\,\text{mA}}{25\,\text{mV}} = \mathbf{80\,\text{mS}}\); \(r_\pi = \frac{\beta}{g_m} = \frac{100}{0.08} = \mathbf{1.25\,\text{k}\Omega}\).
5. **Ganancia CE con carga:** \(R_C \parallel R_L = 4\,\text{k} \parallel 4\,\text{k} = 2\,\text{k}\Omega \implies A_v = -g_m(R_C \parallel R_L) = -0.04(2000) = \mathbf{-80}\).
6. **Saturación NMOS:** \(V_{DS(\text{sat})} = V_{GS} - V_{th} = 3.5 - 1.5 = \mathbf{2\,\text{V}}\); \(I_D = \frac{1}{2}k_n(V_{GS}-V_{th})^2 = 0.5(4)(2)^2 = \mathbf{8\,\text{mA}}\).
7. **Gate aislada:** En el MOSFET la compuerta está separada del canal por una capa aislante de óxido (\(\text{SiO}_2\)), formando un capacitor MOS; en el BJT hay una unión PN polarizada en directa que exige corriente de recombinación en base.
8. **Decibelios:** \(20\log_{10}(100) = \mathbf{40\,\text{dB}}\).
9. **Frecuencia de corte RC:** \(f_c = \frac{1}{2\pi R C} = \frac{1}{2\pi (1590)(10\times 10^{-9})} \approx \mathbf{10\,\text{kHz}}\).
10. **Polo simple:** Cae a \(\mathbf{-20\,\text{dB/década}}\) y a \(f = 10 f_c\) aporta \(\approx \mathbf{-84.3^\circ}\) (asintóticamente \(-90^\circ\)).

</details>

### Verificación autónoma y ruta de retorno
1. Obtuviste **8 o más** respuestas correctas: estás listo para iniciar el [Módulo 1](/curso/electronica-analogica/1).
2. Fallaste preguntas del **Bloque A**: repasa [Amplificador operacional ideal](/curso/electronica-i/10).
3. Fallaste preguntas del **Bloque B**: repasa [BJT y MOSFET en pequeña señal](/curso/electronica-i/8).
4. Fallaste preguntas del **Bloque C**: repasa [Respuesta en frecuencia y Bode](/curso/circuitos-ii/5).

#### Puente al siguiente módulo
En el [Módulo 1](/curso/electronica-analogica/1) abandonarás el modelo ideal del Op-Amp para cuantificar cómo el **offset**, las **corrientes de bias**, el **GBWP** y el **Slew Rate** limitan un amplificador real.
