import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.11.0';
import { PLATE_LAYOUTS } from '../data/plate-layouts.js?v=0.11.0';
import { button, el, updateElement } from './dom.js?v=0.11.0';

const TOUCH_RADIUS_CSS_PX = 24;
const SOURCE_HALF_WIDTH = 24;
const SOURCE_HALF_HEIGHT = 18;

function portionAt(point, state, scale) {
    const hit = TOUCH_RADIUS_CSS_PX / scale;
    const { homes } = PLATE_LAYOUTS[state.layout];
    return state.portions.find((portion, index) => {
        if (!acceptsPortion(state, index)) return false;
        const { x, y } = homes[index];
        return Math.abs(point.x - x) <= Math.max(hit, SOURCE_HALF_WIDTH) &&
            Math.abs(point.y - y) <= Math.max(hit, SOURCE_HALF_HEIGHT);
    });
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
