const tomatoSlices = ['stem', 'middle', 'tip'].map(kind => ({
    edge: `cut.tomato.round.${kind}.edge`,
    flat: `cut.tomato.round.${kind}.flat`,
}));

function preparedArt(stock, kind, width, height, faceWidth, namespace = 'cut') {
    const prefix = `${namespace}.${stock}`;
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

function naturalPieces(stock, count, party) {
    return {
        stock: `cut.${stock}.stock`,
        pieces: Array.from({ length: count }, (_, index) => `cut.${stock}.piece.${index}`),
        party, natural: true,
    };
}

export const CUT_ART = {
    herring: naturalPieces('herring', 5, 'herring.cut'),
    orange: naturalPieces('orange', 4, 'orange.rounds'),
    'tomato.dice': naturalPieces('tomato.dice', 4, 'tacos.tomato'),
    taco_beef: naturalPieces('taco_beef', 6, 'tacos.minced'),
    asparagus: naturalPieces('asparagus', 4, 'cut.asparagus.party'),
    sushi_roll: preparedArt('sushi_roll', 'roll', 22, 18, 19),
    'sushi_roll.salmon': preparedArt('sushi_roll.salmon', 'roll', 22, 18, 19),
    rolls_cucumber: preparedArt('rolls_cucumber', 'slice', 33, 22, 18),
    salmon: preparedArt('salmon', 'slice', 30, 20, 17),
    avocado: preparedArt('avocado', 'row', 30, 15, 17),
    caesar_chicken: {
        ...preparedArt('caesar_chicken', 'slice', 30, 19, 17),
        tip: 'cut.caesar_chicken.piece.tip',
        boardPile: [
            { x: 45, y: 145, angle: -0.18 }, { x: 66, y: 151, angle: 0.13 },
            { x: 45, y: 163, angle: -0.12 }, { x: 67, y: 168, angle: 0.18 },
        ],
    },
    romaine: preparedArt('romaine', 'chunk', 27, 21, 17),
    cherry_tomato: preparedArt('cherry_tomato', 'slice', 22, 18, 14),
    pepperoni: preparedArt('pepperoni', 'slice', 31, 22, 16),
    boiled_egg: { ...preparedArt('boiled_egg', 'row', 30, 18, 15), loose: true, sparse: 'cut.boiled_egg.piece.sparse' },
    'boiled_egg.slices': { ...preparedArt('egg', 'slice', 29, 19, 13, 'sprat.cut'), party: 'sprat.egg' },
    'boiled_egg.slices.gray': { ...preparedArt('egg', 'slice', 29, 19, 13, 'sprat.gray.cut'), party: 'sprat.egg.gray' },
    bologna: { ...preparedArt('bologna', 'row', 33, 17, 15), loose: true, dicePile: true, sparse: 'cut.bologna.piece.sparse' },
    okroshka_sausage: {
        ...preparedArt('sausage', 'row', 27, 16, 11, 'thirteen.cut'),
        party: 'thirteen.okroshka.cut_sausage',
        sparse: 'thirteen.cut.sausage.piece.thin',
        fixedPieceScale: true,
        bakedContact: true,
        boardPile: [
            { x: 84, y: 166, angle: -0.18 }, { x: 94, y: 169, angle: 0.19 }, { x: 101, y: 177, angle: 0.08 },
            { x: 78, y: 175, angle: 0.22 }, { x: 91, y: 176, angle: -0.13 }, { x: 86, y: 183, angle: -0.19 },
        ],
    },
    'bell_pepper.sticks': {
        ...preparedArt('bell_pepper', 'row', 37, 18, 12, 'wok.cut'),
        loose: true, shreds: true, sparse: 'wok.cut.bell_pepper.piece.sparse',
    },
    'carrot.sticks': {
        ...preparedArt('carrot', 'row', 37, 18, 12, 'wok.cut'),
        loose: true, shreds: true, sparse: 'wok.cut.carrot.piece.sparse',
    },
    'potato.sticks': {
        stock: 'cut.potato.stock',
        face: 'cut.potato.stock.face',
        pieces: ['cut.potato.baton.peel', 'cut.potato.baton.plain'],
        sticks: Object.fromEntries(['thin', 'mid', 'thick'].map(width =>
            [width, [0, 1].map(index => `cut.potato.stick.${width}.${index}`)])),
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
    'potato.wedges': { ...preparedArt('potato.wedges', 'row', 34, 20, 15), stockInsetX: 20 },
    chicken: preparedArt('chicken', 'chunk', 28, 20, 14),
    'potato.dice': { ...preparedArt('potato.dice', 'row', 34, 17, 15), loose: true, dicePile: true, sparse: 'cut.potato.dice.piece.sparse' },
    cabbage: {
        ...preparedArt('cabbage', 'row', 34, 16, 15),
        loose: true, shreds: true, sparse: 'cut.cabbage.piece.sparse',
    },
    carrot: { ...preparedArt('carrot', 'row', 36, 16, 15), loose: true, dicePile: true, sparse: 'cut.carrot.piece.sparse' },
    'broth.carrot': preparedArt('carrot', 'slice', 30, 18, 15, 'broth.cut'),
    'mimosa.onion': preparedArt('onion', 'chunk', 24, 17, 18, 'mimosa.cut'),
    onion: {
        ...preparedArt('onion', 'row', 38, 17, 18),
        fixedPieceScale: true,
        bakedContact: true,
        boardPile: [
            { x: 76, y: 173, angle: -0.36 }, { x: 94, y: 178, angle: 0.31 },
            { x: 83, y: 184, angle: 0.08 },
        ],
    },
    'classic.meat': preparedArt('meat', 'chunk', 24, 23, 12, 'classic.cut'),
    'shashlik.meat': {
        ...preparedArt('meat', 'chunk', 24, 23, 12, 'classic.cut'),
        fixedPieceScale: true,
        boardPile: [
            { x: 47, y: 146, angle: -0.10 }, { x: 73, y: 145, angle: 0.13 },
            { x: 49, y: 172, angle: 0.09 }, { x: 75, y: 171, angle: -0.13 },
        ],
    },
    'shashlik.onion': {
        ...preparedArt('onion', 'row', 38, 17, 18, 'shashlik.cut'),
        fixedPieceScale: true,
        boardPile: [
            { x: 101, y: 177, angle: -0.11 }, { x: 118, y: 181, angle: 0.25 },
            { x: 103, y: 188, angle: 0.12 },
        ],
    },
    'pilaf.carrot': { ...preparedArt('carrot', 'row', 36, 16, 15, 'pilaf.cut'), loose: true },
    'burger.onion': preparedArt('onion', 'row', 38, 17, 18, 'burger.cut'),
    beet: {
        ...preparedArt('beet', 'row', 35, 17, 15),
        restingPieces: ['cut.beet.board.plain.0', 'cut.beet.board.plain.1', 'cut.beet.board.thick'],
        restingPile: [
            { x: 63, y: 180, angle: -0.14 }, { x: 70, y: 191, angle: 0.23 },
            { x: 104, y: 185, angle: -0.23 }, { x: 119, y: 193, angle: 0.15 },
        ],
    },
    meat: preparedArt('meat', 'chunk', 24, 23, 12),
    herbs: preparedArt('herbs', 'chunk', 30, 17, 11),
    cucumber: preparedArt('cucumber', 'slice', 33, 22, 18),
    mushroom: {
        ...preparedArt('mushroom', 'slice', 32, 24, 20),
        boardPile: [
            { x: 69, y: 181, angle: -0.19 }, { x: 91, y: 185, angle: 0.18 },
            { x: 73, y: 198, angle: 0.13 }, { x: 95, y: 201, angle: -0.12 },
        ],
    },
    glowcap: {
        ...preparedArt('glowcap.sliced', 'slice', 19, 24, 18),
        stock: 'cut.glowcap.stock', face: 'cut.glowcap.sliced.face',
        settledSlice: { frame: 'cut.glowcap.sliced.flat', w: 27, h: 16 },
    },
    baton: preparedArt('baton', 'slice', 35, 25, 20),
    bread: { ...preparedArt('bread', 'slice', 35, 25, 20), party: 'cut.bread.pair' },
    lemon: { ...preparedArt('lemon', 'slice', 34, 24, 19), face: 'cut.lemon.face' },
    apple: preparedArt('apple', 'slice', 34, 25, 20),
    'apple.filling': {
        ...naturalPieces('apple.filling', 4, 'apple.filling.cut'),
        stock: 'cut.apple.stock',
        boardPile: [
            { x: 65, y: 170, angle: -0.07 },
            { x: 90, y: 168, angle: 0.06 },
            { x: 77, y: 180, angle: -0.11 },
            { x: 104, y: 180, angle: 0.10 },
        ],
    },
};
