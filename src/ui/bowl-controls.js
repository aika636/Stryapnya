import { hitsMixBowl, startMixStroke, moveMixStroke, endMixStroke } from '../core/mix.js?v=0.11.0';
import { mixClump } from '../core/verbs/mix.js?v=0.11.0';
import { labelFor, titleFor } from '../core/titles.js?v=0.11.0';
import { commentFor } from '../core/comments.js?v=0.11.0';
import { button, el, updateElement } from './dom.js?v=0.11.0';
import { advanceBowlMotion, createBowlMotion, stirBowl, sweepBowl } from './bowl-motion.js?v=0.11.0';
import { ICE_ENTRY_SEC } from './lemonade-ice.js?v=0.11.0';

const MIX_HINT = 'Води венчиком туда-сюда · разбей комки';
const COAST_SEC = 3;

export function bowlFeedback(result, step, seed) {
    const label = result.labels.map(code => labelFor(code, step)).join(' · ');
    const title = titleFor(result, seed, step);
    const comment = commentFor(result, seed, step);
    return { label, hint: title ? `${title}\n${comment}` : comment };
}

export function createBowlControls(action, reduce) {
    const row = el('div', 'str-mix-actions');
    const status = el('div', 'str-mix-status');
    status.setAttribute('role', 'status');
    const stir = button('str-btn str-btn-alt str-mix-stir', 'Мешать', () => action({ pass: true }));
    const done = button('str-btn str-mix-done', 'Готово', () => action({ done: true }));
    const fire = button('str-btn str-btn-alt str-mix-fire', 'Огонь', () => action({ toggleFire: true }));
    fire.hidden = true;
    row.append(stir, fire, done);
    let stroke = null;
    let tip = null;
    let motion = reduce ? null : createBowlMotion();
    let coast = 0;

    function release() {
        stroke = tip = null;
    }

    function move(point, time, gestureToken) {
        const [next, pass] = moveMixStroke(stroke, point, time);
        stroke = next;
        if (pass) action({ stroke: pass }, gestureToken);
        if (!stroke) {
            tip = null;
            return;
        }
        const dx = point.x - (tip?.x ?? point.x);
        const dy = point.y - (tip?.y ?? point.y);
        const tilt = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        let pose = tip?.pose ?? 'level';
        if (tilt) pose = tilt < 0 ? 'up' : 'down';
        if (motion && tip && (dx || dy)) {
            stirBowl(motion, tip, point, time - tip.time);
            coast = COAST_SEC;
        }
        tip = { ...point, pose, time };
    }

    return {
        row, status, move, release,
        hint(step) {
            if (step.params.product === 'taco_dough') return 'Смешай ложкой муку с водой до однородности';
            if (step.params.product === 'tom_yum_base') return 'Размешай пасту ложкой до ровного цвета';
            if (step.params.product === 'milkshake') return 'Разотри ягоды с пломбиром до однородности';
            if (step.params.product === 'fondant_eggs') return 'Взбивай яйца с сахаром до светлой пены';
            if (step.params.product === 'fondant_batter') return 'Вмешай шоколад и муку до однородности';
            if (step.params.product === 'latte_foam') return 'Вспень молоко короткими движениями';
            if (step.params.product === 'cocoa') return 'Размешай какао ложкой до однородности';
            if (step.params.product === 'carbonara') return 'Вмешай соус на сковороде с выключенным огнём';
            if (step.params.product === 'shortcrust') return 'Собери масло, сахар и муку в тесто';
            if (step.params.product === 'lemonade') return 'Води ложкой по льду · размешай лимонад';
            if (step.params.product === 'moon_porridge') return 'Води ложкой · подними звёздные крупинки';
            if (step.params.product === 'cream') return 'Води венчиком, пока крем не встанет пиками';
            if (step.params.product === 'porridge') return 'Размешай комочки в кастрюле';
            if (step.params.product === 'blini_batter') return 'Води венчиком, пока тесто не станет гладким';
            if (step.params.product === 'potato_mash') return 'Разомни комки толкушкой · остановись на зелёной отметке';
            if (step.params.product === 'cutlet_mince') return 'Распредели лук по фаршу ложкой';
            if (step.params.product === 'cupcake_batter') return 'Размешай венчиком до гладкости';
            if (step.params.product === 'mince') return 'Разомни фарш ложкой до однородности';
            if (step.params.product === 'curd') return 'Вмешай яйцо и муку в творог';
            if (step.params.product === 'pizza_dough') return 'Води ложкой туда-сюда · разбей комки';
            if (step.params.product === 'dough') return 'Води по тесту туда-сюда · собери комочки';
            if (step.params.product === 'sponge_foam') return 'Взбей яйца с сахаром до светлой пены';
            if (step.params.product === 'sponge_batter') return 'Мягко вмешай муку в пену';
            return step.params.clumps === false ? 'Води ложкой туда-сюда' : MIX_HINT;
        },
        get tip() { return tip; },
        get motion() { return motion; },
        get animating() { return coast > 0; },
        begin(state) {
            if (state?.product === 'lemonade' && motion?.ice) return;
            coast = 0;
            if (!motion) return;
            motion = createBowlMotion(state?.product);
            if (state) motion.progress = Math.min(1, state.uniformity / state.targetUniformity);
            if (motion.ice) {
                if (state.uniformity > 0 || state.phase === 'done') motion.ice.age = ICE_ENTRY_SEC;
                else coast = ICE_ENTRY_SEC;
            }
        },
        sweep(state) {
            if (!motion) return;
            sweepBowl(motion, mixClump(state));
            coast = COAST_SEC;
        },
        advance(state, dt) {
            if (motion) advanceBowlMotion(motion, state, dt);
            coast = Math.max(0, coast - dt);
        },
        down(point, time) {
            if (!hitsMixBowl(point)) return false;
            stroke = startMixStroke(point, time);
            tip = { ...point, pose: 'level', time };
            return true;
        },
        up(point, time, gestureToken) {
            move(point, time, gestureToken);
            const pass = endMixStroke(stroke);
            if (pass) action({ stroke: pass }, gestureToken);
            release();
        },
        refresh(state, step, paused) {
            updateElement(row, { hidden: !state });
            updateElement(status, { hidden: !state });
            updateElement(stir, { disabled: paused || !state });
            updateElement(done, { disabled: paused || !state });
            const carbonara = state?.product === 'carbonara';
            updateElement(fire, { hidden: !carbonara, disabled: paused || !carbonara });
            if (carbonara) {
                updateElement(fire, { textContent: state.fire ? 'Выключить огонь' : 'Включить огонь' });
                fire.setAttribute('aria-pressed', String(state.fire));
            }
            if (!state) return;
            const ready = state.uniformity >= state.targetUniformity;
            let caption = state.clumps ? 'Однородность' : 'Перемешано';
            if (['sponge_foam', 'cream'].includes(state.product)) caption = 'Взбито';
            if (state.product === 'cream') updateElement(stir, { textContent: 'Взбивать' });
            else updateElement(stir, { textContent: 'Мешать' });
            if (ready) caption = labelFor('smooth', step);
            const progress = `${caption} ${Math.floor(state.uniformity * 100)}%`;
            const text = state.splashes ? `${progress} · ${labelFor('splashed', step)}` : progress;
            if (status.textContent !== text) status.textContent = text;
        },
    };
}
