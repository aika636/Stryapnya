import { hitsMixBowl, startMixStroke, moveMixStroke, endMixStroke } from '../core/mix.js?v=0.10.0';
import { mixClump } from '../core/verbs/mix.js?v=0.10.0';
import { labelFor, titleFor } from '../core/titles.js?v=0.10.0';
import { commentFor } from '../core/comments.js?v=0.10.0';
import { button, el, updateElement } from './dom.js?v=0.10.0';
import { advanceBowlMotion, createBowlMotion, stirBowl, sweepBowl } from './bowl-motion.js?v=0.10.0';

const ICE_NOTES_HZ = [1350, 2110];
const ICE_NOTE_SEC = 0.13;
const ICE_NOTE_GAP_SEC = 0.026;
const ICE_NOTE_GAIN = 0.018;
let audioContext;

function wakeAudio() {
    if (!window.AudioContext) return;
    audioContext ??= new window.AudioContext();
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
}

function clinkIce() {
    if (audioContext?.state !== 'running') return;
    for (const [index, frequency] of ICE_NOTES_HZ.entries()) {
        const start = audioContext.currentTime + ICE_NOTE_GAP_SEC * index;
        const note = audioContext.createOscillator();
        const volume = audioContext.createGain();
        note.frequency.value = frequency;
        volume.gain.setValueAtTime(ICE_NOTE_GAIN, start);
        volume.gain.exponentialRampToValueAtTime(0.0001, start + ICE_NOTE_SEC);
        note.connect(volume).connect(audioContext.destination);
        note.start(start);
        note.stop(start + ICE_NOTE_SEC);
    }
}

const MIX_HINT = 'Води венчиком туда-сюда · разбей комки';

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
    let stepProduct;
    const stir = button('str-btn str-btn-alt str-mix-stir', 'Мешать', () => {
        if (stepProduct === 'lemonade') {
            wakeAudio();
            clinkIce();
        }
        action({ pass: true });
    });
    const done = button('str-btn str-mix-done', 'Готово', () => action({ done: true }));
    row.append(stir, done);
    let stroke = null;
    let tip = null;
    let motion = reduce ? null : createBowlMotion();

    function release() {
        stroke = tip = null;
    }

    function sendPass(pass, gestureToken) {
        if (stepProduct === 'lemonade') clinkIce();
        action({ stroke: pass }, gestureToken);
    }

    function move(point, time, gestureToken) {
        const [next, pass] = moveMixStroke(stroke, point, time);
        stroke = next;
        if (pass) sendPass(pass, gestureToken);
        if (!stroke) {
            tip = null;
            return;
        }
        const dx = point.x - (tip?.x ?? point.x);
        const dy = point.y - (tip?.y ?? point.y);
        const tilt = Math.abs(dx) > Math.abs(dy) ? dx : dy;
        let pose = tip?.pose ?? 'level';
        if (tilt) pose = tilt < 0 ? 'up' : 'down';
        if (motion && tip) stirBowl(motion, tip, point, time - tip.time);
        tip = { ...point, pose, time };
    }

    return {
        row, status, move, release,
        hint(step) {
            if (step.params.product === 'shortcrust') return 'Собери масло, сахар и муку в тесто';
            if (step.params.product === 'lemonade') return 'Води ложкой по льду · размешай лимонад';
            if (step.params.product === 'porridge') return 'Размешай комочки в кастрюле';
            if (step.params.product === 'blini_batter') return 'Води венчиком, пока тесто не станет гладким';
            if (step.params.product === 'mince') return 'Разомни фарш ложкой до однородности';
            if (step.params.product === 'curd') return 'Вмешай яйцо и муку в творог';
            if (step.params.product === 'dough') return 'Води по тесту туда-сюда · собери комочки';
            if (step.params.product === 'sponge_foam') return 'Взбей яйца с сахаром до светлой пены';
            if (step.params.product === 'sponge_batter') return 'Мягко вмешай муку в пену';
            return step.params.clumps === false ? 'Води ложкой туда-сюда' : MIX_HINT;
        },
        get tip() { return tip; },
        get motion() { return motion; },
        begin(state) {
            if (!motion) return;
            motion = createBowlMotion(state?.product);
            if (state) motion.progress = Math.min(1, state.uniformity / state.targetUniformity);
        },
        sweep(state) {
            if (motion) sweepBowl(motion, mixClump(state));
        },
        advance(state, dt) {
            if (motion) advanceBowlMotion(motion, state, dt);
        },
        down(point, time, product) {
            if (!hitsMixBowl(point)) return false;
            if (product === 'lemonade') wakeAudio();
            stroke = startMixStroke(point, time);
            tip = { ...point, pose: 'level', time };
            return true;
        },
        up(point, time, gestureToken) {
            move(point, time, gestureToken);
            const pass = endMixStroke(stroke);
            if (pass) sendPass(pass, gestureToken);
            release();
        },
        refresh(state, step, paused) {
            stepProduct = step?.params.product;
            updateElement(row, { hidden: !state });
            updateElement(status, { hidden: !state });
            updateElement(stir, { disabled: paused || !state });
            updateElement(done, { disabled: paused || !state });
            if (!state) return;
            const ready = state.uniformity >= state.targetUniformity;
            let caption = state.clumps ? 'Однородность' : 'Перемешано';
            if (state.product === 'sponge_foam') caption = 'Взбито';
            if (ready) caption = labelFor('smooth', step);
            const progress = `${caption} ${Math.floor(state.uniformity * 100)}%`;
            const text = state.splashes ? `${progress} · ${labelFor('splashed', step)}` : progress;
            if (status.textContent !== text) status.textContent = text;
        },
    };
}
