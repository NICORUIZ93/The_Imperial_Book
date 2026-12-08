# Módulo 3: Funciones, módulos y manejo de excepciones

**Objetivo:** Definición `def`, argumentos por defecto, type hints, importación de módulos y bloques `try/except`.

#### Problema de apertura
Tu script de auditoría falla por completo cuando una sola línea del archivo CSV tiene un formato inválido.

### Tema 1: Funciones, módulos y manejo de excepciones · Aplicación · 2 h

Separar lógica en funciones puras con anotaciones de tipo (`def calcular(x: int) -> int:`) hace el código legible y testeable. Manejar excepciones específicas (`except ValueError:`) evita ocultar fallos graves con un `except:` genérico.

#### Procedimiento y ejemplo resuelto paso a paso

```python
def parsear_puerto(texto: str) -> int | None:
    try:
        p = int(texto.strip())
        return p if 1 <= p <= 65535 else None
    except ValueError:
        return None
```

#### Práctica guiada (predice antes de desplegar)
¿Qué pasa si usas una lista mutable `def f(x, lista=[])` como valor por defecto?

<details>
<summary>Comprobar predicción</summary>

La misma lista se reutiliza entre todas las llamadas a `f`, causando fugas de estado; usa `lista=None`.

</details>

#### Detecta el error
Un script atrapa `except Exception: pass` silenciando errores de red y sintaxis. Explica el peligro.

