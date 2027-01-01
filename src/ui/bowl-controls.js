import { hitsMixVessel, mixContact, mixSurface, mixVesselPoint, mixVessel, startMixStroke, moveMixStroke, endMixStroke, mixBowl } from '../core/mix.js?v=0.13.2';
import { mashOutcome, mixClump } from '../core/verbs/mix.js?v=0.13.2';
import { labelFor, titleFor } from '../core/titles.js?v=0.13.2';
import { commentFor } from '../core/comments.js?v=0.13.2';
import { button, el, updateElement } from './dom.js?v=0.13.2';
import { advanceBowlMotion, createBowlMotion, stirBowl, sweepBowl } from './bowl-motion.js?v=0.13.2';
import { ICE_ENTRY_SEC } from './lemonade-ice.js?v=0.13.2';
import { gingerRollTorn } from '../data/new-year-art.js?v=0.13.2';
import { caesarLoading } from './caesar-art.js?v=0.13.2';
import { stirMotion } from './sound.js?v=0.13.2';

const THIRTEEN_HINTS = {
    thirteen_noodles: 'Перемешивай ложкой, пока соус не покроет лапшу',
    thirteen_crumbs: 'Разотри крошку с маслом ложкой',
    thirteen_filling: 'Размешивай венчиком до гладкости',
    thirteen_avocado: 'Разминай мякоть вилкой',
    thirteen_vortex: 'Размешай воду ложкой в одном направлении',
};
const MIX_HINT = 'Води венчиком туда-сюда · разбей комки';
const COAST_SEC = 3;
const THIRTEEN_ACTIONS = {
    thirteen_noodles: 'Перемешать соус', thirteen_crumbs: 'Растереть печенье', thirteen_filling: 'Взбить начинку',
    thirteen_avocado: 'Размять вилкой', thirteen_vortex: 'Крутить воду',
};

export function bowlFeedback(result, step, seed, inputs = []) {
    const tornOnRoll = inputs[0] && gingerRollTorn(inputs[0].tags);
    if (step.params.form === 'ginger_stamp' && (result.outcome !== 'even' || tornOnRoll)) {
        return { label: 'Фигурка порвалась', hint: 'У ёлки оторвалась верхушка.' };
    }
    if (step.params.product === 'moon_porridge' && result.outcome === 'golden') {
        return { label: 'Каша готова', hint: 'Звёздные крупинки видны на поверхности каши.' };
    }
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
    const fire = button('str-btn str-btn-alt str-mix-fire str-scene-action', 'Огонь', () => action({ toggleFire: true }));
    fire.hidden = true;
    row.append(stir, done);
    let stroke = null;
    let tip = null;
    let motion = reduce ? null : createBowlMotion();
    let coast = 0;
    let bowl = mixBowl();
    let vessel = mixVessel();
    let surface = mixSurface();

    function release() {
        stroke = tip = null;
    }

    function move(point, time, gestureToken) {
        if (!stroke) return;
        const contact = mixContact(mixVesselPoint(point, vessel), bowl, surface);
        const [next, pass] = moveMixStroke(stroke, contact, time, bowl);
        stroke = next;
        if (pass) action({ stroke: pass }, gestureToken);
        if (!stroke) {
            tip = null;
            return;
        }
        const dx = contact.x - (tip?.x ?? contact.x);
        const dy = contact.y - (tip?.y ?? contact.y);
        const tilt = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        let pose = tip?.pose ?? 'level';
        if (tilt) pose = tilt < 0 ? 'up' : 'down';
        if (tip && (dx || dy)) stirMotion(Math.hypot(dx, dy) / Math.max(time - tip.time, 0.008));
        if (motion && tip && (dx || dy)) {
            stirBowl(motion, tip, contact, time - tip.time);
            coast = COAST_SEC;
        }
        tip = { ...contact, pose, time };
    }

    return {
        row, status, fire, move, release,
        hint(step, state) {
            if (state?.product === 'caesar' && caesarLoading(state, reduce)) {
                return state.caesarTags?.some(tag => tag.startsWith('caesar_shrimp_'))
                    ? 'Добавляем креветки и сухарики' : 'Добавляем курицу и сухарики';
            }
            const hint = THIRTEEN_HINTS[step.params.product];
            if (hint) return hint;
            if (step.params.product === 'meatball_mince') return 'Вмешай рис и лук в фарш до однородности';
            if (step.params.product === 'taco_dough') return 'Смешай ложкой муку с водой до однородности';
            if (step.params.product === 'tom_yum_base') return 'Размешай пасту ложкой до ровного цвета';
            if (step.params.product === 'milkshake') return 'Разотри ягоды с пломбиром до однородности';
            if (step.params.product === 'ginger_dough') return 'Замеси гладкое тесто из мёда, муки и специй';
            if (step.params.product === 'medovik_dough') return 'Вмешай яйцо и муку в тёплую медовую массу';
            if (step.params.product === 'medovik_cream') return 'Взбей сметану до густых следов венчика';
            if (step.params.product === 'fondant_eggs') return 'Взбивай яйца с сахаром до светлой пены';
            if (step.params.product === 'fondant_batter') return 'Вмешай шоколад и муку до однородности';
            if (step.params.product === 'latte_foam') return 'Вспень молоко короткими движениями';
            if (step.params.product === 'cocoa') return 'Размешай какао ложкой до однородности';
            if (step.params.product === 'carbonara') return 'Выключи огонь и вмешай соус на сковороде';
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
            bowl = mixBowl(state?.product);
            vessel = mixVessel(state?.product);
            surface = mixSurface(state?.product);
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
        down(point, time, product) {
            bowl = mixBowl(product);
            vessel = mixVessel(product);
            surface = mixSurface(product);
            const local = mixVesselPoint(point, vessel);
            if (!hitsMixVessel(local, vessel)) return false;
            const contact = mixContact(local, bowl, surface);
            stroke = startMixStroke(contact, time);
            tip = { ...contact, pose: 'level', time };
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
            const doneLabels = { meatball_mince: 'Закончить замес фарша', blini_batter: 'Закончить замес теста' };
            updateElement(done, { textContent: doneLabels[state.product] ?? 'Готово' });
            const ready = state.uniformity >= state.targetUniformity;
            let caption = state.clumps ? 'Однородность' : 'Перемешано';
            if (['sponge_foam', 'cream'].includes(state.product)) caption = 'Взбито';
            if (state.product === 'cream') updateElement(stir, { textContent: 'Взбивать' });
            else updateElement(stir, { textContent: THIRTEEN_ACTIONS[state.product] ?? 'Мешать' });
            if (ready) caption = labelFor('smooth', step);
            const mashTexture = state.mashTags && mashOutcome(state, true);
            if (mashTexture && mashTexture !== 'tender') caption = 'Размято';
            const percent = Math.floor(Math.min(1, state.uniformity / state.targetUniformity) * 100);
            const progress = `${caption} ${percent}%`;
            const textureLabel = ready && mashTexture && mashTexture !== 'tender' ? labelFor(mashTexture, step) : '';
            const text = [progress, textureLabel, state.splashes && labelFor('splashed', step)].filter(Boolean).join(' · ');
            if (status.textContent !== text) status.textContent = text;
        },
    };
}
