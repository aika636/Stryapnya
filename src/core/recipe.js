const near1 = v => Math.abs(v - 1) <= 1e-6;
const sum = xs => xs.reduce((a, b) => a + b, 0);

/** Проверка рецепта-данных. Возвращает список ошибок (пустой — рецепт корректен). */
export function validateRecipe(r, { verbs, ingredients }) {
    const err = [], e = m => err.push(`${r.id ?? '?'}: ${m}`);
    const dup = (list, what) => { const seen = new Set(); for (const x of list) { if (seen.has(x)) e(`повтор ${what} «${x}»`); seen.add(x); } };
    const steps = r.steps ?? [], comps = r.components ?? [];

    dup(steps.map(s => s.id), 'шага'); dup(comps.map(c => c.id), 'компонента'); dup(steps.map(s => s.output), 'выхода');
    for (const i of r.ingredients ?? []) if (!ingredients[i]) e(`неизвестный ингредиент «${i}»`);

    const producer = new Map(steps.map(s => [s.output, s.id]));
    const own = new Set(r.ingredients ?? []);
    for (const s of steps) {
        const v = verbs[s.verb];
        if (!v) e(`шаг «${s.id}»: неизвестный глагол «${s.verb}»`);
        for (const ev of s.params?.events ?? []) if (v && !(v.events ?? []).includes(ev.type)) e(`шаг «${s.id}»: неизвестный тип события «${ev.type}»`);
        for (const inp of s.inputs ?? []) {
            if (!own.has(inp) && !(producer.has(inp) && producer.get(inp) !== s.id)) e(`шаг «${s.id}»: вход «${inp}» не ингредиент и не выход другого шага`);
        }
    }

    const stepIds = new Set(steps.map(s => s.id));
    for (const c of comps) {
        if (!producer.has(c.result)) e(`компонент «${c.id}»: результат «${c.result}» не производится`);
        const tw = Object.entries(c.technique ?? {});
        for (const [k] of tw) if (!stepIds.has(k)) e(`компонент «${c.id}»: technique ссылается на неизвестный шаг «${k}»`);
        if (!near1(sum(tw.map(([, w]) => w)))) e(`компонент «${c.id}»: веса technique в сумме не 1`);
    }
    if (!near1(sum(comps.map(c => c.qualityWeight)))) e('qualityWeight компонентов в сумме не 1');
    const compIds = new Set(comps.map(c => c.id));
    for (const q of r.requirements ?? []) if (!compIds.has(q.component)) e(`требование к неизвестному компоненту «${q.component}»`);

    // Цикл: обход по зависимостям шаг → шаги-производители его входов.
    const dep = s => (s.inputs ?? []).map(i => producer.get(i)).filter(Boolean);
    const byId = new Map(steps.map(s => [s.id, s])), mark = new Map();
    const visit = id => {
        if (mark.get(id) === 1) return true;
        if (mark.get(id) === 2) return false;
        mark.set(id, 1);
        for (const d of dep(byId.get(id))) if (visit(d)) return true;
        mark.set(id, 2);
        return false;
    };
    if (steps.some(s => visit(s.id))) e('в графе шагов есть цикл');
    return err;
}
