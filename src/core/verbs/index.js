import { heat } from './heat.js';
import { makeStub } from './stub.js';

export const VERBS = { heat };
for (const id of ['cut', 'turn', 'mix', 'assemble', 'dose', 'shape']) VERBS[id] = makeStub(id);

export const getVerb = id => VERBS[id] ?? (() => { throw new Error(`[verbs] неизвестный глагол «${id}»`); })();
