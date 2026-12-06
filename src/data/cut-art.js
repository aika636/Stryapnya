const tomatoSlices = ['stem', 'middle', 'tip'].map(kind => ({
    edge: `cut.tomato.round.${kind}.edge`,
    flat: `cut.tomato.round.${kind}.flat`,
}));

function preparedArt(stock, kind, width, height, faceWidth) {
    const prefix = `cut.${stock}`;
    return {
        stock: `${prefix}.stock`,
        pieces: ['plain.0', 'plain.1', 'thick'].map(variant => `${prefix}.piece.${variant}`),
        party: `${prefix}.party`,
        kind,
        width,
        height,
        faceWidth,
    };
}

export const CUT_ART = {
    pepperoni: preparedArt('pepperoni', 'slice', 31, 22, 16),
    boiled_egg: preparedArt('boiled_egg', 'row', 30, 18, 15),
    bologna: preparedArt('bologna', 'row', 33, 17, 15),
    'potato.sticks': {
        stock: 'cut.potato.stock',
        face: 'cut.potato.stock.face',
        pieces: ['cut.potato.baton.peel', 'cut.potato.baton.plain'],
    },
    tomato: {
        stock: 'cut.tomato.stock',
        remainders: ['cut.tomato.remainder', 'cut.tomato.remainder.half'],
        slices: tomatoSlices,
    },
    cheese: {
        stock: 'cut.cheese.stock',
        face: 'cut.cheese.stock.face',
        slice: 'cut.cheese.slice',
    },
    'potato.dice': preparedArt('potato.dice', 'row', 34, 17, 15),
    cabbage: preparedArt('cabbage', 'row', 34, 16, 15),
    carrot: preparedArt('carrot', 'row', 36, 16, 15),
    onion: preparedArt('onion', 'row', 38, 17, 18),
    beet: preparedArt('beet', 'row', 35, 17, 15),
    meat: preparedArt('meat', 'chunk', 24, 23, 12),
    herbs: preparedArt('herbs', 'chunk', 30, 17, 11),
    cucumber: preparedArt('cucumber', 'slice', 33, 22, 18),
    mushroom: preparedArt('mushroom', 'slice', 32, 24, 20),
    glowcap: {
        ...preparedArt('glowcap.sliced', 'slice', 19, 24, 18),
        stock: 'cut.glowcap.stock', face: 'cut.glowcap.sliced.face',
        settledSlice: { frame: 'cut.glowcap.sliced.flat', w: 33, h: 19 },
    },
    bread: preparedArt('bread', 'slice', 35, 25, 20),
    lemon: { ...preparedArt('lemon', 'slice', 34, 24, 19), face: 'cut.lemon.face' },
    apple: preparedArt('apple', 'slice', 34, 25, 20),
};
