const SALAD_SLICES = {
    cucumber: ['cut.cucumber.piece.plain.0', 'cut.cucumber.piece.plain.1'],
    tomato: ['cut.tomato.round.middle.flat', 'cut.tomato.round.stem.flat', 'cut.tomato.round.tip.flat'],
    onion: ['cut.onion.piece.plain.0', 'cut.onion.piece.plain.1'],
    herbs: ['cut.herbs.piece.plain.0', 'cut.herbs.piece.plain.1'],
};

// Центры слоёв от заднего края к переднему. Наклон показывает толщину среза.
export const SALAD_PIECES = [
    { food: 'tomato', x: -13, y: -16, w: 22, h: 14, angle: -.28 },
    { food: 'cucumber', x: 7, y: -16, w: 20, h: 14, angle: .24 },
    { food: 'tomato', x: 21, y: -12, w: 21, h: 15, angle: .40 },
    { food: 'cucumber', x: -27, y: -10, w: 20, h: 14, angle: -.26 },
    { food: 'cucumber', x: 1, y: -8, w: 22, h: 13, angle: -.15 },
    { food: 'onion', x: -6, y: -13, w: 25, h: 17, angle: -.58 },
    { food: 'herbs', x: 18, y: -10, w: 10, h: 6, angle: .51 },
    { food: 'tomato', x: -22, y: -4, w: 22, h: 15, angle: .20 },
    { food: 'tomato', x: 10, y: -3, w: 22, h: 16, angle: -.34 },
    { food: 'cucumber', x: 29, y: -2, w: 20, h: 13, angle: -.44 },
    { food: 'cucumber', x: -11, y: 1, w: 22, h: 14, angle: .30 },
    { food: 'herbs', x: -15, y: 1, w: 12, h: 7, angle: -.32 },
    { food: 'tomato', x: 24, y: 6, w: 22, h: 13, angle: -.12 },
    { food: 'tomato', x: -20, y: 8, w: 22, h: 13, angle: .23 },
    { food: 'cucumber', x: 14, y: 9, w: 21, h: 13, angle: .22 },
    { food: 'herbs', x: 0, y: 4, w: 11, h: 7, angle: -.51 },
    { food: 'tomato', x: -4, y: 10, w: 23, h: 15, angle: -.20 },
    { food: 'cucumber', x: 2, y: 15, w: 20, h: 13, angle: -.09 },
    { food: 'onion', x: 23, y: -1, w: 23, h: 19, angle: .38 },
    { food: 'onion', x: 1, y: 2, w: 28, h: 19, angle: -.31 },
    { food: 'onion', x: -15, y: 9, w: 25, h: 19, angle: .34 },
    { food: 'herbs', x: 17, y: 12, w: 10, h: 6, angle: .41 },
];

const SIDE_BY_SIDE = { cucumber: -16, tomato: 16, onion: -4, herbs: 6 };
export const SALAD_LAYERS = [2, 2, 2, 2, 1, 2, 2, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 0, 1, 0, 0, 0];
const UNMIXED_SPREAD = .55;
const ONION_VISIBLE_CENTER = .73;
const THICK_SLICES = {
    cucumber: 'cut.cucumber.piece.thick',
    tomato: 'cut.tomato.round.middle.edge',
    onion: 'cut.onion.piece.thick',
    herbs: 'cut.herbs.piece.thick',
};

export function saladPiece(index, x, y, shiftedX, mixed, ingredients, uneven = []) {
    const { food, w, h, angle } = SALAD_PIECES[index];
    if ((food === 'onion' || food === 'herbs') && !ingredients?.includes(food)) return null;
    const rest = x + SIDE_BY_SIDE[food] + shiftedX * UNMIXED_SPREAD;
    const full = x + shiftedX;
    const frames = SALAD_SLICES[food];
    const thick = uneven.includes(food);
    const frame = thick ? THICK_SLICES[food] : frames[index % frames.length];
    const center = food === 'onion' ? ONION_VISIBLE_CENTER : .5;
    return { x: rest + (full - rest) * mixed, y, w, h: h + (thick ? 3 : 0), angle, frame, center };
}

export function drawSaladPiece(ctx, atlas, { x, y, w, h, angle, frame, center }) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    atlas.drawFrameBox(ctx, frame, { x: -w / 2, y: -h * center, w, h });
    ctx.restore();
}

export function drawSaladPile(ctx, atlas, x, y, mixed, ingredients, uneven, only) {
    for (const [index, piece] of SALAD_PIECES.entries()) {
        if (only != null && index !== only) continue;
        const slice = saladPiece(index, x, y + piece.y, piece.x, mixed, ingredients, uneven);
        if (slice) drawSaladPiece(ctx, atlas, slice);
    }
}
