# Formato de capítulo

Cada capítulo tiene seis temas, en este orden:

1. **Antes necesitas** — las reglas que usa el capítulo (tabla numerada R1, R2…) y prácticas de diagnóstico.
   Si algo no se ha enseñado antes, se enseña aquí o el tema se mueve a un capítulo posterior. No se supone nada.
2. **Explicación** — video elegido con `docs/SELECCION_VIDEOS.md`, definición y método citando el libro
   (enlace `libro:<id>#<página>`), un ejemplo en bloque ```pasos y, si aporta, una **animación**.
3. **Subir de nivel** — 4–6 bloques ```pasos; cada nivel agrega una sola cosa («Lo nuevo»).
4. **Tu práctica** — bloques ```practica calificados, con solución en campos `paso:`.
5. **¿Qué método es?** — prácticas de tipo `mezcla`.
6. **Del libro** — problemas del libro por número y página, y la página de respuestas.

## Reglas de los pasos

- Cada paso hace **una sola operación** y dice qué regla usa.
- Nada de «despejar e integrar», «elevar y simplificar» o «separar y renombrar» en un mismo paso.
- Toda respuesta se verifica con SymPy (o ejecutando el código) antes de publicar.

## Animaciones

Van donde algo **cambia en el tiempo o se mueve** y verlo ayuda más que leerlo: campos de direcciones,
gráficas que se trazan, circuitos que cargan, fasores que giran, respuestas al escalón.

- Se insertan con ```animacion y un nombre registrado en `src/app/animations/animation-names.ts`.
- La lógica va separada de la presentación (`*-model.ts` o `*-simulation.ts`), con pruebas.
- Controles con teclado y etiquetas accesibles; respetan «reducir movimiento».
- Si una animación simplifica la física, lo dice en pantalla.
