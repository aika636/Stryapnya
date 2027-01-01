import { CAESAR_LOAD_SEC, MIX_BOWL } from '../core/mix.js?v=0.13.0';

export const CAESAR_SERVING_SCALE = 1.27;
export const CAESAR_BOWL = { x: MIX_BOWL.x, y: 174, surfaceY: 169, markX: 171 };
const DRESSING_RADIUS_PX = 19;
const ADDITION_STAGGER_SEC = .14;
const ADDITION_SEC = CAESAR_LOAD_SEC - ADDITION_STAGGER_SEC;
const LIFT_END = .32;
const SLIDE_START = .18;
const SAUCER_FOOD_Y = -2;
const SAUCER_LIP_SHARE = .30;
const LAND = .67;
const SOURCE_PLATE = { x: -18, y: -9, w: 36, h: 18 };
const CHEESE_PLATE = { x: -13, y: -7, w: 26, h: 14 };
const BOWL_RIM = { radiusX: 40, radiusY: 18, centerAbove: 7, topAbove: 32 };
const PROTEIN_SOURCE = { x: 54, y: 199 };
const CROUTON_SOURCE = { x: 126, y: 199 };
const PARMESAN_SOURCE = { x: 88, y: 200, plate: CHEESE_PLATE };

const CHICKEN = [
    [-20, -8, -.28], [4, -10, -.45], [19, 3, .40], [-8, 8, -.35],
];
const SHRIMP = [
    [-20, -8, -.48], [16, -6, .39], [0, 7, .30],
];
const CROUTONS = [
    [-13, -16, -.32], [13, -15, .31], [-29, -3, .31], [1, -3, -.14],
    [28, -5, .47], [-21, 5, -.43], [24, 5, -.32], [9, 8, .18],
];
const CHERRIES = [
    [-3, -17, -.28], [26, -4, .42], [-27, 4, -.22],
];
const PARMESAN = [
    [6, -19, -.22], [-19, -10, .45], [18, -2, -.51],
    [-13, 0, -.20], [3, 10, .64], [-25, 7, .30],
];
const LEAVES = [
    [-25, -7, -.52, 30], [-10, -13, .13, 31], [7, -14, -.42, 29], [24, -8, .34, 28],
    [-26, 0, .28, 28], [-16, -4, -.31, 31], [0, -7, .47, 31], [15, -5, -.56, 32], [26, 0, -.04, 25],
    [-24, 6, -.22, 30], [-9, 5, .40, 35], [7, 3, -.24, 27], [22, 6, .44, 31],
    [-15, 11, -.45, 28], [0, 10, .23, 31], [15, 11, -.39, 27],
    [-11, -11, .33, 22], [8, -14, 1.03, 23], [-2, 0, -.54, 18], [15, 7, .54, 17],
];
const PROTEIN_PILE = [[-4, -3], [4, -2], [4, 3], [-3, 2]];
const CROUTON_PILE = [[-6, -4], [1, -6], [7, -3], [-2, 0], [3, 0], [-8, 2], [7, 2], [0, 4]];
const CHERRY_PILE = [[-18, -5], [7, -10], [19, 3]];
const PARMESAN_PILE = [[-4, -1], [1, -3], [4, -1], [-3, 2], [1, 2], [4, 3]];

const CHICKEN_FILTER = {
    pale: 'saturate(.54) hue-rotate(-18deg) brightness(1.09)',
    overdone: 'brightness(.78) saturate(1.03)',
    burnt: 'brightness(.51) saturate(.8)',
};
const SHRIMP_FILTER = {
    pale: 'saturate(.55) brightness(1.05)',
    overdone: 'brightness(.82)',
    burnt: 'brightness(.60) saturate(.72)',
};
const clamp = value => Math.max(0, Math.min(1, value));
const lerp = (from, to, amount) => from + (to - from) * amount;

export function caesarLoading(state, reduce = false, age = 0) {
    return !reduce && (state.caesarAge ?? CAESAR_LOAD_SEC) + age < CAESAR_LOAD_SEC;
}

function heat(tags, product) {
    return ['pale', 'overdone', 'burnt'].find(stage => tags.includes(`${product}_${stage}`)) ?? 'golden';
}

export function caesarChickenFilter(tags = []) {
    return CHICKEN_FILTER[heat(tags, 'caesar_chicken')];
}

function dressingLevel(tags, amount) {
    if (tags.includes('dose_caesar_dressing_low')) return 'dry';
    if (['high', 'overflow'].some(level => tags.includes(`dose_caesar_dressing_${level}`))) return 'wet';
    if (amount === 0) return 'dry';
    return 'dressed';
}

function pieceGroup(layout, pile, frame, width, pileOffset, progress, filter) {
    return layout.map(([x, y, angle], index) => {
        const [pileX, pileY] = pile[index];
        const move = progress + Math.sin(Math.PI * progress) * (index % 2 ? .14 : -.14);
        return {
            frame: `caesar.piece.${frame(index)}`, width, filter,
            x: lerp(pileOffset + pileX, x, move),
            y: lerp(pileY, y, move),
            angle: angle * lerp(.28, 1, move) + Math.sin(Math.PI * move) * (index % 2 ? .28 : -.28),
        };
    });
}

function saladGroups(ingredients, tags, progress) {
    const shrimp = ingredients.includes('shrimp');
    const proteinHeat = heat(tags, shrimp ? 'caesar_shrimp' : 'caesar_chicken');
    const protein = shrimp
        ? pieceGroup(SHRIMP, PROTEIN_PILE, () => 'shrimp', 13, -11, progress, SHRIMP_FILTER[proteinHeat])
        : pieceGroup(CHICKEN, PROTEIN_PILE, index => `chicken.${index}`, 18, -11, progress, CHICKEN_FILTER[proteinHeat]);
    const toast = heat(tags, 'croutons');
    const croutons = pieceGroup(CROUTONS, CROUTON_PILE, index => `cube.${toast}.${index % 2}`, 9, 11, progress);
    const cherries = ingredients.includes('cherry_tomato')
        ? pieceGroup(CHERRIES, CHERRY_PILE, index => `cherry.${index % 2}`, 11, 0, progress) : [];
    const parmesan = ingredients.includes('parmesan')
        ? pieceGroup(PARMESAN, PARMESAN_PILE, index => `parmesan.${index % 3}`, 10, 4, progress) : [];
    return { protein, croutons, cherries, parmesan };
}

function drawPiece(ctx, atlas, piece, x, y) {
    const size = atlas.frameSize(piece.frame);
    if (!size) return;
    const width = piece.width;
    const height = width * size.height / size.width;
    ctx.save();
    ctx.translate(x + piece.x, y + piece.y);
    ctx.rotate(piece.angle);
    if (piece.filter) ctx.filter = piece.filter;
    if (piece.mirror) ctx.scale(-1, 1);
    atlas.drawFrameBox(ctx, piece.frame, { x: -width / 2, y: -height / 2, w: width, h: height });
    ctx.restore();
}

function leaves(progress, dressing) {
    const wet = dressing === 'wet';
    const coating = dressing === 'dry' ? 0 : progress;
    return LEAVES.map(([dx, dy, angle, width], index) => {
        const folded = Math.sin(Math.PI * progress) * (index % 2 ? 1 : -1);
        const coated = coating > (index % 5 + 1) / 6;
        const frame = `caesar.piece.leaf.${index % 4}${coated ? (wet ? '.wet' : '.dressed') : ''}`;
        return {
            frame,
            x: dx * (1 - progress * .07) + folded * 4,
            y: dy - progress * 2 + folded * 3,
            angle: angle + progress * (index % 2 ? .50 : -.37),
            width: width * (1 - progress * (index % 3 ? .24 : .10)),
            mirror: index % 2 === 0,
        };
    });
}

function drawDressing(ctx, atlas, x, y, amount) {
    if (!(amount > 0)) return;
    const radius = Math.max(1, Math.round(DRESSING_RADIUS_PX * Math.min(1, amount)));
    ctx.save();
    ctx.beginPath();
    ctx.rect(x - radius, y - DRESSING_RADIUS_PX, radius * 2, DRESSING_RADIUS_PX * 2);
    ctx.clip();
    atlas.draw(ctx, 'dose.caesar.dressing_on_leaves', x, y);
    if (amount > 1.15) atlas.draw(ctx, 'dose.caesar.dressing_on_leaves', x + 7, y + 4);
    ctx.restore();
}

function insideRim(ctx, x, y, draw) {
    const { radiusX, radiusY, centerAbove, topAbove } = BOWL_RIM;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y - centerAbove, radiusX, radiusY, 0, 0, Math.PI);
    ctx.lineTo(x - radiusX, y - topAbove);
    ctx.lineTo(x + radiusX, y - topAbove);
    ctx.closePath();
    ctx.clip();
    draw();
    ctx.restore();
}

function drawBowlBack(ctx, atlas, x, y) {
    atlas.draw(ctx, 'serve.caesar_bowl', x, y);
}

function drawBowlFront(ctx, atlas, x, y) {
    atlas.draw(ctx, 'serve.caesar_bowl.front', x, y);
}

function drawPieces(ctx, atlas, pieces, x, y) {
    for (const piece of pieces.toSorted((first, second) => first.y - second.y)) {
        drawPiece(ctx, atlas, piece, x, y);
    }
}

export function drawCaesarGreens(ctx, atlas, cherry, dressing) {
    const { x, y } = CAESAR_BOWL;
    drawBowlBack(ctx, atlas, x, y);
    insideRim(ctx, x, y, () => drawPieces(ctx, atlas, leaves(0, 'dry'), x, y));
    drawDressing(ctx, atlas, x, y, dressing);
    const { cherries } = saladGroups(cherry ? ['cherry_tomato'] : [], [], 0);
    insideRim(ctx, x, y, () => drawPieces(ctx, atlas, cherries, x, y));
    drawBowlFront(ctx, atlas, x, y);
}

function drawAddition(ctx, atlas, pieces, source, bowl, age, duration) {
    const plate = source.plate ?? SOURCE_PLATE;
    const progress = clamp(age / duration);
    const travel = clamp(progress / LIFT_END);
    const fall = clamp((progress - LIFT_END) / (LAND - LIFT_END));
    const reach = Math.min(travel, 1 - clamp((progress - LAND) / (1 - LAND)));
    const side = Math.sign(source.x - bowl.x);
    const to = { x: bowl.x + side * 20, y: bowl.y - 26 };
    const x = lerp(source.x, to.x, reach);
    const y = lerp(source.y, to.y, reach);
    const tilt = -side * reach;
    const pileX = pieces.reduce((sum, piece) => sum + piece.x, 0) / pieces.length;
    const lip = -side * plate.w * SAUCER_LIP_SHARE;
    const slide = clamp((progress - SLIDE_START) / (LIFT_END - SLIDE_START));
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(tilt);
    atlas.drawFrameBox(ctx, 'serve.plate', plate);
    if (!fall) drawPieces(ctx, atlas, pieces, lip * slide - pileX, SAUCER_FOOD_Y);
    ctx.restore();
    if (!fall) return;
    const lipX = x + lip * Math.cos(tilt) - SAUCER_FOOD_Y * Math.sin(tilt);
    const lipY = y + lip * Math.sin(tilt) + SAUCER_FOOD_Y * Math.cos(tilt);
    ctx.save();
    ctx.translate(lerp(lipX, bowl.x, fall), lerp(lipY, bowl.y, fall ** 2));
    ctx.rotate(tilt * (1 - fall));
    drawPieces(ctx, atlas, pieces, -pileX * (1 - fall), 0);
    ctx.restore();
}

export function drawCaesarMix(ctx, atlas, state, ingredients = [], progress, age) {
    const { x, y } = CAESAR_BOWL;
    const tags = state.caesarTags ?? [];
    const dressing = dressingLevel(tags, state.dressingAmount);
    const { protein, croutons, cherries, parmesan } = saladGroups(ingredients, tags, progress);
    drawBowlBack(ctx, atlas, x, y);
    insideRim(ctx, x, y, () => drawPieces(ctx, atlas, leaves(progress, dressing), x, y));
    const amount = state.dressingAmount ?? 1;
    drawDressing(ctx, atlas, x, y, dressing === 'wet' ? amount : amount * (1 - progress));
    const additions = [
        [protein, PROTEIN_SOURCE, age, ADDITION_SEC],
        [croutons, CROUTON_SOURCE, age - ADDITION_STAGGER_SEC, ADDITION_SEC],
        [parmesan, PARMESAN_SOURCE, age - ADDITION_STAGGER_SEC * 2, ADDITION_SEC - ADDITION_STAGGER_SEC],
    ].filter(([pieces]) => pieces.length);
    const settled = additions.filter(([, , elapsed, duration]) => elapsed >= duration);
    const loading = additions.filter(([, , elapsed, duration]) => elapsed < duration);
    insideRim(ctx, x, y, () =>
        drawPieces(ctx, atlas, [...cherries, ...settled.flatMap(([pieces]) => pieces)], x, y));
    drawBowlFront(ctx, atlas, x, y);
    for (const [pieces, source, elapsed, duration] of loading) {
        drawAddition(ctx, atlas, pieces, source, CAESAR_BOWL, elapsed, duration);
    }
}

export function caesarPlateLayers(atlas, portion, ingredients = []) {
    const tags = portion.tags ?? [];
    const dressing = dressingLevel(tags, portion.dressingAmount);
    const progress = clamp(portion.caesarMixed ?? 1);
    const amount = portion.dressingAmount ?? (dressing === 'wet' ? 1.25 : 1);
    const groups = saladGroups(ingredients, tags, progress);
    const asLayer = piece => ({
        // Начинаем с переднего края миски. Кусок целиком входит в один черпак.
        layer: piece.y >= 5 ? 0 : Number(piece.y < -5) + 1,
        draw(ctx, x, y) {
            insideRim(ctx, x, y, () => drawPiece(ctx, atlas, piece, x, y));
        },
    });
    const leafLayers = leaves(progress, dressing).toSorted((first, second) => first.y - second.y).map(asLayer);
    const dressingLayer = { layer: 1, draw: (ctx, x, y) =>
        drawDressing(ctx, atlas, x, y, dressing === 'wet' ? amount : amount * (1 - progress)) };
    const toppings = Object.values(groups).flat().sort((first, second) => first.y - second.y).map(piece => asLayer(piece));
    return [...leafLayers, dressingLayer, ...toppings];
}

export function drawCaesarPlate(ctx, atlas, x, y, portion, ingredients = [], foodOnly = false) {
    if (!foodOnly) drawBowlBack(ctx, atlas, x, y);
    if (portion) {
        for (const { draw } of caesarPlateLayers(atlas, portion, ingredients)) draw(ctx, x, y);
    }
    if (!foodOnly) drawBowlFront(ctx, atlas, x, y);
}
