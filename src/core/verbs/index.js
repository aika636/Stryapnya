import { cut } from './cut.js?v=0.13.2';
import { heat } from './heat.js?v=0.13.2';
import { turn } from './turn.js?v=0.13.2';
import { mix } from './mix.js?v=0.13.2';
import { assemble } from './assemble.js?v=0.13.2';
import { shape } from './shape.js?v=0.13.2';
import { dose } from './dose.js?v=0.13.2';

export const VERBS = { heat, cut, turn, mix, assemble, shape, dose };

export const getVerb = id => VERBS[id] ?? (() => { throw new Error(`[verbs] неизвестный глагол «${id}»`); })();
