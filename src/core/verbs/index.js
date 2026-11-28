import { heat } from './heat.js?v=0.2.0';
import { makeStub } from './stub.js?v=0.2.0';

export const VERBS = { heat };
for (const id of ['cut', 'turn', 'mix', 'assemble', 'dose', 'shape']) VERBS[id] = makeStub(id);

export const getVerb = id => VERBS[id] ?? (() => { throw new Error(`[verbs] неизвестный глагол «${id}»`); })();
