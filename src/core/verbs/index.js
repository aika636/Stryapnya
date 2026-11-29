import { cut } from './cut.js?v=0.4.0';
import { heat } from './heat.js?v=0.4.0';
import { turn } from './turn.js?v=0.4.0';
import { makeStub } from './stub.js?v=0.4.0';

export const VERBS = { heat, cut, turn };
for (const id of ['mix', 'assemble', 'dose', 'shape']) VERBS[id] = makeStub(id);

export const getVerb = id => VERBS[id] ?? (() => { throw new Error(`[verbs] неизвестный глагол «${id}»`); })();
