import { Type } from '@angular/core';
import { RcAnimationComponent } from './rc-circuit/rc-animation';
import { ANIMATION_TITLES } from './animation-names';
import { SlopeFieldComponent } from './slope-field/slope-field';
import { CAMPO_XY } from './slope-field/slope-field-model';
import { CodigoVivoComponent } from './codigo-vivo/codigo-vivo';
import { NG_COMPONENTE, NG_COMPONER, NG_INSTALAR, NG_INTERPOLACION } from './codigo-vivo/angular-ejemplos';
import { NG_CAMPO, NG_COMPUTED, NG_EVENTO, NG_OLVIDO, NG_SET } from './codigo-vivo/angular-cap1';
import { NG_CLASE, NG_CONDICION, NG_ESTILO, NG_PROPIEDAD, NG_PROPIEDAD_MAL } from './codigo-vivo/angular-cap2';
import { NG_FOR, NG_IF, NG_SIN_TRACK, NG_SWITCH } from './codigo-vivo/angular-cap3';
import { NG_INPUT, NG_INPUT_FALTA, NG_OUTPUT, NG_SIN_EVENT } from './codigo-vivo/angular-cap4';
import { NG_EMAIL, NG_ENVIAR, NG_FORM, NG_REQUIRED, NG_SIN_FORMFIELD } from './codigo-vivo/angular-cap5';
import { NG_INJECT_MAL, NG_SERVICIO, NG_SERVICIO_MAS, NG_SERVICIO_METODO } from './codigo-vivo/angular-cap6';
import { NG_PARAMETRO, NG_RUTAS, NG_RUTA_404 } from './codigo-vivo/angular-cap7';
import { NG_HTTP, NG_HTTP_404, NG_HTTP_ESTADOS, NG_HTTP_SIGNAL } from './codigo-vivo/angular-cap8';
import { NG_RX, NG_RX_DEBOUNCE, NG_RX_INICIAL, NG_RX_MAP } from './codigo-vivo/angular-cap9';
import { NG_ESTADO, NG_ESTADO_GUARDAR, NG_ESTADO_SOLO_LECTURA } from './codigo-vivo/angular-cap10';
import { NG_PRUEBA, NG_PRUEBA_COMPONENTE, NG_PRUEBA_FALLA } from './codigo-vivo/angular-cap11';
import { NG_DEFER, NG_DEFER_ROTO, NG_RUTA_LAZY } from './codigo-vivo/angular-cap12';
import { NG_BUILD, NG_SEGURIDAD, NG_SPA_404 } from './codigo-vivo/angular-cap13';
import { NG_UPDATE, NG_UPDATE_SUCIO, NG_VERSION } from './codigo-vivo/angular-cap14';
import { NG_ARRANQUE, NG_ESTRUCTURA, NG_GENERATE, NG_NEW_PREGUNTAS, NG_NODE, NG_STANDALONE } from './codigo-vivo/angular-fundamentos';
import { TS_ASYNC, TS_CLASES, TS_DECORADORES, TS_GENERICOS, TS_INTERFACE, TS_TIPOS, TS_UNION, TS_UTILITARIOS } from './codigo-vivo/angular-ts';
import { JS_ARREGLOS, JS_ARROW, JS_ASYNC, JS_DESTRUCTURING, JS_LET_CONST, JS_MODULOS, JS_OPTIONAL, JS_SPREAD, JS_TEMPLATE } from './codigo-vivo/angular-js';

/**
 * Animaciones que una lección puede insertar con:
 *
 *   ```animacion
 *   carga-capacitor
 *   ```
 */
export const ANIMATIONS: Record<string, { title: string; component: Type<unknown>; inputs?: Record<string, unknown> }> = {
  'carga-capacitor': { title: ANIMATION_TITLES['carga-capacitor'], component: RcAnimationComponent },
  'campo-xy': { title: ANIMATION_TITLES['campo-xy'], component: SlopeFieldComponent, inputs: { config: CAMPO_XY } },
  'ng-componente': { title: ANIMATION_TITLES['ng-componente'], component: CodigoVivoComponent, inputs: { config: NG_COMPONENTE } },
  'ng-interpolacion': { title: ANIMATION_TITLES['ng-interpolacion'], component: CodigoVivoComponent, inputs: { config: NG_INTERPOLACION } },
  'ng-componer': { title: ANIMATION_TITLES['ng-componer'], component: CodigoVivoComponent, inputs: { config: NG_COMPONER } },
  'ng-instalar': { title: ANIMATION_TITLES['ng-instalar'], component: CodigoVivoComponent, inputs: { config: NG_INSTALAR } },
  'ng-evento': { title: ANIMATION_TITLES['ng-evento'], component: CodigoVivoComponent, inputs: { config: NG_EVENTO } },
  'ng-set': { title: ANIMATION_TITLES['ng-set'], component: CodigoVivoComponent, inputs: { config: NG_SET } },
  'ng-computed': { title: ANIMATION_TITLES['ng-computed'], component: CodigoVivoComponent, inputs: { config: NG_COMPUTED } },
  'ng-campo': { title: ANIMATION_TITLES['ng-campo'], component: CodigoVivoComponent, inputs: { config: NG_CAMPO } },
  'ng-olvido': { title: ANIMATION_TITLES['ng-olvido'], component: CodigoVivoComponent, inputs: { config: NG_OLVIDO } },
  'ng-propiedad': { title: ANIMATION_TITLES['ng-propiedad'], component: CodigoVivoComponent, inputs: { config: NG_PROPIEDAD } },
  'ng-clase': { title: ANIMATION_TITLES['ng-clase'], component: CodigoVivoComponent, inputs: { config: NG_CLASE } },
  'ng-estilo': { title: ANIMATION_TITLES['ng-estilo'], component: CodigoVivoComponent, inputs: { config: NG_ESTILO } },
  'ng-condicion': { title: ANIMATION_TITLES['ng-condicion'], component: CodigoVivoComponent, inputs: { config: NG_CONDICION } },
  'ng-propiedad-mal': { title: ANIMATION_TITLES['ng-propiedad-mal'], component: CodigoVivoComponent, inputs: { config: NG_PROPIEDAD_MAL } },
  'ng-if': { title: ANIMATION_TITLES['ng-if'], component: CodigoVivoComponent, inputs: { config: NG_IF } },
  'ng-for': { title: ANIMATION_TITLES['ng-for'], component: CodigoVivoComponent, inputs: { config: NG_FOR } },
  'ng-switch': { title: ANIMATION_TITLES['ng-switch'], component: CodigoVivoComponent, inputs: { config: NG_SWITCH } },
  'ng-sin-track': { title: ANIMATION_TITLES['ng-sin-track'], component: CodigoVivoComponent, inputs: { config: NG_SIN_TRACK } },
  'ng-input': { title: ANIMATION_TITLES['ng-input'], component: CodigoVivoComponent, inputs: { config: NG_INPUT } },
  'ng-output': { title: ANIMATION_TITLES['ng-output'], component: CodigoVivoComponent, inputs: { config: NG_OUTPUT } },
  'ng-input-falta': { title: ANIMATION_TITLES['ng-input-falta'], component: CodigoVivoComponent, inputs: { config: NG_INPUT_FALTA } },
  'ng-sin-event': { title: ANIMATION_TITLES['ng-sin-event'], component: CodigoVivoComponent, inputs: { config: NG_SIN_EVENT } },
  'ng-form': { title: ANIMATION_TITLES['ng-form'], component: CodigoVivoComponent, inputs: { config: NG_FORM } },
  'ng-required': { title: ANIMATION_TITLES['ng-required'], component: CodigoVivoComponent, inputs: { config: NG_REQUIRED } },
  'ng-email': { title: ANIMATION_TITLES['ng-email'], component: CodigoVivoComponent, inputs: { config: NG_EMAIL } },
  'ng-enviar': { title: ANIMATION_TITLES['ng-enviar'], component: CodigoVivoComponent, inputs: { config: NG_ENVIAR } },
  'ng-sin-formfield': { title: ANIMATION_TITLES['ng-sin-formfield'], component: CodigoVivoComponent, inputs: { config: NG_SIN_FORMFIELD } },
  'ng-servicio': { title: ANIMATION_TITLES['ng-servicio'], component: CodigoVivoComponent, inputs: { config: NG_SERVICIO } },
  'ng-servicio-metodo': { title: ANIMATION_TITLES['ng-servicio-metodo'], component: CodigoVivoComponent, inputs: { config: NG_SERVICIO_METODO } },
  'ng-servicio-mas': { title: ANIMATION_TITLES['ng-servicio-mas'], component: CodigoVivoComponent, inputs: { config: NG_SERVICIO_MAS } },
  'ng-inject-mal': { title: ANIMATION_TITLES['ng-inject-mal'], component: CodigoVivoComponent, inputs: { config: NG_INJECT_MAL } },
  'ng-rutas': { title: ANIMATION_TITLES['ng-rutas'], component: CodigoVivoComponent, inputs: { config: NG_RUTAS } },
  'ng-parametro': { title: ANIMATION_TITLES['ng-parametro'], component: CodigoVivoComponent, inputs: { config: NG_PARAMETRO } },
  'ng-ruta-404': { title: ANIMATION_TITLES['ng-ruta-404'], component: CodigoVivoComponent, inputs: { config: NG_RUTA_404 } },
  'ng-http': { title: ANIMATION_TITLES['ng-http'], component: CodigoVivoComponent, inputs: { config: NG_HTTP } },
  'ng-http-estados': { title: ANIMATION_TITLES['ng-http-estados'], component: CodigoVivoComponent, inputs: { config: NG_HTTP_ESTADOS } },
  'ng-http-signal': { title: ANIMATION_TITLES['ng-http-signal'], component: CodigoVivoComponent, inputs: { config: NG_HTTP_SIGNAL } },
  'ng-http-404': { title: ANIMATION_TITLES['ng-http-404'], component: CodigoVivoComponent, inputs: { config: NG_HTTP_404 } },
  'ng-rx': { title: ANIMATION_TITLES['ng-rx'], component: CodigoVivoComponent, inputs: { config: NG_RX } },
  'ng-rx-map': { title: ANIMATION_TITLES['ng-rx-map'], component: CodigoVivoComponent, inputs: { config: NG_RX_MAP } },
  'ng-rx-debounce': { title: ANIMATION_TITLES['ng-rx-debounce'], component: CodigoVivoComponent, inputs: { config: NG_RX_DEBOUNCE } },
  'ng-rx-inicial': { title: ANIMATION_TITLES['ng-rx-inicial'], component: CodigoVivoComponent, inputs: { config: NG_RX_INICIAL } },
  'ng-estado': { title: ANIMATION_TITLES['ng-estado'], component: CodigoVivoComponent, inputs: { config: NG_ESTADO } },
  'ng-estado-guardar': { title: ANIMATION_TITLES['ng-estado-guardar'], component: CodigoVivoComponent, inputs: { config: NG_ESTADO_GUARDAR } },
  'ng-estado-solo-lectura': { title: ANIMATION_TITLES['ng-estado-solo-lectura'], component: CodigoVivoComponent, inputs: { config: NG_ESTADO_SOLO_LECTURA } },
  'ng-prueba': { title: ANIMATION_TITLES['ng-prueba'], component: CodigoVivoComponent, inputs: { config: NG_PRUEBA } },
  'ng-prueba-componente': { title: ANIMATION_TITLES['ng-prueba-componente'], component: CodigoVivoComponent, inputs: { config: NG_PRUEBA_COMPONENTE } },
  'ng-prueba-falla': { title: ANIMATION_TITLES['ng-prueba-falla'], component: CodigoVivoComponent, inputs: { config: NG_PRUEBA_FALLA } },
  'ng-defer': { title: ANIMATION_TITLES['ng-defer'], component: CodigoVivoComponent, inputs: { config: NG_DEFER } },
  'ng-ruta-lazy': { title: ANIMATION_TITLES['ng-ruta-lazy'], component: CodigoVivoComponent, inputs: { config: NG_RUTA_LAZY } },
  'ng-defer-roto': { title: ANIMATION_TITLES['ng-defer-roto'], component: CodigoVivoComponent, inputs: { config: NG_DEFER_ROTO } },
  'ng-build': { title: ANIMATION_TITLES['ng-build'], component: CodigoVivoComponent, inputs: { config: NG_BUILD } },
  'ng-seguridad': { title: ANIMATION_TITLES['ng-seguridad'], component: CodigoVivoComponent, inputs: { config: NG_SEGURIDAD } },
  'ng-spa-404': { title: ANIMATION_TITLES['ng-spa-404'], component: CodigoVivoComponent, inputs: { config: NG_SPA_404 } },
  'ng-version': { title: ANIMATION_TITLES['ng-version'], component: CodigoVivoComponent, inputs: { config: NG_VERSION } },
  'ng-update': { title: ANIMATION_TITLES['ng-update'], component: CodigoVivoComponent, inputs: { config: NG_UPDATE } },
  'ng-update-sucio': { title: ANIMATION_TITLES['ng-update-sucio'], component: CodigoVivoComponent, inputs: { config: NG_UPDATE_SUCIO } },
  'js-let-const': { title: ANIMATION_TITLES['js-let-const'], component: CodigoVivoComponent, inputs: { config: JS_LET_CONST } },
  'js-template-literals': { title: ANIMATION_TITLES['js-template-literals'], component: CodigoVivoComponent, inputs: { config: JS_TEMPLATE } },
  'js-arrow': { title: ANIMATION_TITLES['js-arrow'], component: CodigoVivoComponent, inputs: { config: JS_ARROW } },
  'js-arreglos': { title: ANIMATION_TITLES['js-arreglos'], component: CodigoVivoComponent, inputs: { config: JS_ARREGLOS } },
  'js-destructuring': { title: ANIMATION_TITLES['js-destructuring'], component: CodigoVivoComponent, inputs: { config: JS_DESTRUCTURING } },
  'js-spread': { title: ANIMATION_TITLES['js-spread'], component: CodigoVivoComponent, inputs: { config: JS_SPREAD } },
  'js-optional': { title: ANIMATION_TITLES['js-optional'], component: CodigoVivoComponent, inputs: { config: JS_OPTIONAL } },
  'js-modulos': { title: ANIMATION_TITLES['js-modulos'], component: CodigoVivoComponent, inputs: { config: JS_MODULOS } },
  'js-async': { title: ANIMATION_TITLES['js-async'], component: CodigoVivoComponent, inputs: { config: JS_ASYNC } },
  'ts-tipos': { title: ANIMATION_TITLES['ts-tipos'], component: CodigoVivoComponent, inputs: { config: TS_TIPOS } },
  'ts-interface': { title: ANIMATION_TITLES['ts-interface'], component: CodigoVivoComponent, inputs: { config: TS_INTERFACE } },
  'ts-union': { title: ANIMATION_TITLES['ts-union'], component: CodigoVivoComponent, inputs: { config: TS_UNION } },
  'ts-clases': { title: ANIMATION_TITLES['ts-clases'], component: CodigoVivoComponent, inputs: { config: TS_CLASES } },
  'ts-genericos': { title: ANIMATION_TITLES['ts-genericos'], component: CodigoVivoComponent, inputs: { config: TS_GENERICOS } },
  'ts-utilitarios': { title: ANIMATION_TITLES['ts-utilitarios'], component: CodigoVivoComponent, inputs: { config: TS_UTILITARIOS } },
  'ts-decoradores': { title: ANIMATION_TITLES['ts-decoradores'], component: CodigoVivoComponent, inputs: { config: TS_DECORADORES } },
  'ts-async': { title: ANIMATION_TITLES['ts-async'], component: CodigoVivoComponent, inputs: { config: TS_ASYNC } },
  'ng-node': { title: ANIMATION_TITLES['ng-node'], component: CodigoVivoComponent, inputs: { config: NG_NODE } },
  'ng-new-preguntas': { title: ANIMATION_TITLES['ng-new-preguntas'], component: CodigoVivoComponent, inputs: { config: NG_NEW_PREGUNTAS } },
  'ng-estructura': { title: ANIMATION_TITLES['ng-estructura'], component: CodigoVivoComponent, inputs: { config: NG_ESTRUCTURA } },
  'ng-arranque': { title: ANIMATION_TITLES['ng-arranque'], component: CodigoVivoComponent, inputs: { config: NG_ARRANQUE } },
  'ng-generate': { title: ANIMATION_TITLES['ng-generate'], component: CodigoVivoComponent, inputs: { config: NG_GENERATE } },
  'ng-standalone': { title: ANIMATION_TITLES['ng-standalone'], component: CodigoVivoComponent, inputs: { config: NG_STANDALONE } },
};
