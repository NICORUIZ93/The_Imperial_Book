# Módulo 17: Lugar geométrico de las raíces

Cuando subes la ganancia \(K\) de un lazo, los polos de lazo cerrado se mueven. El lugar de las raíces es el dibujo de ese camino, y con él eliges \(K\) para poner los polos en la zona de diseño.

**Al terminar podrás:**

- Entender las condiciones de ángulo y de magnitud.
- Dibujar el lugar con las reglas, de forma justificada.
- Calcular el punto de quiebre, las asíntotas y el cruce con el eje imaginario.
- Hallar \(K\) para un \(\zeta\) deseado.

> **De dónde venimos:** En el [Módulo 16: Zona de diseño](/curso/control-1/16) cerraste *Práctica verificable de Zona de diseño*. Continúas trabajando dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)**) para dar el siguiente paso lógico: **Lugar geométrico de las raíces**. Si abres una nueva terminal, sitúate primero con `cd ~/labs/control-1/aurora-control`.

## Aprende construyendo

### Tema 1: Las dos condiciones del lugar de las raíces · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- escribir la ecuación característica de un lazo con ganancia variable;
- explicar por qué un punto pertenece al lugar solo si cumple la condición de ángulo;
- calcular la ganancia \(K\) de un punto con la condición de magnitud;
- distinguir entre pertenecer al lugar y ser alcanzable con \(K>0\);
- verificar un punto del lugar con los polos del lazo cerrado.

**Conceptos clave:** lugar de las raíces, ecuación característica, condición de ángulo, condición de magnitud, punto de prueba, ganancia de lazo, rama

#### El problema
Un lazo con ganancia ajustable tiene polos que dependen de esa ganancia. Al principio están en las posiciones de la planta; al subir \(K\) se mueven, y no en línea recta. Saber por dónde pasan evita probar valores a ciegas y permite elegir la ganancia que cumple una especificación.

La pregunta concreta es: dado un punto del plano \(s\), ¿existe una ganancia \(K>0\) que coloque un polo del lazo cerrado exactamente allí? Si existe, ¿cuánto vale esa ganancia? El lugar de las raíces responde ambas cosas con dos condiciones independientes.

Sin ese mapa, el diseño se reduce a simular muchas ganancias y mirar los polos. Con el mapa, se elige el punto deseado y se calcula la ganancia directamente. Esa diferencia es la que separa un diseño informado de una búsqueda por fuerza bruta.

#### Glosario del tema

**lugar de las raíces**
- **Definición técnica:** conjunto de puntos del plano \(s\) que son polos del lazo cerrado para algún valor de \(K\ge0\).
- **En palabras sencillas:** el camino que recorren los polos cuando giras el mando de ganancia.
- **Dónde se rompe la comparación:** no es la respuesta temporal; es una trayectoria en el plano complejo.
- **Ejemplo:** para \(1+K/(s(s+4))\), el lugar es la vertical \(s=-2\) con \(K\ge0\).
- **Error típico:** confundir el lugar con la gráfica de la salida en el tiempo.

**ecuación característica**
- **Definición técnica:** ecuación \(1+G(s)H(s)=0\) cuyas raíces son los polos del lazo cerrado.
- **En palabras sencillas:** la cuenta que decide dónde quedan los polos al cerrar el lazo.
- **Dónde se rompe la comparación:** no es el denominador de la planta sola; incluye la realimentación.
- **Ejemplo:** con \(G=K/(s(s+4))\), la ecuación es \(s^2+4s+K=0\).
- **Error típico:** analizar el denominador de \(G(s)\) y llamarlo ecuación característica.

**condición de ángulo**
- **Definición técnica:** la fase de \(G(s)H(s)\) debe ser un múltiplo impar de \(180^\circ\) para que el lazo cumpla \(G H=-1\).
- **En palabras sencillas:** el punto solo está en el camino si los ángulos suman media vuelta.
- **Dónde se rompe la comparación:** no depende de la ganancia; es una condición geométrica pura.
- **Ejemplo:** \(s=-2+2j\) cumple \(-(135^\circ+45^\circ)=-180^\circ\).
- **Error típico:** comprobar la magnitud y olvidar el ángulo.

**condición de magnitud**
- **Definición técnica:** \(K|G_0(s)|=1\), donde \(G_0\) es la función de transferencia sin la ganancia variable.
- **En palabras sencillas:** la ganancia justa para que el punto elegido sea polo.
- **Dónde se rompe la comparación:** da \(K\) solo después de que el ángulo confirmó que el punto está en el lugar.
- **Ejemplo:** en \(-2+2j\), \(|G_0|=1/8\), así que \(K=8\).
- **Error típico:** calcular \(K\) en un punto que no cumple el ángulo.

**punto de prueba**
- **Definición técnica:** valor \(s_0\) que se evalúa en \(G_0(s)\) para decidir si pertenece al lugar.
- **En palabras sencillas:** el candidato que se pone a prueba.
- **Dónde se rompe la comparación:** no es un polo real; es una hipótesis de trabajo.
- **Ejemplo:** \(s_0=-1+2j\) es un punto de prueba que no pertenece al lugar.
- **Error típico:** elegir puntos al azar y concluir que el lugar es incorrecto.

**ganancia de lazo**
- **Definición técnica:** factor \(K\) que multiplica a \(G_0(s)\) en el lazo abierto.
- **En palabras sencillas:** el mando que se gira para mover los polos.
- **Dónde se rompe la comparación:** no es la ganancia de continua del lazo cerrado.
- **Ejemplo:** con \(K=8\) y \(G_0=1/(s(s+4))\), el lazo cerrado tiene polos en \(-2\pm2j\).
- **Error típico:** confundir \(K\) con la ganancia estática \(G(0)\).

**rama**
- **Definición técnica:** curva continua del lugar que nace en un polo de lazo abierto y termina en un cero o en el infinito.
- **En palabras sencillas:** uno de los caminos individuales que forman el dibujo.
- **Dónde se rompe la comparación:** dos ramas pueden cruzarse o separarse; no son independientes en todo el recorrido.
- **Ejemplo:** \(1/(s(s+4))\) tiene dos ramas que salen de \(0\) y \(-4\) y se juntan en \(-2\).
- **Error típico:** contar una sola rama cuando hay varios polos.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Imagina un mando de volumen con varios canales. Al girarlo, cada canal cambia de posición, pero no todos se mueven igual: algunos se acercan, otros se cruzan y otros se alejan. El lugar de las raíces es el mapa de esas posiciones para todos los valores del mando.

En un lazo de control, el mando es la ganancia \(K\). Los canales son los polos del lazo cerrado. Con \(K=0\), los polos están donde la planta los tiene. Al subir \(K\), se desplazan por trayectorias que dependen de la posición de polos y ceros. El mapa permite ver hacia dónde van antes de calcularlos.

Ese mapa no es una curiosidad geométrica. Si el pliego pide un amortiguamiento, el mapa muestra el punto donde el rayo de ese amortiguamiento corta las trayectorias. Si pide un tiempo de establecimiento, muestra dónde la trayectoria cruza la vertical correspondiente. El diseño se convierte en leer intersecciones.

##### 2. Definición formal y vocabulario
Sea un lazo con ganancia variable \(K\) y función de lazo abierto \(K G_0(s)\), donde \(G_0(s)=N(s)/D(s)\) no incluye la ganancia. La ecuación característica es:

\[
1+K G_0(s)=0
\quad\Longrightarrow\quad
K G_0(s)=-1.
\]

El número complejo \(-1\) tiene módulo \(1\) y fase \(180^\circ\) (o un múltiplo impar). Por eso la igualdad se separa en dos condiciones:

\[
\angle G_0(s)=(2k+1)180^\circ,
\qquad
K=\frac{1}{|G_0(s)|}.
\]

La primera es la **condición de ángulo** y decide si el punto pertenece al lugar. La segunda es la **condición de magnitud** y da la ganancia de ese punto. El orden importa: sin ángulo no hay punto; sin punto no tiene sentido calcular \(K\).

Para \(G_0=N/D\), la fase se calcula sumando los ángulos de los ceros y restando los de los polos:

\[
\angle G_0(s)=\sum_i \angle(s-z_i)-\sum_j \angle(s-p_j).
\]

Cada rama empieza en un polo de \(G_0\) y termina en un cero de \(G_0\) o en el infinito. El número de ramas es igual al número de polos, porque la ecuación característica tiene ese grado.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(G_0(s)=1/(s(s+4))\) y prueba el punto \(s_0=-2+2j\). Los polos están en \(0\) y \(-4\). Calcula los ángulos:

\[
\angle s_0=135^\circ,\qquad
\angle(s_0+4)=45^\circ.
\]

La fase total es \(-(135^\circ+45^\circ)=-180^\circ\), que cumple la condición. El punto está en el lugar. La magnitud es:

\[
|G_0(s_0)|=\frac{1}{|s_0|\,|s_0+4|}
=\frac{1}{\sqrt8\sqrt8}=\frac18,
\]

así que \(K=8\). La ecuación característica con \(K=8\) es \(s^2+4s+8=0\), cuyas raíces son exactamente \(-2\pm2j\). La comprobación cierra el círculo: el punto cumple las dos condiciones y aparece como polo del lazo cerrado.

Prueba ahora \(s_0=-1+2j\). Los ángulos son \(116{,}57^\circ\) y \(33{,}69^\circ\), y la fase total es \(-150{,}26^\circ\), que no es múltiplo impar de \(180^\circ\). El punto no está en el lugar, aunque la magnitud dé un número positivo. Ese número no representa ninguna ganancia física porque el ángulo ya descartó el punto.

El diagrama ordena la decisión:

```mermaid
flowchart TD
  A["Elegir punto s0"] --> B["Calcular ángulos de polos y ceros"]
  B --> C{"¿Fase = (2k+1)·180°?"}
  C -->|"no"| D["El punto no está en el lugar"]
  C -->|"sí"| E["Calcular K = 1/|G0(s0)|"]
  E --> F["Verificar con los polos del lazo cerrado"]
```

##### 4. Reglas, variantes y casos límite
La condición de ángulo se cumple módulo \(360^\circ\). Un punto puede dar \(-180^\circ\) o \(+180^\circ\); ambas formas son la misma dirección y ambas valen. Lo que no vale es \(0^\circ\) o \(360^\circ\), porque corresponden a \(G_0=+1\), no a \(-1\).

Para \(K>0\), el lugar es el conjunto de fase impar. Para \(K<0\) existe el lugar complementario, con fase par; se dibuja aparte y no se mezcla con el primero. En este curso se trabaja con \(K\ge0\), que es la convención de los controladores proporcionales.

La magnitud no decide pertenencia. Un punto fuera del lugar puede tener \(|G_0|\) pequeño y dar una \(K\) grande y positiva; esa \(K\) no lo convierte en polo. Calcular primero el ángulo evita ese error.

En los polos de lazo abierto, \(|G_0|\to\infty\) y \(K\to0\). En los ceros, \(|G_0|=0\) y \(K\to\infty\). Esas correspondencias explican por qué las ramas nacen en los polos y mueren en los ceros o en el infinito.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes calcular polos de lazo cerrado y clasificar estabilidad. El lugar de las raíces agrega la dimensión de la ganancia: en vez de un conjunto fijo de polos, muestra la familia completa para \(K\ge0\).

El tema siguiente convierte las dos condiciones en reglas de dibujo. Con ellas se traza el lugar sin evaluar infinitos puntos: asíntotas, segmentos del eje real, quiebres y cruces. Esas reglas son consecuencias de la fase y la magnitud que acabas de ver.

Más adelante, el lugar se usa para elegir \(K\) según un amortiguamiento y para decidir si hace falta un compensador. Si la trayectoria no pasa por la zona de diseño, ninguna ganancia sirve y hay que cambiar la estructura.

#### Problema resuelto 17.1
Para \(G_0(s)=1/(s(s+4))\), decide si los puntos \(-2+2j\), \(-1+2j\) y \(-2+4j\) pertenecen al lugar. Calcula la ganancia de los que pertenecen y verifica con los polos del lazo cerrado.

**Antes de ejecutar:** calcula mentalmente la fase de cada punto. La condición exige un múltiplo impar de \(180^\circ\); un punto con fase \(-150^\circ\) no pertenece aunque su magnitud sea positiva.

**Razonamiento:**
1. Calcula la fase total en cada punto.
2. Descarta los que no den un múltiplo impar de \(180^\circ\).
3. Calcula \(K\) con la magnitud.
4. Verifica los polos con la ecuación característica.

```python
# condiciones_lugar.py — ángulo y magnitud en puntos de prueba
import numpy as np

def ang(x):
    return np.degrees(np.angle(x))

polos = [0, -4]
for p in [complex(-2, 2), complex(-1, 2), complex(-2, 4)]:
    suma = sum(ang(p - q) for q in polos)
    angulo = -suma
    K = np.prod([abs(p - q) for q in polos])
    print(f"p={p}: angulo={angulo:.2f} K={K:.3f}")

print("polos lazo cerrado K=8:", np.round(np.roots([1, 4, 8]), 4))
```

```text
$ python3 condiciones_lugar.py
p=(-2+2j): angulo=-180.00 K=8.000
p=(-1+2j): angulo=-150.26 K=8.062
p=(-2+4j): angulo=-180.00 K=20.000
polos lazo cerrado K=8: [-2.+2.j -2.-2.j]
```

**Explicación por partes.**
- `np.angle` devuelve el ángulo en radianes; la función `ang` lo pasa a grados.
- La fase se calcula restando la suma de ángulos de polos; no hay ceros en este ejemplo.
- El primer y el tercer punto dan \(-180^\circ\) y pertenecen al lugar; el segundo falla la condición.
- La ganancia \(K=8\) se confirma con los polos \(-2\pm2j\) del lazo cerrado; con \(K=20\), los polos son \(-2\pm4j\).

> **Error común.** Reportar \(K=8{,}062\) para \(-1+2j\) como si fuera una ganancia válida. El ángulo de \(-150{,}26^\circ\) ya descartó el punto: ese número no coloca ningún polo allí.

> **Error común.** Medir el ángulo en radianes y compararlo con \(180\). La condición es \(180^\circ\), que equivale a \(\pi\) radianes; mezclar unidades invalida la comprobación.

> **Buena práctica.** Calcula primero la fase de todos los polos y ceros, y solo después la magnitud. Si la fase no cumple, no sigas con la cuenta de \(K\).

#### Checkpoint 17.1
¿Por qué un punto que cumple la condición de magnitud puede no pertenecer al lugar?

Respuesta: porque la magnitud solo da un número positivo; la pertenencia la decide la fase. Si la fase no es un múltiplo impar de \(180^\circ\), no existe \(K>0\) que convierta ese punto en polo del lazo cerrado.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Evaluar la fase de un punto
Escribe \(G_0\) en forma factorizada, identifica polos y ceros y calcula la fase como suma de ángulos. Para \(G_0=1/(s(s+4))\) y \(s_0=-2+2j\), los ángulos son \(135^\circ\) y \(45^\circ\), y la suma con signo negativo da \(-180^\circ\).

Si el resultado es \(-180^\circ\) o \(+180^\circ\), el punto es candidato. Si es \(-360^\circ\) o \(0^\circ\), no lo es, aunque el número sea múltiplo de \(180^\circ\).

#### Paso 2 · Obtener la ganancia y verificar
Con el punto confirmado, calcula el producto de distancias y su inverso. Para \(-2+2j\), el producto es \(8\) y \(K=8\). Verifica con `np.roots` del polinomio característico.

```python
# verificar_punto.py — comprobación del punto y su ganancia
import numpy as np

p = complex(-2, 2)
polos = [0, -4]
angulo = -sum(np.degrees(np.angle(p - q)) for q in polos)
K = np.prod([abs(p - q) for q in polos])
print("angulo =", round(angulo, 2))
print("K =", round(K, 4))
print("polos =", np.round(np.roots([1, 4, K]), 4))
```

```text
$ python3 verificar_punto.py
angulo = -180.0
K = 8.0
polos = [-2.+2.j -2.-2.j]
```

#### Resumen
- El **lugar de las raíces** es el conjunto de polos de lazo cerrado para \(K\ge0\).
- La **ecuación característica** es \(1+KG_0(s)=0\).
- La **condición de ángulo** decide pertenencia: fase \((2k+1)180^\circ\).
- La **condición de magnitud** da \(K=1/|G_0(s)|\).
- Cada **rama** nace en un polo y termina en un cero o en el infinito.
- La magnitud no reemplaza al ángulo: primero se confirma el punto.

#### Ejercicio verificable 1
¿Pertenece \(-3+3j\) al lugar de \(1/(s(s+4))\)? Si pertenece, calcula \(K\).

Respuesta esperada: los ángulos son \(135^\circ\) y \(90^\circ\); la fase es \(-225^\circ\), equivalente a \(+135^\circ\), que no es múltiplo impar de \(180^\circ\). No pertenece.

#### Ejercicio verificable 2
Para \(G_0=1/((s+1)(s+3))\), comprueba si \(-2+2j\) está en el lugar y calcula \(K\).

Respuesta esperada: ángulos \(90^\circ\) y \(45^\circ\), fase \(-135^\circ\). No pertenece. Aunque la distancia dé \(K=\sqrt8\sqrt8=8\), el ángulo no cumple.

#### Ejercicio verificable 3
En \(1/(s(s+4))\), ¿qué ganancia coloca un polo en \(-2+2j\) y cuál es el otro polo?

Respuesta esperada: \(K=8\); el otro polo es \(-2-2j\), por simetría real.

#### En el trabajo
El lugar de las raíces se usa para comunicar cómo afecta la ganancia al comportamiento del lazo. En una puesta en marcha, saber que al subir \(K\) los polos se acercan al eje imaginario explica por qué aparece oscilación antes de que la simulación lo muestre.

También sirve para diagnosticar modelos. Si el lugar medido no coincide con el calculado, hay un polo o un cero que el modelo no incluye, como un retardo o una dinámica de sensor.

</details>

### Tema 2: Reglas de construcción (con su porqué) · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- trazar el lugar usando reglas justificadas, no memoria;
- calcular asíntotas y centroide de un sistema sin ceros;
- obtener los puntos de quiebre con la derivada de \(K(s)\);
- encontrar el cruce del eje imaginario con Routh o con la ecuación auxiliar;
- reconocer qué reglas son exactas y cuáles solo orientativas.

**Conceptos clave:** asíntota, centroide, punto de quiebre, regla del eje real, cruce del eje imaginario, rama, polo de lazo abierto

#### El problema
Dibujar el lugar evaluando puntos uno por uno es inviable. Un sistema de tercer orden ya tiene tres ramas que se curvan, se juntan y cruzan el eje; probar puntos a mano no escala.

Las reglas de construcción resuelven el problema con un puñado de cálculos: cuántas ramas hay, por dónde pasan sobre el eje real, hacia dónde se van al infinito, dónde se separan y dónde cruzan el eje imaginario. Con esos datos se traza la forma global.

Cada regla tiene una razón. No son recetas sueltas: salen de la condición de fase y del comportamiento de la ecuación característica. Entender el porqué permite adaptarlas cuando el sistema tiene ceros o polos repetidos.

#### Glosario del tema

**asíntota**
- **Definición técnica:** recta hacia la que tiende una rama cuando \(K\to\infty\) y el número de polos supera al de ceros.
- **En palabras sencillas:** la dirección de fuga de las ramas que se van al infinito.
- **Dónde se rompe la comparación:** no es una parte del lugar para \(K\) finito; es su límite.
- **Ejemplo:** \(1/(s(s+1)(s+2))\) tiene tres asíntotas a \(60^\circ\), \(180^\circ\) y \(300^\circ\).
- **Error típico:** dibujar las ramas sobre la asíntota desde el origen en vez de desde el centroide.

**centroide**
- **Definición técnica:** punto del eje real donde se cruzan las asíntotas, \(\sigma_a=(\sum p_i-\sum z_i)/(n-m)\).
- **En palabras sencillas:** el centro de gravedad de polos y ceros.
- **Dónde se rompe la comparación:** no es el punto de quiebre ni el cruce del eje; es solo el origen de las asíntotas.
- **Ejemplo:** para polos \(0,-1,-2\), \(\sigma_a=-1\).
- **Error típico:** dividir por el número de polos en vez de por \(n-m\).

**punto de quiebre**
- **Definición técnica:** punto del eje real donde dos ramas se separan o se encuentran, con \(dK/ds=0\).
- **En palabras sencillas:** donde el camino se abre en dos.
- **Dónde se rompe la comparación:** no todo candidato de la derivada está en el lugar; hay que filtrar por la regla del eje real.
- **Ejemplo:** en \(1/(s(s+1)(s+2))\), el quiebre válido es \(-0{,}4226\).
- **Error típico:** aceptar \(-1{,}5774\) porque la derivada también se anula allí.

**regla del eje real**
- **Definición técnica:** un punto del eje real pertenece al lugar si a su derecha hay un número impar de polos y ceros.
- **En palabras sencillas:** se cuentan los extremos que quedan a la derecha y se mira si son impares.
- **Dónde se rompe la comparación:** solo vale sobre el eje real; fuera de él la pertenencia la decide la fase completa.
- **Ejemplo:** en \(1/(s(s+1)(s+2))\), los segmentos son \([-1,0]\) y \((-\infty,-2]\).
- **Error típico:** contar solo polos y olvidar los ceros.

**cruce del eje imaginario**
- **Definición técnica:** punto \(s=\pm j\omega\) donde una rama pasa al semiplano derecho, con la \(K\) crítica correspondiente.
- **En palabras sencillas:** la ganancia a la que el lazo empieza a oscilar sin amortiguarse.
- **Dónde se rompe la comparación:** no es el límite de estabilidad si hay polos de lazo abierto en el eje; hay que revisar el caso.
- **Ejemplo:** en \(1/(s(s+1)(s+2))\), el cruce es \(s=\pm j\sqrt2\) con \(K=6\).
- **Error típico:** calcular \(\omega\) sin la \(K\) que lo produce.

**polo de lazo abierto**
- **Definición técnica:** raíz del denominador de \(G_0(s)\), punto de partida de una rama con \(K=0\).
- **En palabras sencillas:** donde nace el camino.
- **Dónde se rompe la comparación:** no es un polo del lazo cerrado salvo en \(K=0\).
- **Ejemplo:** \(1/(s(s+1)(s+2))\) tiene polos en \(0\), \(-1\) y \(-2\).
- **Error típico:** confundir el punto de partida con la posición final de la rama.

**rama**
- **Definición técnica:** trayectoria continua de un polo de lazo cerrado al variar \(K\).
- **En palabras sencillas:** uno de los caminos del dibujo.
- **Dónde se rompe la comparación:** el número de ramas es el número de polos, no el de ceros.
- **Ejemplo:** un tercer orden sin ceros tiene tres ramas y tres asíntotas.
- **Error típico:** dibujar menos ramas que polos y perder el cruce del eje.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Dibujar el lugar a mano es como trazar un río con pocas referencias: se sabe dónde nace, por dónde pasa, dónde se divide y hacia dónde desemboca. Las reglas dan esas referencias sin necesidad de recorrer cada metro.

La primera referencia son los puntos de partida: los polos de lazo abierto. La segunda, los puntos de llegada: los ceros o el infinito. La tercera, los tramos del eje real que pertenecen al lugar. Después vienen las direcciones de fuga, los puntos donde las ramas se separan y el cruce del eje imaginario.

Con esas piezas se dibuja la forma global. El trazo fino se completa con la simulación, pero la estructura ya está justificada. Esa estructura es la que se usa para decidir si una ganancia puede cumplir el pliego.

##### 2. Definición formal y vocabulario
Sea \(G_0(s)=N(s)/D(s)\) con \(n\) polos y \(m\) ceros, \(n\ge m\). Las reglas de construcción son:

1. **Ramas:** hay \(n\) ramas, una por polo. Empiezan en los polos y terminan en los ceros; las \(n-m\) restantes se van al infinito.
2. **Simetría:** el lugar es simétrico respecto al eje real porque los coeficientes son reales.
3. **Eje real:** un punto pertenece si a su derecha hay un número impar de polos y ceros.
4. **Asíntotas:** hay \(n-m\) asíntotas que salen del centroide
   \[
   \sigma_a=\frac{\sum p_i-\sum z_i}{n-m},
   \]
   con ángulos
   \[
   \theta_k=\frac{(2k+1)180^\circ}{n-m},\quad k=0,\dots,n-m-1.
   \]
5. **Quiebres:** se resuelven con \(dK/ds=0\), donde \(K(s)=-D(s)/N(s)\).
6. **Cruce del eje:** se sustituye \(s=j\omega\) en la ecuación característica o se aplica Routh; la fila auxiliar da \(\omega\) y la condición de frontera da \(K\).

La regla del eje real sale de la fase: en un punto real, cada polo o cero a la derecha aporta \(180^\circ\), y cada uno a la izquierda aporta \(0^\circ\). Para que la suma sea impar, el número a la derecha debe ser impar.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(G_0(s)=1/(s(s+1)(s+2))\). Tiene \(n=3\) polos y \(m=0\) ceros, así que hay tres ramas y tres asíntotas.

El centroide es:

\[
\sigma_a=\frac{0+(-1)+(-2)}{3}=-1.
\]

Los ángulos son \(60^\circ\), \(180^\circ\) y \(300^\circ\). Sobre el eje real, los segmentos son \([-1,0]\) y \((-\infty,-2]\): entre \(-1\) y \(0\) hay un polo a la derecha (el \(0\)); a la izquierda de \(-2\) hay tres.

Para los quiebres, despeja \(K\) de la ecuación característica:

\[
K(s)=-s(s+1)(s+2)=-s^3-3s^2-2s.
\]

Deriva e iguala a cero:

\[
-3s^2-6s-2=0
\quad\Longrightarrow\quad
s=-1\pm\frac{\sqrt3}{3}.
\]

Los candidatos son \(-0{,}4226\) y \(-1{,}5774\). El segundo cae entre \(-2\) y \(-1\), donde no hay lugar; se descarta. El primero está en \([-1,0]\) y es el quiebre válido.

Para el cruce, sustituye \(s=j\omega\) en \(s^3+3s^2+2s+K=0\):

\[
-j\omega^3-3\omega^2+2j\omega+K=0.
\]

Igualando parte real e imaginaria: \(K=3\omega^2\) y \(\omega(2-\omega^2)=0\). La solución no trivial es \(\omega=\sqrt2\) y \(K=6\). El lazo es estable para \(0<K<6\).

El diagrama ordena las reglas:

```mermaid
flowchart TD
  A["Polos y ceros de G0"] --> B["n ramas: polos → ceros o infinito"]
  B --> C["Eje real: paridad a la derecha"]
  C --> D["Asíntotas: centroide y ángulos"]
  D --> E["Quiebres: dK/ds = 0 y filtro"]
  E --> F["Cruce: s = jω o Routh"]
  F --> G["Trazar y verificar"]
```

##### 4. Reglas, variantes y casos límite
La regla del eje real cuenta polos y ceros, no solo polos. Un cero a la derecha cambia la paridad y puede abrir o cerrar un segmento. Olvidarlo es uno de los errores más frecuentes cuando se agrega un compensador.

Los quiebles pueden ser de salida o de entrada. La derivada da todos los candidatos; el filtro es la regla del eje real y el signo de \(K\). Un candidato fuera del lugar no es un quiebre físico, aunque la derivada se anule.

Cuando \(n-m=1\), hay una sola asíntota a \(180^\circ\). Cuando \(n-m=2\), las asíntotas son verticales a \(90^\circ\) y \(270^\circ\), y el lugar suele ser una rama que sube y otra que baja. Cuando \(n-m=3\), aparecen los \(60^\circ\) y \(300^\circ\) que producen el cruce del eje.

Si hay polos repetidos, las ramas salen en abanico. Si hay polos en el eje imaginario, el cruce puede coincidir con ellos y el análisis de Routh requiere cuidado con la fila auxiliar. En esos casos, la sustitución directa \(s=j\omega\) suele ser más clara.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes comprobar si un punto pertenece al lugar con la fase y la magnitud. Las reglas convierten esa comprobación puntual en un dibujo global, sin evaluar infinitos puntos.

El tema siguiente usa el dibujo para elegir \(K\). La intersección con un rayo de amortiguamiento o con una vertical de tiempo de establecimiento da el punto de diseño; la magnitud da la ganancia.

Más adelante, los compensadores se diseñan moviendo el lugar: un cero atrae ramas hacia la izquierda, un polo las empuja hacia la derecha. Las reglas de este tema permiten predecir ese efecto antes de calcular el compensador completo.

#### Problema resuelto 17.2
Para \(G_0(s)=1/(s(s+1)(s+2))\), calcula ramas, segmentos del eje real, asíntotas, quiebres y cruce del eje imaginario. Verifica el cruce con los polos del lazo cerrado en \(K=6\).

**Antes de ejecutar:** dibuja la estructura con las reglas y predice cuántos candidatos de quiebre se descartan. La derivada da dos; solo uno está en un tramo del lugar. También predice si el cruce ocurre antes o después del quiebre.

**Razonamiento:**
1. Cuenta polos y ceros y determina el número de ramas y asíntotas.
2. Calcula el centroide y los ángulos.
3. Aplica la regla del eje real.
4. Deriva \(K(s)\) y filtra los quiebres.
5. Sustituye \(s=j\omega\) para el cruce.

```python
# reglas_lugar.py — asíntotas, quiebre y cruce del eje
import numpy as np

polos = np.array([0, -1, -2])
n_m = len(polos)
centro = polos.sum() / n_m
angulos = [(2 * k + 1) * 180 / n_m for k in range(n_m)]
candidatos = np.roots(np.polyder(np.poly(polos)))
print("centroide =", round(centro, 4))
print("asintotas =", angulos)
print("candidatos quiebre =", np.round(candidatos, 4))

print("cruce en s =", np.round(np.roots([1, 0, 2]), 4), "con K = 6")
print("polos con K = 6:", np.round(np.roots([1, 3, 2, 6]), 4))
```

```text
$ python3 reglas_lugar.py
centroide = -1.0
asintotas = [60.0, 180.0, 300.0]
candidatos quiebre = [-1.5774 -0.4226]
cruce en s = [-0.+1.4142j  0.-1.4142j] con K = 6
polos con K = 6: [-3.+0.j      0.+1.4142j  0.-1.4142j]
```

**Explicación por partes.**
- `np.poly` construye el polinomio a partir de los polos y `np.polyder` lo deriva.
- Los dos candidatos de quiebre salen de la derivada; solo \(-0{,}4226\) está en el lugar.
- El cruce se obtiene de \(s^2+2=0\), que es el factor auxiliar en \(K=6\).
- Con \(K=6\), un polo queda en \(-3\) y los otros dos en \(\pm j\sqrt2\), justo en el eje.

> **Error común.** Aceptar los dos candidatos de quiebre sin filtrar. \(-1{,}5774\) anula la derivada, pero está en un tramo sin lugar; dibujarlo produce una forma que no existe.

> **Error común.** Calcular el centroide dividiendo por \(n\). La fórmula divide por \(n-m\), el número de asíntotas. En un sistema con ceros, el resultado cambia.

> **Buena práctica.** Verifica el cruce con los polos calculados. Si el par no queda exactamente en el eje, hubo un error en la ecuación auxiliar o en la ganancia crítica.

#### Checkpoint 17.2
¿Por qué el lugar de \(1/(s(s+1)(s+2))\) no incluye el tramo entre \(-2\) y \(-1\)?

Respuesta: porque un punto en ese tramo tiene dos polos a su derecha (el \(0\) y el \(-1\)), un número par. La condición de fase exige un número impar, así que ese tramo no pertenece al lugar para \(K>0\).

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Trazar la estructura
Marca los polos en \(0\), \(-1\) y \(-2\). Sombra los segmentos \([-1,0]\) y \((-\infty,-2]\). Dibuja el centroide en \(-1\) y las asíntotas a \(60^\circ\), \(180^\circ\) y \(300^\circ\). Marca el quiebre en \(-0{,}4226\).

Con esa estructura ya se ve que dos ramas se separan del eje y una se va por la asíntota de \(180^\circ\). El cruce del eje ocurrirá en algún punto entre el quiebre y el infinito.

#### Paso 2 · Confirmar con la simulación
El código anterior verifica los números. Para ver la forma completa, evalúa los polos para varias ganancias y observa la trayectoria:

```python
# traza_lugar.py — posiciones para varias ganancias
import numpy as np

for K in (0.5, 1, 2, 4, 6):
    polos = np.roots([1, 3, 2, K])
    print("K =", K, np.round(polos, 3))
```

```text
$ python3 traza_lugar.py
K = 0.5 [-2.191+0.j    -0.404+0.254j -0.404-0.254j]
K = 1 [-2.325+0.j    -0.338+0.562j -0.338-0.562j]
K = 2 [-2.521+0.j    -0.239+0.858j -0.239-0.858j]
K = 4 [-2.796+0.j    -0.102+1.192j -0.102-1.192j]
K = 6 [-3.+0.j     0.+1.414j  0.-1.414j]
```

#### Resumen
- Hay \(n\) **ramas**, una por polo; terminan en ceros o en el infinito.
- El lugar es **simétrico** respecto al eje real.
- En el **eje real**, pertenece el tramo con un número impar de polos y ceros a la derecha.
- Las **asíntotas** salen del **centroide** con ángulos \((2k+1)180^\circ/(n-m)\).
- Los **quiebres** salen de \(dK/ds=0\) y se filtran por la regla del eje real.
- El **cruce** se obtiene con \(s=j\omega\) o con Routh.

#### Ejercicio verificable 1
Para \(G_0=1/(s(s+2)(s+4))\), calcula el centroide y los ángulos de las asíntotas.

Respuesta esperada: \(\sigma_a=-(0+2+4)/3=-2\); ángulos \(60^\circ\), \(180^\circ\) y \(300^\circ\).

#### Ejercicio verificable 2
En el mismo sistema, ¿qué tramos del eje real pertenecen al lugar?

Respuesta esperada: \([-2,0]\) y \((-\infty,-4]\). Entre \(-2\) y \(0\) hay un polo a la derecha; a la izquierda de \(-4\), tres.

#### Ejercicio verificable 3
¿Dónde cruza el eje el lazo \(1+K/(s(s+1)(s+2))\) y para qué \(K\)?

Respuesta esperada: en \(s=\pm j\sqrt2\) con \(K=6\). El lazo es estable para \(0<K<6\).

#### En el trabajo
Las reglas de construcción se usan para anticipar el efecto de una ganancia antes de simular. En una planta de tercer orden, el cruce del eje da la ganancia crítica y explica por qué un ajuste agresivo vuelve oscilatorio el lazo.

También se usan al agregar sensores o filtros: cada polo nuevo cambia el número de ramas y las asíntotas. Saber dónde aparece el nuevo tramo evita sorpresas en la puesta en marcha.

</details>

### Tema 3: Elegir K desde el lugar de las raíces · Avanzado · 45 min

<details open>
<summary><strong>Capa 1 — Lectura</strong></summary>

#### Objetivos
Al terminar este tema podrás:
- superponer un rayo de amortiguamiento al lugar y encontrar la intersección;
- calcular la ganancia \(K\) del punto de diseño con la condición de magnitud;
- medir la sensibilidad de \(K\) frente a cambios en \(\zeta\);
- reconocer cuándo el lugar no alcanza la zona de diseño;
- explicar qué cambia al agregar un cero o un polo.

**Conceptos clave:** amortiguamiento objetivo, rayo de \(\zeta\) constante, ganancia de diseño, polos de lazo cerrado, sensibilidad a la ganancia, zona de diseño, compensación

#### El problema
Ya está el mapa; falta elegir la ganancia. El pliego pide un amortiguamiento o un tiempo de establecimiento, y el lugar muestra todas las posiciones posibles. La intersección entre la trayectoria y la especificación es el punto de diseño.

El problema aparece cuando esa intersección no existe o exige una ganancia que desestabiliza otro modo. También cuando la intersección existe pero es muy sensible: un pequeño cambio de \(K\) mueve el polo fuera de la zona. Elegir bien no es solo despejar un número.

La ganancia de diseño se obtiene de la condición de magnitud en el punto elegido. Esa cuenta es directa, pero su interpretación exige mirar el resto de las ramas y el margen de estabilidad.

#### Glosario del tema

**amortiguamiento objetivo**
- **Definición técnica:** valor \(\zeta_d\) que se desea para el par dominante, derivado del sobrepico permitido.
- **En palabras sencillas:** cuánto freno se quiere para no pasarse.
- **Dónde se rompe la comparación:** no fija la rapidez; dos sistemas con el mismo \(\zeta\) pueden diferir en \(t_s\).
- **Ejemplo:** \(M_p\le16{,}3\) % corresponde a \(\zeta=0{,}5\).
- **Error típico:** elegir \(\zeta\) sin convertir el sobrepico del pliego.

**rayo de \(\zeta\) constante**
- **Definición técnica:** semirrecta desde el origen con ángulo \(\theta=\arccos\zeta\) respecto al eje real negativo.
- **En palabras sencillas:** la línea de todos los polos que comparten amortiguamiento.
- **Dónde se rompe la comparación:** el rayo no dice a qué distancia está el polo; eso lo fija \(\omega_n\).
- **Ejemplo:** \(\zeta=0{,}5\) dibuja un rayo a \(60^\circ\).
- **Error típico:** medir el ángulo desde el eje positivo y obtener \(120^\circ\).

**ganancia de diseño**
- **Definición técnica:** \(K_d=1/|G_0(s_d)|\) en el punto de intersección \(s_d\).
- **En palabras sencillas:** el valor del mando que coloca el polo donde se quiere.
- **Dónde se rompe la comparación:** no es la ganancia que cumple todo el pliego; solo la que pasa por ese punto.
- **Ejemplo:** para \(1/(s(s+4))\) y \(\zeta=0{,}5\), \(K_d=16\).
- **Error típico:** confundirla con la ganancia crítica de estabilidad.

**polos de lazo cerrado**
- **Definición técnica:** raíces de \(D(s)+KN(s)\) para la ganancia elegida.
- **En palabras sencillas:** dónde quedan finalmente los polos al cerrar el lazo.
- **Dónde se rompe la comparación:** no son los polos de la planta; dependen de \(K\).
- **Ejemplo:** con \(K=16\) y \(G_0=1/(s(s+4))\), están en \(-2\pm3{,}46j\).
- **Error típico:** reportar los polos de lazo abierto como resultado del diseño.

**sensibilidad a la ganancia**
- **Definición técnica:** cambio de la posición del polo o de \(\zeta\) ante un cambio relativo de \(K\).
- **En palabras sencillas:** cuánto se mueve el diseño si la ganancia real no es exacta.
- **Dónde se rompe la comparación:** no es la sensibilidad del lazo a la planta; es solo respecto de \(K\).
- **Ejemplo:** pasar de \(\zeta=0{,}5\) a \(0{,}6\) exige bajar \(K\) de \(16\) a \(11{,}1\).
- **Error típico:** elegir un punto donde la rama es casi paralela al rayo y \(K\) cambia mucho por poco \(\zeta\).

**zona de diseño**
- **Definición técnica:** región del plano \(s\) que cumple las especificaciones de sobrepico y tiempos.
- **En palabras sencillas:** el área donde el polo es aceptable.
- **Dónde se rompe la comparación:** el lugar puede no pasar por ella, aunque la zona exista.
- **Ejemplo:** sector de \(\zeta\ge0{,}5\) a la izquierda de \(\sigma=-4\).
- **Error típico:** suponer que siempre hay una \(K\) que entra en la zona.

**compensación**
- **Definición técnica:** modificación de la estructura del controlador para cambiar la forma del lugar.
- **En palabras sencillas:** agregar un bloque que desvía el camino hacia donde conviene.
- **Dónde se rompe la comparación:** no es solo subir ganancia; cambia polos y ceros del lazo abierto.
- **Ejemplo:** un cero en \(-1\) atrae la rama hacia la izquierda.
- **Error típico:** insistir con \(K\) cuando el lugar no pasa por la zona.

#### CÓMO FUNCIONA

##### 1. La idea en lenguaje sencillo
Elegir \(K\) es como elegir el punto de una carretera donde detenerse. La carretera es el lugar; la especificación es una línea en el mapa. Si la carretera cruza la línea, hay un punto; si no, no hay ganancia que cumpla.

La línea del amortiguamiento es un rayo que sale del origen. Cuanto más cerrado el ángulo, más amortiguado el sistema. La carretera del lugar puede cruzar ese rayo una vez, varias veces o ninguna. Cada cruce es un candidato con su propia ganancia.

Una vez elegido el cruce, la ganancia sale de la distancia: cuanto más lejos del origen, mayor la ganancia necesaria. Esa relación explica por qué los diseños rápidos suelen exigir ganancias altas y por qué se acercan al límite de estabilidad.

##### 2. Definición formal y vocabulario
Para un par dominante con polos \(s_d=\sigma\pm j\omega_d\), el amortiguamiento es \(\zeta=-\sigma/|s_d|\). El rayo de \(\zeta\) constante se escribe:

\[
s=-\zeta\omega_n\pm j\omega_n\sqrt{1-\zeta^2},
\qquad \omega_n\ge0.
\]

La intersección con el lugar se busca sustituyendo esa forma en la ecuación característica y despejando \(\omega_n\). Para un segundo orden \(s^2+as+K=0\), la comparación directa da:

\[
a=2\zeta\omega_n,\qquad K=\omega_n^2.
\]

Para órdenes mayores, la intersección se calcula numéricamente o se lee del gráfico y se confirma con la fase. Una vez hallado \(s_d\), la ganancia es:

\[
K_d=\frac{1}{|G_0(s_d)|}
=\frac{\prod_j|s_d-p_j|}{\prod_i|s_d-z_i|}.
\]

El diseño es válido solo si los demás polos quedan a la izquierda y si \(K_d\) deja margen respecto de la ganancia crítica.

##### 3. Cómo funciona por dentro, paso a paso
Toma \(G_0(s)=1/(s(s+4))\) y pide \(\zeta=0{,}5\). La ecuación característica es \(s^2+4s+K=0\). Comparando con \(s^2+2\zeta\omega_n s+\omega_n^2\):

\[
2\zeta\omega_n=4
\quad\Longrightarrow\quad
\omega_n=\frac{4}{2\cdot0{,}5}=4,
\]

\[
K=\omega_n^2=16.
\]

Los polos quedan en \(-2\pm j\,3{,}464\), con \(\zeta=2/4=0{,}5\). La ganancia de diseño es \(16\), muy por encima del valor \(8\) que daba \(\zeta=0{,}707\) en el tema anterior.

La sensibilidad se ve al cambiar el objetivo. Para \(\zeta=0{,}6\), \(\omega_n=4/(1{,}2)=3{,}333\) y \(K=11{,}11\). Un aumento de \(0{,}1\) en \(\zeta\) reduce la ganancia un \(31\) %. Para \(\zeta=0{,}4\), \(K=25\): la ganancia sube un \(56\) %. El mismo lazo exige ajustes grandes para cambios moderados de amortiguamiento.

El diagrama muestra la selección:

```mermaid
flowchart TD
  A["Especificación de Mp"] --> B["Convertir a ζ"]
  B --> C["Dibujar rayo de ζ"]
  C --> D{"¿Corta el lugar?"}
  D -->|"no"| E["Compensar o cambiar estructura"]
  D -->|"sí"| F["Punto sd y ωn"]
  F --> G["K = 1/|G0(sd)|"]
  G --> H["Verificar polos restantes y margen"]
```

##### 4. Reglas, variantes y casos límite
La intersección con el rayo puede ocurrir en un punto que no es el dominante. En un tercer orden, dos ramas pueden cruzar el rayo, pero una tercera puede quedar más cerca del eje y gobernar la respuesta. Siempre hay que revisar todos los polos, no solo el par calculado.

La ganancia de diseño puede superar la ganancia crítica. En ese caso, el punto de \(\zeta\) deseado existe en el lugar, pero al llegar allí otra rama ya cruzó el eje y el lazo es inestable. El lugar muestra las dos cosas a la vez: el cruce del rayo y el cruce del eje. El diseño solo vale si \(K_d\) es menor que la ganancia crítica.

La sensibilidad importa. Cerca del quiebre, un cambio pequeño de \(K\) mueve mucho los polos; lejos, el movimiento es más suave. Un diseño robusto evita los puntos donde la rama es casi tangente al rayo o donde \(dK/d\zeta\) es muy grande.

Si el lugar no pasa por la zona de diseño, subir \(K\) no ayuda. La solución es estructural: un cero que atraiga las ramas hacia la izquierda, un polo que las reubique o un controlador con acción integral. Esa decisión se justifica con el mapa, no con prueba y error.

Un caso frecuente es el de la rama que sale del origen y se va hacia la derecha antes de girar. En ese tramo, ningún valor pequeño de \(K\) cumple el amortiguamiento, y uno grande puede estabilizar el par pero desestabilizar otro modo. El lugar muestra ambas cosas a la vez, y por eso se dibuja completo antes de elegir.

##### 5. Relación con lo que ya sabes y lo que viene
Ya sabes dibujar el lugar y calcular la ganancia de un punto. Ahora usas ese punto para cumplir una especificación concreta. El diseño deja de ser descriptivo y se vuelve una elección.

En el módulo de acciones P, I y D verás cómo cada acción cambia el lugar: el integrador agrega un polo en el origen, el derivativo agrega un cero. Esas modificaciones se leen directamente con las reglas del tema anterior.

Más adelante, los compensadores de adelanto y atraso se diseñan colocando polos y ceros para que el lugar pase por la zona. El lugar de las raíces es el lenguaje común de todos esos diseños.

#### Problema resuelto 17.3
Para \(G_0(s)=1/(s(s+4))\), elige \(K\) para \(\zeta=0{,}5\). Calcula los polos, verifica la fase y mide cuánto cambia \(K\) si \(\zeta\) pasa a \(0{,}6\).

**Antes de ejecutar:** predice si \(K\) sube o baja al pasar de \(\zeta=0{,}5\) a \(0{,}6\). La parte real queda fija en \(-2\); un amortiguamiento mayor obliga a un polo más cercano al eje real, con menor \(\omega_n\), y por tanto menor \(K\).

**Razonamiento:**
1. Compara la ecuación característica con la forma estándar.
2. Despeja \(\omega_n\) y \(K\).
3. Calcula los polos y su amortiguamiento.
4. Repite para \(\zeta=0{,}6\) y compara.

```python
# elegir_k.py — ganancia para un amortiguamiento dado
import numpy as np

a = 4.0
for zeta in (0.5, 0.6):
    wn = a / (2 * zeta)
    K = wn ** 2
    polos = np.roots([1, a, K])
    print(f"zeta={zeta}: wn={wn:.4f} K={K:.4f} "
          f"polos={np.round(polos, 4)} zeta_medido={-polos[0].real/abs(polos[0]):.3f}")
```

```text
$ python3 elegir_k.py
zeta=0.5: wn=4.0000 K=16.0000 polos=[-2.+3.4641j -2.-3.4641j] zeta_medido=0.500
zeta=0.6: wn=3.3333 K=11.1111 polos=[-2.+2.6667j -2.-2.6667j] zeta_medido=0.600
```

**Explicación por partes.**
- La parte real queda fija en \(-2\) porque \(a=4\) y \(2\zeta\omega_n=4\).
- Al subir \(\zeta\), \(\omega_n\) baja y \(K\) también: el polo se acerca al eje real.
- El amortiguamiento medido coincide con el pedido, lo que confirma la cuenta.
- La ganancia cambia de \(16\) a \(11{,}11\), un \(31\) % menos, por solo \(0{,}1\) de amortiguamiento.

> **Error común.** Usar \(K=\omega_n^2\) en un sistema que no está en la forma \(s^2+2\zeta\omega_n s+\omega_n^2\). En un tercer orden, la relación no es directa y hay que resolver la intersección.

> **Error común.** Elegir el cruce del rayo sin comprobar el cruce del eje. Si \(K_d\) supera la ganancia crítica, el lazo es inestable aunque el par tenga el \(\zeta\) pedido.

> **Buena práctica.** Calcula \(K\) para dos amortiguamientos cercanos y compara. Si el cambio es muy grande, el diseño es sensible y conviene dejar margen o cambiar la estructura.

#### Checkpoint 17.3
¿Qué significa que el rayo de \(\zeta=0{,}5\) no corte el lugar?

Respuesta: que ninguna ganancia \(K\ge0\) coloca un par de polos con ese amortiguamiento. Para cumplir el pliego hay que cambiar la estructura del controlador, por ejemplo con un cero que desvíe las ramas hacia la zona.

</details>

<details>
<summary><strong>Capa 2 — Construcción</strong></summary>

> **Origen del ejemplo:** Proyecto **Control del nivel de un tanque y laboratorio Python (aurora-control)** · Carpeta viva `~/labs/control-1/aurora-control` · Estado previo: continúas sobre tu carpeta viva `~/labs/control-1/aurora-control` creada en tu entorno local desde el Módulo 0 (cualquier carpeta o archivo nuevo usado aquí se crea explícitamente abajo antes de ejecutar comandos).

#### Paso 1 · Superponer el rayo y leer el cruce
Dibuja el lugar de \(1/(s(s+4))\), que es la vertical \(s=-2\). El rayo de \(\zeta=0{,}5\) sale del origen a \(60^\circ\) y corta la vertical en \(-2+3{,}46j\). Ese es el punto de diseño.

La distancia al origen es \(\omega_n=4\). La ganancia es \(K=16\). Con \(\zeta=0{,}707\), el rayo a \(45^\circ\) corta en \(-2+2j\) y \(K=8\).

#### Paso 2 · Verificar con la fase y la magnitud
Comprueba el punto con las dos condiciones. La fase debe dar \(-180^\circ\) y la magnitud debe dar \(1/16\). Después calcula los polos para confirmar que el par quedó donde se esperaba.

```python
# verificar_diseno.py — punto de diseño y ganancia
import numpy as np

p = complex(-2, 2 * np.sqrt(3))
polos = [0, -4]
angulo = -sum(np.degrees(np.angle(p - q)) for q in polos)
K = np.prod([abs(p - q) for q in polos])
print("punto =", np.round(p, 4))
print("angulo =", round(angulo, 2))
print("K =", round(K, 4))
print("polos lazo cerrado =", np.round(np.roots([1, 4, K]), 4))
```

```text
$ python3 verificar_diseno.py
punto = (-2+3.4641j)
angulo = -180.0
K = 16.0
polos lazo cerrado = [-2.+3.4641j -2.-3.4641j]
```

#### Resumen
- El **amortiguamiento objetivo** se convierte en un rayo de \(\zeta\) constante.
- La intersección del rayo con el lugar da el punto de diseño.
- La **ganancia de diseño** es \(K=1/|G_0(s_d)|\).
- Hay que comprobar que \(K_d\) no supere la ganancia crítica.
- Los **polos restantes** deben quedar a la izquierda y no dominar.
- Si el lugar no corta la zona, hace falta **compensación**.

#### Ejercicio verificable 1
Para \(1/(s(s+4))\), ¿qué \(K\) da \(\zeta=0{,}707\)?

Respuesta esperada: \(\omega_n=4/(2\cdot0{,}707)=2{,}828\); \(K=8\). Los polos quedan en \(-2\pm2j\).

#### Ejercicio verificable 2
¿Qué \(K\) da \(\zeta=0{,}4\) en el mismo sistema y qué pasa con la ganancia respecto de \(\zeta=0{,}5\)?

Respuesta esperada: \(\omega_n=4/0{,}8=5\); \(K=25\). La ganancia sube de \(16\) a \(25\), un \(56\) %.

#### Ejercicio verificable 3
En \(1/(s(s+1)(s+2))\), la ganancia crítica es \(6\). Si un diseño pide \(\zeta=0{,}5\) con \(K=8\), ¿es válido?

Respuesta esperada: no. \(K=8\) supera la ganancia crítica \(6\); el lazo es inestable aunque el par calculado tenga el amortiguamiento pedido.

#### En el trabajo
Elegir \(K\) desde el lugar es el paso inicial de muchas sintonizaciones. En un lazo de velocidad, el rayo de amortiguamiento fija la ganancia proporcional; después se verifica el resto de los polos y el margen de estabilidad.

Cuando el lugar no alcanza, la conversación pasa a la estructura del controlador. Agregar un cero o un integrador cambia el mapa, y el lugar muestra si la nueva trayectoria entra en la zona antes de implementar nada.

</details>

> **Hacia dónde vamos:** En el [Módulo 18: Acciones P, I, D](/curso/control-1/18) continuarás dentro de tu misma carpeta viva `~/labs/control-1/aurora-control` (sin empezar en carpetas desconectadas) para avanzar hacia **Acciones básicas de control: P, I, D**.
