import { hitsNoodleSurface, trayItemAt } from './noodle-tray.js?v=0.13.1';
import { beginDecoration, extendDecoration } from './dessert-controls.js?v=0.13.1';
import { acceptsPortion, hitsPlate } from '../core/verbs/assemble.js?v=0.13.1';
import { PLATE, PLATE_LAYOUTS, tableInputPoint, SHAKE_TOPPINGS, TOPPING_Y } from '../data/plate-layouts.js?v=0.13.1';
import { servingHomeBounds } from './serving-carry.js?v=0.13.1';
import { button, el, updateElement } from './dom.js?v=0.13.1';

const TOUCH_RADIUS_CSS_PX = 24;
const TOPPING_RADIUS = 16;
const GLASS_HALF_WIDTH = 32;
const GLASS_HALF_HEIGHT = 42;
const SOURCE_HALF_WIDTH = 24;
const SOURCE_HALF_HEIGHT = 18;

// Палец на нарисованном важнее запаса вокруг места порции; среди равных берётся ближайшая.
function portionAt(point, state, scale, sprites, area) {
    const hit = TOUCH_RADIUS_CSS_PX / scale;
    const { homes } = PLATE_LAYOUTS[state.layout];
    const sourceAt = area?.layout === state.layout ? area.sourceAt : null;
    let closest = null;
    let distance = Infinity;
    let seen = false;
    for (const [index, portion] of state.portions.entries()) {
        if (!acceptsPortion(state, index)) continue;
        const { x, y } = homes[index];
        const horizontal = Math.abs(point.x - x);
        const vertical = Math.abs(point.y - y);
        const nearHome = horizontal <= Math.max(hit, SOURCE_HALF_WIDTH) && vertical <= Math.max(hit, SOURCE_HALF_HEIGHT);
        const sprite = sprites[index] && servingHomeBounds(sprites[index]);
        const overSprite = sprite && point.x >= sprite.x && point.x <= sprite.x + sprite.w &&
            point.y >= sprite.y && point.y <= sprite.y + sprite.h;
        const drawn = Boolean(sourceAt?.(index, point, state));
        if (!nearHome && !overSprite && !drawn) continue;
        const gap = Math.hypot(horizontal, vertical);
        if (drawn === seen ? gap >= distance : seen) continue;
        seen = drawn;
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
        // Отложенное нажатие не должно снимать то, что сейчас в руке.
        if (!action({ auto: true })) release();
    });
    function clearDecorations() {
        release();
        action({ clear: true });
    }
    const clearButton = button('str-btn str-btn-alt', 'Снять всё', clearDecorations);
    const clearArtwork = button('str-btn str-btn-alt str-scene-action', 'Снять всё', clearDecorations);
    clearArtwork.hidden = true;
    let topping = null;
    let stroke = null;
    let area = null;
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

    // Пока сцена не нарисована или посуды под целью нет, приём идёт по области раскладки.
    const onDish = (point, layout) => area?.layout === layout && area.accepts
        ? area.accepts(point) : hitsPlate(tableInputPoint(layout, point), layout);

    return {
        row, clearArtwork, release, onDish,
        get area() { return area; },
        setArea(next) { area = next; },
        get selected() { return selected; },
        get grabbed() { return grabbed; },
        get targetPortion() { return grabbed ?? selected; },
        get carry() { return carry; },
        get topping() { return topping?.id; },
        get decoration() { return stroke; },
        grab(portion, point) {
            release();
            grabbed = portion;
            carry = { ...point, origin: point, portion };
        },
        down(point, state, scale, serving, sprites = []) {
            if (state.phase === 'opening') return onDish(point, state.layout);
            if (state.artwork) {
                stroke = beginDecoration(point, state);
                return Boolean(stroke);
            }
            if (state.toppings) {
                topping = trayItemAt(point, state.toppings);
                if (topping) carry = { ...point, topping: topping.id };
                return Boolean(topping);
            }
            if (state.phase === 'decorating') {
                if (Math.abs(point.y - TOPPING_Y) > TOPPING_RADIUS) return false;
                topping = SHAKE_TOPPINGS.find(item => Math.abs(point.x - item.x) <= TOPPING_RADIUS);
                return Boolean(topping);
            }
            if (selected && onDish(point, state.layout)) return true;
            grabbed = portionAt(point, state, scale, sprites, area);
            if (!grabbed && selected) {
                release();
                return true;
            }
            if (serving && grabbed) carry = { ...point, origin: point, portion: grabbed };
            return Boolean(grabbed);
        },
        move(point, tap) {
            if (stroke && !tap) {
                extendDecoration(stroke, point);
                carry = { ...point, stroke };
            }
            if (topping && !tap) carry = { ...point, topping: topping.id };
            if (grabbed && !tap) carry = { ...point, origin: carry?.origin, portion: grabbed };
        },
        up(point, tap, gestureToken, state, placementStart) {
            if (state?.phase === 'opening') {
                if (tap && onDish(point, state.layout)) action({ auto: true }, gestureToken);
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
                const { id: garnish } = topping;
                release();
                if (state.toppings) {
                    if (!tap && hitsNoodleSurface(point)) action({ garnish, point }, gestureToken);
                    return;
                }
                if (tap) action({ garnish }, gestureToken);
                else if (Math.abs(point.x - PLATE.x) <= GLASS_HALF_WIDTH && Math.abs(point.y - PLATE.y) <= GLASS_HALF_HEIGHT) {
                    const side = point.x < PLATE.x ? -1 : 1;
                    action({ garnish, side }, gestureToken);
                }
                return;
            }
            const portion = tap ? selected : grabbed;
            if (portion && onDish(point, state.layout) && (!tap || !grabbed)) {
                release();
                const input = { place: { ...tableInputPoint(state.layout, point), portion, onDish: true } };
                if (placementStart) input.placementStart = placementStart;
                action(input, gestureToken);
                return;
            }
            selected = tap && selected !== grabbed ? grabbed : null;
            grabbed = carry = null;
        },
        refresh(state, paused, clearing, replaying) {
            updateElement(row, { hidden: !state });
            row.style.visibility = clearing ? 'hidden' : '';
            updateElement(clearArtwork, { hidden: clearing || !state?.artwork?.length,
                disabled: paused || Boolean(carry) && !replaying });
            if (!state) return;
            const { label, labels } = PLATE_LAYOUTS[state.layout];
            const decorating = state.phase === 'decorating';
            const disabled = paused || Boolean(carry) && !replaying;
            const next = labels?.[state.placements.indexOf(null)] ?? label;
            updateElement(undoButton, { hidden: !state.artwork, disabled: disabled || !state.artwork?.length });
            updateElement(clearButton, { hidden: !decorating || Boolean(state.artwork) || state.toppings?.length === 0, disabled });
            updateElement(autoButton, { textContent: decorating ? 'Подать' : state.phase === 'opening' ? (PLATE_LAYOUTS[state.layout].finishAction ?? 'Раскрыть фондан') : next, disabled: state.phase === 'plating' ? paused : disabled });
        },
    };
}
