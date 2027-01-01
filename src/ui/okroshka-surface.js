const INGREDIENTS = ['potato', 'egg', 'cucumber', 'radish', 'sausage', 'dill', 'onion'];
export const OKROSHKA_LIP = [44, -49];
const CUT_COUNT = 13;
const DRY_RADIUS_X = 32;
const DRY_RADIUS_Y = 12;
const DRY_DEPTH = 34;
const COARSE_RADISH_SCALE = 1.65;
const PUDDLE_REGION = { x: 19, y: 74.5, w: 23, h: 5.5 };
const SPILL_WALL_REGION = { x: 0, y: 0, w: 96.5, h: 74.5 };
const PUDDLE_OFFSET = { x: -29, y: -5.5 };
const SOUP_CONTACT = { kvass: '#764920', kefir: '#d1be97' };
const SOUP_CENTER = { kvass: '#9b6b34', kefir: '#e9ddbd' };
const PIECES = makePieces();

function makePieces() {
    const pieces = [];
    let seed = 919;
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647;
    };
    for (let type = 0; type < INGREDIENTS.length; type++) {
        for (let index = 0; index < CUT_COUNT; index++) {
            const direction = random() * Math.PI * 2;
            const distance = Math.sqrt(random());
            pieces.push({
                type, index, x: Math.cos(direction) * distance, y: Math.sin(direction) * distance,
                depth: random(), turn: (random() - .5) * 1.15, scale: .58 + random() * .29,
            });
        }
    }
    return pieces.sort((first, second) => first.y - second.y);
}

function drawPiece(ctx, atlas, piece, x, y, stage) {
    const ingredient = INGREDIENTS[piece.type];
    const isCoarseRadish = stage === 'coarse' && ingredient === 'radish';
    const size = piece.scale * (isCoarseRadish ? COARSE_RADISH_SCALE : 1);
    const kind = stage === 'raw' && ingredient === 'potato' ? 'potato_raw' : ingredient;
    const frame = `thirteen.okroshka.piece.${kind}.${piece.index % 2}`;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(piece.turn);
    ctx.scale(size, size);
    atlas.draw(ctx, frame, 0, 0);
    ctx.restore();
}

function cutTravel(piece, addition) {
    const offset = piece.index / CUT_COUNT * .58;
    return (addition - offset) / .42;
}

export function okroshkaDrySurface(x, bottom) {
    return { x, y: bottom - DRY_DEPTH, radiusX: DRY_RADIUS_X, radiusY: DRY_RADIUS_Y };
}

function drawDryCuts(ctx, atlas, x, bottom, count, stage, addition) {
    const surface = okroshkaDrySurface(x, bottom);
    for (const piece of PIECES) {
        if (piece.type > count || (piece.type === count && cutTravel(piece, addition) < 1)) continue;
        const dx = surface.x + piece.x * surface.radiusX;
        const dy = surface.y + piece.y * surface.radiusY;
        drawPiece(ctx, atlas, piece, dx, dy, stage);
    }
}

export function drawOkroshkaCuts(ctx, atlas, x, bottom, count, stage, addition = 0) {
    atlas.draw(ctx, 'thirteen.okroshka.empty', x, bottom);
    drawDryCuts(ctx, atlas, x, bottom, count, stage, addition);
    atlas.draw(ctx, 'thirteen.okroshka.front', x, bottom);
}

function insideBowl(ctx, x, bottom, angle) {
    ctx.translate(x, bottom);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(-44, -49);
    ctx.bezierCurveTo(-44, -65, -24, -77, 0, -77);
    ctx.bezierCurveTo(24, -77, 44, -65, 44, -49);
    ctx.bezierCurveTo(44, -32, 24, -22, 0, -22);
    ctx.bezierCurveTo(-24, -22, -44, -32, -44, -49);
    ctx.clip();
    ctx.rotate(-angle);
    ctx.translate(-x, -bottom);
}

function surfaceSection(x, bottom, amount) {
    const span = Math.sqrt(amount);
    return { x, y: okroshkaSurface(bottom, amount), radiusX: 23 + span * 19.5, radiusY: 8 + span * 15 };
}

function drawLevelSurface(ctx, atlas, section, liquid, stage, cream, dilution) {
    const { x, y, radiusX, radiusY } = section;
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(x, y, radiusX, radiusY, 0, 0, 2 * Math.PI);
    ctx.clip();
    const contact = ctx.createLinearGradient(x, y - radiusY, x, y + radiusY);
    contact?.addColorStop(0, SOUP_CONTACT[liquid]);
    contact?.addColorStop(.38, SOUP_CENTER[liquid]);
    contact?.addColorStop(1, SOUP_CENTER[liquid]);
    ctx.fillStyle = contact ?? SOUP_CENTER[liquid];
    ctx.fillRect(x - radiusX, y - radiusY, 2 * radiusX, 2 * radiusY);
    ctx.imageSmoothingEnabled = true;
    drawSurface(ctx, atlas, { ...section, radiusX: radiusX * 1.13, radiusY: radiusY * 1.12 },
        liquid, stage, cream, dilution);
    ctx.restore();
}

function drawPouringSurface(ctx, atlas, section, bottom, amount, angle, liquid, stage, cream, dilution) {
    const [rimX, rimY] = OKROSHKA_LIP;
    const lipX = section.x + rimX * Math.cos(angle) - rimY * Math.sin(angle);
    const lipY = bottom + rimX * Math.sin(angle) + rimY * Math.cos(angle);
    const spill = Math.min(1, angle / .43);
    const span = Math.sqrt(amount);
    const width = 8 + span * 71;
    const depth = 1 + span * 15;
    const right = section.x + section.radiusX + (lipX - section.x - section.radiusX) * spill;
    const left = right - (2 * section.radiusX * (1 - spill) + width * spill);
    const level = section.y + (lipY - section.y) * spill;
    const back = level - (section.radiusY * (1 - spill) + depth * spill);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(left, level);
    ctx.bezierCurveTo(left + width * .12, back, right - width * .22, back - depth * .17, right + .6, level + .7);
    ctx.bezierCurveTo(right + depth * .19, level + depth * .63, right - depth * .15,
        level + section.radiusY, right - depth, level + section.radiusY);
    ctx.lineTo(left + depth, level + section.radiusY);
    ctx.quadraticCurveTo(left - depth * .12, level + section.radiusY * .61, left, level);
    ctx.closePath();
    ctx.clip();
    ctx.fillStyle = SOUP_CONTACT[liquid];
    ctx.fillRect(left, back - depth, right - left + 1, level + section.radiusY - back + depth);
    ctx.imageSmoothingEnabled = true;
    drawSurface(ctx, atlas, { x: (left + right) / 2, y: level + 2,
        radiusX: (right - left) * .68, radiusY: section.radiusY + 6 }, liquid, stage, cream, dilution);
    ctx.restore();
}

export function okroshkaSurface(bottom, amount) {
    return bottom - 29 - 18 * amount;
}

function drawSurface(ctx, atlas, section, liquid, stage, cream, dilution) {
    const { x, y, radiusX, radiusY } = section;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radiusX / 45, radiusY / 21);
    const base = `thirteen.okroshka.surface.${liquid}`;
    const texture = stage === 'golden' ? '' : `.${stage}`;
    const blend = liquid === 'kvass' ? cream : dilution;
    if (blend < 1) atlas.draw(ctx, base + texture, 0, 0);
    if (blend > 0) {
        ctx.globalAlpha *= blend;
        atlas.draw(ctx, `${base}.${liquid === 'kvass' ? 'cream' : 'water'}${texture}`, 0, 0);
    }
    ctx.restore();
}

export const KEFIR_LEVEL = .72;

export function drawOkroshkaPuddle(ctx, atlas, x, bottom, liquid) {
    atlas.drawRegion(ctx, `thirteen.okroshka.spill.${liquid}`, PUDDLE_REGION,
        x + PUDDLE_OFFSET.x, bottom + PUDDLE_OFFSET.y);
}

export function drawOkroshkaBowl(ctx, atlas, x, bottom, liquid, stage, amount,
    { angle = 0, withDryCuts = false, overflow = false, spillOnTable = true, cream = 0,
        dilution = 1 } = {}) {
    ctx.save();
    ctx.translate(x, bottom);
    ctx.rotate(angle);
    if (angle) ctx.imageSmoothingEnabled = true;
    atlas.draw(ctx, 'thirteen.okroshka.empty', 0, 0);
    ctx.restore();
    const section = surfaceSection(x, bottom, amount);
    ctx.save();
    insideBowl(ctx, x, bottom, angle);
    if (withDryCuts && amount < .5) drawDryCuts(ctx, atlas, x, bottom, INGREDIENTS.length, stage, 0);
    if (amount > 0) {
        if (withDryCuts) ctx.globalAlpha *= Math.min(1, amount * 2);
        const pouring = Math.min(1, angle / .30);
        if (pouring < 1) {
            ctx.save();
            ctx.globalAlpha *= 1 - pouring;
            drawLevelSurface(ctx, atlas, section, liquid, stage, cream, dilution);
            ctx.restore();
        }
        if (pouring > 0) {
            ctx.globalAlpha *= pouring;
            drawPouringSurface(ctx, atlas, section, bottom, amount, angle, liquid, stage, cream, dilution);
        }
    }
    ctx.restore();
    ctx.save();
    ctx.translate(x, bottom);
    ctx.rotate(angle);
    if (angle) ctx.imageSmoothingEnabled = true;
    atlas.draw(ctx, 'thirteen.okroshka.front', 0, 0);
    if (overflow) {
        const spill = `thirteen.okroshka.spill.${liquid}`;
        if (spillOnTable) atlas.draw(ctx, spill, 0, 0);
        else atlas.drawRegion(ctx, spill, SPILL_WALL_REGION, -48, -80);
    }
    ctx.restore();
    return section.y;
}

export function drawOkroshkaFallingCuts(ctx, atlas, type, mouth, landing, progress, stage, count = CUT_COUNT) {
    const fromSaucer = count === CUT_COUNT;
    const radiusX = fromSaucer ? DRY_RADIUS_X : 11;
    const radiusY = fromSaucer ? DRY_RADIUS_Y : 2;
    for (const piece of PIECES) {
        if (piece.type !== type || piece.index >= count) continue;
        const fall = cutTravel(piece, progress);
        if (fall >= 1) continue;
        if (fall <= 0) {
            if (fromSaucer) drawPiece(ctx, atlas, piece, mouth.x - 6 + piece.x * 7, mouth.y + piece.y * 3, stage);
            continue;
        }
        const targetX = landing.x + piece.x * radiusX;
        const targetY = landing.y + piece.y * radiusY;
        const scatter = fromSaucer ? 0 : piece.x * 11 * Math.sin(Math.PI * fall);
        const x = mouth.x + (targetX - mouth.x) * fall + scatter;
        const y = mouth.y + (targetY - mouth.y) * fall ** (fromSaucer ? 1.7 : 1.25 + .8 * piece.depth);
        drawPiece(ctx, atlas, piece, x, y, stage);
    }
}
