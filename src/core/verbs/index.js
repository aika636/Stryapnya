import { cut } from './cut.js?v=0.12.1';
import { heat } from './heat.js?v=0.12.1';
import { turn } from './turn.js?v=0.12.1';
import { mix } from './mix.js?v=0.12.1';
import { assemble } from './assemble.js?v=0.12.1';
import { shape } from './shape.js?v=0.12.1';
import { dose } from './dose.js?v=0.12.1';

export const VERBS = { heat, cut, turn, mix, assemble, shape, dose };

export const getVerb = id => VERBS[id] ?? (() => { throw new Error(`[verbs] неизвестный глагол «${id}»`); })();
