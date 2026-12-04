import { cut } from './cut.js?v=0.10.0';
import { heat } from './heat.js?v=0.10.0';
import { turn } from './turn.js?v=0.10.0';
import { mix } from './mix.js?v=0.10.0';
import { assemble } from './assemble.js?v=0.10.0';
import { shape } from './shape.js?v=0.10.0';
import { makeStub } from './stub.js?v=0.10.0';

export const VERBS = { heat, cut, turn, mix, assemble, shape };
VERBS.dose = makeStub('dose');

export const getVerb = id => VERBS[id] ?? (() => { throw new Error(`[verbs] неизвестный глагол «${id}»`); })();
