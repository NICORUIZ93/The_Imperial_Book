import { Type } from '@angular/core';
import { RcAnimationComponent } from './rc-circuit/rc-animation';
import { ANIMATION_TITLES } from './animation-names';
import { SlopeFieldComponent } from './slope-field/slope-field';
import { CAMPO_XY } from './slope-field/slope-field-model';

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
};
