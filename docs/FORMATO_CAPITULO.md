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

## Revisión automática

`npm run validate:content` revisa cada capítulo cuyo primer tema es «Antes necesitas»
(reglas en `web/scripts/quality-rules.mjs`, con sus pruebas) y falla si:

- los seis temas no están completos o en orden;
- «Explicación» no tiene video, enlace `libro:` y un bloque ```pasos;
- «Subir de nivel» no tiene de 4 a 6 bloques ```pasos;
- falta una práctica en «Tu práctica» o «¿Qué método es?» (estas deben ser `tipo: mezcla`);
- «Del libro» no enlaza el libro;
- una práctica no trae solución con al menos dos líneas `paso:`;
- un paso hace dos operaciones («se despeja y se integra»);
- un párrafo pasa de 90 palabras o se repite.

## Cursos de programación: así se hacen (modelo: Angular, capítulo 0)

Aprobado por Nicolás el 8 dic 2026 («así se deben hacer las cosas»):

1. **Ver y tocar primero, instalar al final.** El capítulo arranca con algo funcionando dentro de la página.
2. **«Código vivo»** (`src/app/animations/codigo-vivo/`): archivo a la izquierda con la línea que cambió
   resaltada, la página a la derecha, un paso a la vez. Los pasos «Tu turno» dejan escribir y la página
   cambia al instante. Cada nivel de «Subir de nivel» es, de preferencia, un código vivo.
3. **Casi sin texto:** una o dos frases por idea, junto a su animación. Sin tablas de reglas.
4. **El error real:** el error más común se muestra tal cual sale (código y mensaje) y cómo se arregla.
5. **Todo probado de verdad** con la versión actual (por ejemplo, `ng new` y `ng build` con Angular 22):
   nombres de archivos, comandos, mensajes y salidas se copian de lo que dio la herramienta.
6. **Se muestra publicado** en la página real, no en un borrador aparte.
7. La última parte se llama «De la documentación» y enlaza la documentación oficial.

## Formato definitivo (8 dic 2026): tema → explicación → ejemplos

Decisión de Nicolás: cada tema tiene solo **Explicación** y **Ejemplos** (`####`). Sin ejercicios, preguntas ni retos: en vez de ejercicios, más temas.

- Todo está dentro de la página: el estudiante no tiene que salir y el curso funciona sin conexión.
  No se ponen enlaces a lo que se puede explicar aquí; los externos solo van en una línea
  `**Para ir más allá:**`.
- Sin secciones de relleno (nada de «¿Qué método es?», «De la documentación», tablas de contexto).
- Muchos ejemplos que suben de a un escalón.
- El validador (`scripts/quality-rules.mjs`, `revisarTemas`) lo revisa en cada capítulo con `#### Explicación`.
