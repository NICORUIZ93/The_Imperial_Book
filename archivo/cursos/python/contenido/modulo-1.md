# Módulo 1: Variables, tipos, cadenas y control de flujo

**Objetivo:** Tipado dinámico fuerte, `f-strings`, condicionales `if/elif/else` y bucles `for`/`while`.

#### Problema de apertura
Necesitas clasificar puertos de red escaneados según rango (bien conocidos `<1024`, registrados o dinámicos).

#### Marco teórico y modelo mental
Python utiliza **indentación obligatoria** (4 espacios) para delimitar bloques en lugar de llaves. Sus tipos principales (`int`, `float`, `str`, `bool`) no se mezclan implícitamente en operaciones incompatibles como sumar texto y número.

### Tema 1: Variables, tipos, cadenas y control de flujo · Fundamentos · 1,5 h

Python utiliza **indentación obligatoria** (4 espacios) para delimitar bloques en lugar de llaves. Sus tipos principales (`int`, `float`, `str`, `bool`) no se mezclan implícitamente en operaciones incompatibles como sumar texto y número.

![Flujo de entrada, condición y salida en Python](/content/figures/fundamentos/py-flujo.svg)

#### Procedimiento y ejemplo resuelto paso a paso

```python
puerto = 443
if puerto < 1024:
    tipo = 'sistema'
elif puerto <= 49151:
    tipo = 'registrado'
else:
    tipo = 'dinamico'
print(f'Puerto {puerto}: {tipo}')
```

#### Práctica guiada (predice antes de desplegar)
Predice qué imprime `for i in range(1, 4): print(i)`.

<details>
<summary>Comprobar predicción</summary>

Imprime `1`, `2`, `3` (el límite superior de `range` es exclusivo).

</details>

#### Detecta el error
Un desarrollador escribe `if edad = 18:` en lugar de `==`. Explica qué error lanza Python.

