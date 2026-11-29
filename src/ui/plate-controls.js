import { canServePlate, hitsPlate } from '../core/verbs/assemble.js?v=0.10.0';
import { PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.10.0';
import { button, el, updateElement } from './dom.js?v=0.10.0';

const TOUCH_RADIUS_CSS_PX = 24;
const SOURCE_HALF_WIDTH = 24;
const SOURCE_HALF_HEIGHT = 15;
const PORTION_HALF_SIZE = 12;

function portionAt(point, state, scale) {
    const hit = TOUCH_RADIUS_CSS_PX / scale;
    const { homes } = PLATE_LAYOUTS[state.layout];
    return state.portions.find((portion, index) => {
        const placed = state.placements[index];
        const { x, y } = placed ?? homes[index];
        const halfWidth = placed ? PORTION_HALF_SIZE : SOURCE_HALF_WIDTH;
        const halfHeight = placed ? PORTION_HALF_SIZE : SOURCE_HALF_HEIGHT;
        return Math.abs(point.x - x) <= Math.max(hit, halfWidth) && Math.abs(point.y - y) <= Math.max(hit, halfHeight);
    });
}

export function createPlateControls(action) {
    const row = el('div', 'str-plate-actions');
    let selected = null;
    let grabbed = null;
    let carry = null;
    const autoButton = button('str-btn str-btn-alt str-plate-auto', 'Разложить', () => {
        release();
        action({ auto: true });
    });
    const serveButton = button('str-btn str-plate-serve', 'Подать', () => action({ serve: true }));
    row.append(autoButton, serveButton);

    function release() {
        selected = grabbed = carry = null;
    }

    return {
        row, release,
        get selected() { return selected; },
        get carry() { return carry; },
        down(point, state, scale) {
            grabbed = portionAt(point, state, scale);
            return !!grabbed || !!selected && hitsPlate(point);
        },
        move(point, tap) {
            if (grabbed && !tap) carry = { ...point, portion: grabbed };
        },
        up(point, tap, pointerId) {
            const portion = tap ? selected : grabbed;
            if (portion && (!tap || hitsPlate(point))) {
                release();
                action({ place: { ...point, portion } }, pointerId);
                return;
            }
            if (tap && grabbed) selected = grabbed;
            grabbed = carry = null;
        },
        refresh(state, paused) {
            const disabled = paused || !state || Boolean(carry);
            updateElement(row, { hidden: !state });
            updateElement(autoButton, { disabled });
            updateElement(serveButton, { disabled: disabled || !canServePlate(state) });
        },
    };
}
