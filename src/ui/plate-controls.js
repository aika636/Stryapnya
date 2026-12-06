import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.11.0';
import { PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { button, el, updateElement } from './dom.js?v=0.11.0';

const TOUCH_RADIUS_CSS_PX = 24;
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
    row.append(autoButton);

    function release() {
        selected = grabbed = carry = null;
    }

    return {
        row, release,
        get selected() { return selected; },
        get targetPortion() { return grabbed ?? selected; },
        get carry() { return carry; },
        down(point, state, scale) {
            grabbed = portionAt(point, state, scale);
            return Boolean(grabbed || selected && hitsPlate(point));
        },
        move(point, tap) {
            if (grabbed && !tap) carry = { ...point, portion: grabbed };
        },
        up(point, tap, gestureToken) {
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
            updateElement(autoButton, { textContent: labels?.[state.placements.indexOf(null)] ?? label,
                disabled: paused || Boolean(carry) });
        },
    };
}
