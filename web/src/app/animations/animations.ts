import { Type } from '@angular/core';
import { RcAnimationComponent } from './rc-circuit/rc-animation';
import { ANIMATION_TITLES } from './animation-names';
import { SlopeFieldComponent } from './slope-field/slope-field';
import { CAMPO_XY } from './slope-field/slope-field-model';
import { CodigoVivoComponent } from './codigo-vivo/codigo-vivo';
import { NG_COMPONENTE, NG_COMPONER, NG_INSTALAR, NG_INTERPOLACION } from './codigo-vivo/angular-ejemplos';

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
};
