// Pruebas de las reglas de calidad: node --test scripts/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { revisarCapitulo, esFormatoNuevo } from './quality-rules.mjs';
import { extractTrackModuleTopics, normalizeTopicTitle } from './track-topic-parity.mjs';

const piloto = fs.readFileSync(new URL('../public/content/ecuaciones-diferenciales/modulo-2.md', import.meta.url), 'utf8');

test('el capítulo piloto cumple todas las reglas', () => {
  assert.ok(esFormatoNuevo(piloto));
  assert.deepEqual(revisarCapitulo(piloto), []);
});

test('extrae temas del track con sintaxis TypeScript y normaliza tildes', () => {
  const topics = extractTrackModuleTopics(`
    const modules = [
      m(3, 'Pruebas', 'Pruebas', 'Aplicación', '2 h', '#000',
        'Descripción', ['Dónde estamos', 'El error más común: pruebas frágiles'], [], [], [], 'Meta')
    ];
  `);
  assert.deepEqual(topics.get(3), ['Dónde estamos', 'El error más común: pruebas frágiles']);
  assert.equal(normalizeTopicTitle('El error mas comun: pruebas fragiles'), normalizeTopicTitle(topics.get(3)[1]));
});

test('los capítulos con el formato viejo no se revisan', () => {
  assert.deepEqual(revisarCapitulo('### Tema 1: Para arrancar · Básico · 10 min\nTexto.'), []);
});

test('detecta un paso con dos operaciones', () => {
  const md = piloto.replace(/^paso: .*$/m, 'paso: Se despeja y se integra: \\(y = x\\).');
  assert.ok(revisarCapitulo(md).some(p => p.startsWith('paso con dos operaciones')));
});

test('detecta temas fuera de orden', () => {
  const md = piloto.replace('### Tema 6: Del libro', '### Tema 6: Ejercicios');
  assert.ok(revisarCapitulo(md).some(p => p.startsWith('los temas deben ser')));
});

test('en programación vale «De la documentación» con enlace oficial', () => {
  const md = piloto.replace('### Tema 6: Del libro', '### Tema 6: De la documentación')
    .replace(/(### Tema 6:[\s\S]*)$/, m => m.replace(/\]\(libro:[^)]*\)/g, '](https://angular.dev/)'));
  assert.deepEqual(revisarCapitulo(md), []);
});

test('detecta la explicación sin fuente ni video', () => {
  const md = piloto.replace(/(### Tema 2:[\s\S]*?)(### Tema 3:)/, (_, explicacion, siguiente) =>
    explicacion.replace(/\]\(libro:[^)]*\)/g, '](#)').replace(/^```video[\s\S]*?^```\n/gm, '') + siguiente);
  const problemas = revisarCapitulo(md);
  assert.ok(problemas.includes('«Explicación» no cita su fuente (enlace libro:<id>#<página> o página oficial https)'));
  assert.ok(problemas.includes('«Explicación» no tiene video'));
});

test('detecta párrafos largos y repetidos', () => {
  const largo = Array.from({ length: 100 }, (_, i) => `palabra${i}`).join(' ');
  const repetido = 'Este párrafo de ejemplo es bastante largo y aparece dos veces en el mismo capítulo.';
  const md = piloto.replace('### Tema 2:', `${largo}\n\n${repetido}\n\n${repetido}\n\n### Tema 2:`);
  const problemas = revisarCapitulo(md);
  assert.ok(problemas.some(p => p.startsWith('párrafo de 100 palabras')));
  assert.ok(problemas.some(p => p.startsWith('párrafo repetido')));
});

test('detecta una práctica sin solución paso a paso', () => {
  const md = piloto.replace(/(```practica\n[\s\S]*?)^paso:.*\n/m, '$1').replace(/(```practica\n[\s\S]*?)^paso:.*\n/m, '$1')
    .replace(/(```practica\n(?:(?!```)[\s\S])*?)^paso:.*\n/gm, '$1');
  assert.ok(revisarCapitulo(md).some(p => p.includes('no tiene solución paso a paso')));
});

const tema = (extra = '') => `### Tema 1: Algo · Básico · 5 min

#### Explicación

Texto corto.${extra}

#### Ejemplos

\`\`\`animacion
ng-componente
\`\`\`

#### Comprueba que funciona

1. Guarda y abre la página. Debes ver: «Hola».

**Si no ves eso:** el archivo no está guardado → guárdalo.
`;

test('formato de temas: explicación, ejemplos y comprueba, sin preguntas', () => {
  assert.deepEqual(revisarCapitulo(tema()), []);
  const sinComprueba = tema().replace(/#### Comprueba[\s\S]*$/, '');
  assert.ok(revisarCapitulo(sinComprueba).some(p => p.includes('debe tener, en orden')));
  const sinEjemplos = tema().replace(/#### Ejemplos[\s\S]*$/, '');
  assert.ok(revisarCapitulo(sinEjemplos).some(p => p.includes('debe tener, en orden')));
  const conPreguntas = tema() + '\n#### Ejercicios\n\nTexto.\n';
  assert.ok(revisarCapitulo(conPreguntas).some(p => p.includes('debe tener, en orden')));
});

test('formato de temas: los enlaces externos solo van en «Para ir más allá»', () => {
  assert.ok(revisarCapitulo(tema(' Ver [la guía](https://angular.dev).')).some(p => p.startsWith('enlace externo')));
  assert.deepEqual(revisarCapitulo(tema('\n\n**Para ir más allá:** [la guía](https://angular.dev).')), []);
});
