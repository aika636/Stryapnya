import { beginDecoration, extendDecoration } from './dessert-controls.js?v=0.11.0';
import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.11.0';
import { PLATE, PLATE_LAYOUTS, SHAKE_TOPPINGS, TOPPING_Y } from '../data/plate-layouts.js?v=0.11.0';
import { button, el, updateElement } from './dom.js?v=0.11.0';

const TOUCH_RADIUS_CSS_PX = 24;
const TOPPING_RADIUS = 16;
const GLASS_HALF_WIDTH = 32;
const GLASS_HALF_HEIGHT = 42;
const SOURCE_HALF_WIDTH = 24;
const SOURCE_HALF_HEIGHT = 18;

function portionAt(point, state, scale) {
    const hit = TOUCH_RADIUS_CSS_PX / scale;
    const { homes } = PLATE_LAYOUTS[state.layout];
    let closest = null;
    let distance = Infinity;
    for (const [index, portion] of state.portions.entries()) {
        if (!acceptsPortion(state, index)) continue;
        const { x, y } = homes[index];
        const horizontal = Math.abs(point.x - x);
        const vertical = Math.abs(point.y - y);
        if (horizontal > Math.max(hit, SOURCE_HALF_WIDTH) || vertical > Math.max(hit, SOURCE_HALF_HEIGHT)) continue;
        const gap = Math.hypot(horizontal, vertical);
        if (gap >= distance) continue;
        closest = portion;
        distance = gap;
    }
    return closest;
}

export function createPlateControls(action) {
    const row = el('div', 'str-plate-actions');
    let selected = null;
    let grabbed = null;
    let carry = null;
    const autoButton = button('str-btn str-btn-alt str-plate-auto', 'Подать блюдо', () => {
        release();
        action({ auto: true });
    });
    const clearButton = button('str-btn str-btn-alt', 'Снять всё', () => {
        release();
        action({ clear: true });
    });
    let topping = null;
    let stroke = null;
    const undoButton = button('str-btn str-btn-alt', 'Отменить', () => {
        release();
        action({ undo: true });
    });
    row.append(undoButton, clearButton, autoButton);

    function release() {
        stroke = null;
        selected = null;
        grabbed = null;
        carry = null;
        topping = null;
    }

    return {
        row, release,
        get selected() { return selected; },
        get targetPortion() { return grabbed ?? selected; },
        get carry() { return carry; },
        down(point, state, scale) {
            if (state.phase === 'opening') return hitsPlate(point);
            if (state.artwork) {
                stroke = beginDecoration(point, state);
                return Boolean(stroke);
            }
            if (state.phase === 'decorating') {
                if (Math.abs(point.y - TOPPING_Y) > TOPPING_RADIUS) return false;
                topping = SHAKE_TOPPINGS.find(item => Math.abs(point.x - item.x) <= TOPPING_RADIUS);
                return Boolean(topping);
            }
            grabbed = portionAt(point, state, scale);
            return Boolean(grabbed || selected && hitsPlate(point));
        },
        move(point, tap) {
            if (stroke && !tap) {
                extendDecoration(stroke, point);
                carry = { ...point, stroke };
            }
            if (topping && !tap) carry = { ...point, topping: topping.id };
            if (grabbed && !tap) carry = { ...point, portion: grabbed };
        },
        up(point, tap, gestureToken, state) {
            if (state?.phase === 'opening') {
                if (tap && hitsPlate(point)) action({ auto: true }, gestureToken);
                return;
            }
            if (stroke) {
                const { tool, points, picked } = stroke;
                if (!tap) extendDecoration(stroke, point);
                release();
                if (points.length) action({ mark: { tool, points } }, gestureToken);
                else if (picked) action({ tool }, gestureToken);
                return;
            }
            if (topping) {
                const garnish = topping.id;
                release();
                if (tap) action({ garnish }, gestureToken);
                else if (Math.abs(point.x - PLATE.x) <= GLASS_HALF_WIDTH && Math.abs(point.y - PLATE.y) <= GLASS_HALF_HEIGHT) {
                    const side = point.x < PLATE.x ? -1 : 1;
                    action({ garnish, side }, gestureToken);
                }
                return;
            }
            const portion = tap ? selected : grabbed;
            if (portion && hitsPlate(point) && (!tap || !grabbed)) {
                release();
                action({ place: { ...point, portion } }, gestureToken);
                return;
            }
            if (tap && grabbed) selected = grabbed;
            grabbed = carry = null;
        },
        refresh(state, paused) {
            updateElement(row, { hidden: !state });
            if (!state) return;
            const { label, labels } = PLATE_LAYOUTS[state.layout];
            const decorating = state.phase === 'decorating';
            const disabled = paused || Boolean(carry);
            const next = labels?.[state.placements.indexOf(null)] ?? label;
            updateElement(undoButton, { hidden: !state.artwork, disabled: disabled || !state.artwork?.length });
            updateElement(clearButton, { hidden: !decorating, disabled });
            updateElement(autoButton, { textContent: decorating ? 'Подать' : state.phase === 'opening' ? 'Раскрыть фондан' : next, disabled });
        },
    };
}
