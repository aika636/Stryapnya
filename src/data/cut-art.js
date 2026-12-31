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

const ROLL_ROWS = { columns: 4, x: 54, y: 170, gapX: 26, gapY: 19 };
const rollPile = Array.from({ length: 8 }, (_, index) => ({
    x: ROLL_ROWS.x + index % ROLL_ROWS.columns * ROLL_ROWS.gapX,
    y: ROLL_ROWS.y + Math.floor(index / ROLL_ROWS.columns) * ROLL_ROWS.gapY,
    angle: 0,
}));

function rollArt(stock) {
    return { ...preparedArt(stock, 'roll', 22, 18, 19), fixedPieceScale: true, boardPile: rollPile };
}

export const CUT_ART = {
    herring: naturalPieces('herring', 5, 'herring.cut'),
    orange: naturalPieces('orange', 4, 'orange.rounds'),
    'tomato.dice': { ...naturalPieces('tomato.dice', 4, 'tacos.tomato'), pileScale: 1.15 },
    taco_beef: naturalPieces('taco_beef', 6, 'tacos.minced'),
    asparagus: {
        ...naturalPieces('asparagus', 4, 'cut.asparagus.party'),
        pileScale: 2,
        boardPile: [
            { x: 107, y: 149, angle: -0.1 }, { x: 135, y: 151, angle: 0.1 },
            { x: 113, y: 170, angle: 0.11 }, { x: 138, y: 174, angle: -0.12 },
        ],
    },
    sushi_roll: rollArt('sushi_roll'),
    'sushi_roll.salmon': rollArt('sushi_roll.salmon'),
    rolls_cucumber: {
        ...preparedArt('rolls_cucumber', 'slice', 33, 22, 18),
        pileScale: 1.22,
        boardPile: [
            { x: 65, y: 174, angle: -0.21 }, { x: 101, y: 175, angle: 0.13 },
            { x: 82, y: 185, angle: -0.14 }, { x: 114, y: 188, angle: 0.16 },
        ],
    },
    salmon: preparedArt('salmon', 'slice', 30, 20, 17),
    avocado: { ...preparedArt('avocado', 'row', 30, 15, 17), pileScale: 1.46 },
    caesar_chicken: {
        ...preparedArt('caesar_chicken', 'slice', 30, 19, 17),
        tip: 'cut.caesar_chicken.piece.tip',
        pileScale: 1.11,
        boardPile: [
            { x: 45, y: 145, angle: -0.18 }, { x: 66, y: 151, angle: 0.13 },
            { x: 45, y: 163, angle: -0.12 }, { x: 67, y: 168, angle: 0.18 },
        ],
    },
    romaine: {
        ...preparedArt('romaine', 'chunk', 27, 21, 17),
        keepStockShape: true,
        fixedPieceScale: true,
        pileScale: 1.38,
        boardPile: [
            { x: 73, y: 192, angle: -0.22 }, { x: 98, y: 174, angle: 0.21 },
            { x: 111, y: 192, angle: -0.09 }, { x: 137, y: 180, angle: 0.25 },
        ],
    },
    cherry_tomato: {
        ...preparedArt('cherry_tomato', 'slice', 24, 18, 14),
        pileScale: 1.13,
        boardPile: [
            { x: 65, y: 174, angle: -0.17 }, { x: 94, y: 170, angle: 0.12 },
            { x: 82, y: 190, angle: 0.06 },
        ],
    },
    pepperoni: preparedArt('pepperoni', 'slice', 31, 22, 16),
    boiled_egg: {
        ...preparedArt('boiled_egg', 'row', 30, 18, 15),
        loose: true, sparse: 'cut.boiled_egg.piece.sparse', pileScale: 1.14,
    },
    'boiled_egg.slices': { ...preparedArt('egg', 'slice', 29, 19, 13, 'sprat.cut'), party: 'sprat.egg' },
    'boiled_egg.slices.gray': { ...preparedArt('egg', 'slice', 29, 19, 13, 'sprat.gray.cut'), party: 'sprat.egg.gray' },
    bologna: { ...preparedArt('bologna', 'row', 33, 17, 15), loose: true, dicePile: true, sparse: 'cut.bologna.piece.sparse' },
    okroshka_sausage: {
        ...preparedArt('sausage', 'row', 27, 16, 11, 'thirteen.cut'),
        party: 'thirteen.okroshka.cut_sausage',
        sparse: 'thirteen.cut.sausage.piece.thin',
        fixedPieceScale: true,
        bakedContact: true,
        pileScale: 1.51,
        boardPile: [
            { x: 65, y: 166, angle: -0.18 }, { x: 94, y: 163, angle: 0.19 }, { x: 121, y: 166, angle: 0.08 },
            { x: 71, y: 182, angle: 0.22 }, { x: 101, y: 187, angle: -0.13 }, { x: 129, y: 188, angle: -0.19 },
        ],
    },
    'bell_pepper.sticks': {
        ...preparedArt('bell_pepper', 'row', 37, 18, 12, 'wok.cut'),
        loose: true, shreds: true, sparse: 'wok.cut.bell_pepper.piece.sparse', pileScale: 1.17,
    },
    'carrot.sticks': {
        ...preparedArt('carrot', 'row', 37, 18, 12, 'wok.cut'),
        loose: true, shreds: true, sparse: 'wok.cut.carrot.piece.sparse', pileScale: 1.10,
    },
    'potato.sticks': {
        stock: 'cut.potato.stock',
        face: 'cut.potato.stock.face',
        pileScale: 0.90,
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
        pileScale: 1.60,
    },
    'potato.wedges': { ...preparedArt('potato.wedges', 'row', 34, 20, 15), stockInsetX: 20 },
    chicken: preparedArt('chicken', 'chunk', 28, 20, 14),
    'potato.dice': {
        ...preparedArt('potato.dice', 'row', 34, 17, 15),
        loose: true, dicePile: true, sparse: 'cut.potato.dice.piece.sparse', pileScale: 1.22,
    },
    cabbage: {
        ...preparedArt('cabbage', 'row', 34, 16, 15),
        loose: true, shreds: true, sparse: 'cut.cabbage.piece.sparse', pileScale: 1.42,
    },
    carrot: {
        ...preparedArt('carrot', 'row', 36, 16, 15),
        loose: true, dicePile: true, sparse: 'cut.carrot.piece.sparse', pileScale: 1.78,
    },
    'broth.carrot': {
        ...preparedArt('carrot', 'slice', 30, 25, 15, 'broth.cut'),
        keepStockShape: true,
        fixedPieceScale: true,
        pileScale: 0.83,
        slideBelow: true,
        boardPile: [
            { x: 55, y: 165, angle: -0.28 }, { x: 79, y: 170, angle: 0.13 },
            { x: 102, y: 165, angle: -0.14 }, { x: 127, y: 170, angle: 0.24 },
        ],
        extraPieces: [
            { x: 63, y: 183, angle: 0.25, scale: 0.83 },
            { x: 90, y: 185, angle: -0.18, scale: 0.83 },
            { x: 113, y: 183, angle: 0.16, scale: 0.83 },
            { x: 139, y: 187, angle: -0.15, scale: 0.83 },
        ],
    },
    'mimosa.onion': { ...preparedArt('onion', 'chunk', 29, 22, 18, 'mimosa.cut'), pileScale: 1.09 },
    onion: {
        ...preparedArt('onion', 'row', 38, 17, 18),
        fixedPieceScale: true,
        bakedContact: true,
        pileScale: 1.37,
        boardPile: [
            { x: 57, y: 173, angle: -0.36 }, { x: 107, y: 174, angle: 0.31 },
            { x: 78, y: 188, angle: 0.08 },
        ],
    },
    'pilaf.meat': {
        ...preparedArt('meat', 'chunk', 24, 23, 12, 'classic.cut'),
        fixedPieceScale: true,
        pileScale: 1.26,
        extraPieces: {
            1: { x: 83, y: 143, angle: 0.22, scale: 0.94 },
            2: { x: 60, y: 158, angle: -0.10, scale: 0.90 },
        },
        boardPile: [
            { x: 46, y: 135, angle: -0.08 }, { x: 72, y: 135, angle: 0.11 },
            { x: 48, y: 155, angle: 0.08 }, { x: 75, y: 154, angle: -0.13 },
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
        pileScale: 1.65,
        fixedPieceScale: true,
        boardPile: [
            { x: 104, y: 184, angle: -0.11 }, { x: 128, y: 174, angle: 0.25 },
            { x: 148, y: 192, angle: 0.12 },
        ],
    },
    'pilaf.carrot': { ...preparedArt('carrot', 'row', 36, 16, 15, 'pilaf.cut'), loose: true },
    'burger.onion': { ...preparedArt('onion', 'row', 39, 20, 18, 'burger.cut'), pileScale: 1.12 },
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
    cucumber: { ...preparedArt('cucumber', 'slice', 33, 22, 18), face: 'cut.cucumber.face' },
    mushroom: {
        ...preparedArt('mushroom', 'slice', 32, 24, 20),
        boardPile: [
            { x: 69, y: 181, angle: -0.19 }, { x: 91, y: 185, angle: 0.18 },
            { x: 73, y: 198, angle: 0.13 }, { x: 95, y: 201, angle: -0.12 },
        ],
    },
    glowcap: {
        stock: 'cut.glowcap.stock',
        party: 'cut.glowcap.sliced.party',
        keepStockShape: true,
        pileScale: 1.36,
        piecesInOrder: [
            'cut.glowcap.sliced.piece.plain.0', 'cut.glowcap.sliced.piece.plain.1',
            'cut.glowcap.sliced.piece.thick', 'cut.glowcap.sliced.flat',
        ],
        boardPile: [
            { x: 72, y: 177, angle: -0.18 }, { x: 93, y: 175, angle: 0.12 },
            { x: 109, y: 181, angle: -0.17 }, { x: 88, y: 188, angle: 0.10 },
        ],
    },
    baton: preparedArt('baton', 'slice', 35, 25, 20),
    bread: { ...preparedArt('bread', 'slice', 35, 25, 20), party: 'cut.bread.pair', pileScale: 1.13 },
    lemon: { ...preparedArt('lemon', 'slice', 34, 24, 19), face: 'cut.lemon.face' },
    apple: preparedArt('apple', 'slice', 34, 25, 20),
    'apple.filling': {
        ...naturalPieces('apple.filling', 4, 'apple.filling.cut'),
        stock: 'cut.apple.stock',
        pileScale: 1.80,
        boardPile: [
            { x: 65, y: 169, angle: -0.07 },
            { x: 91, y: 165, angle: 0.06 },
            { x: 77, y: 185, angle: -0.11 },
            { x: 103, y: 181, angle: 0.10 },
        ],
    },
};
