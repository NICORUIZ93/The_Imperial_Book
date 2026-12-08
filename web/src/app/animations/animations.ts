import { Type } from '@angular/core';
import { RcAnimationComponent } from './rc-circuit/rc-animation';
import { ANIMATION_TITLES } from './animation-names';

/**
 * Animaciones que una lección puede insertar con:
 *
 *   ```animacion
 *   carga-capacitor
 *   ```
 */
export const ANIMATIONS: Record<string, { title: string; component: Type<unknown> }> = {
  'carga-capacitor': { title: ANIMATION_TITLES['carga-capacitor'], component: RcAnimationComponent },
};
