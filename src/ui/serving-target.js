import { PLATE, PLATE_LAYOUTS, tableSetting } from '../data/plate-layouts.js?v=0.13.0';
import { acceptsPortion } from '../core/verbs/assemble.js?v=0.13.0';
import { tableTarget } from './serving-carry.js?v=0.13.0';
import { frameContains } from './drop-area.js?v=0.13.0';
import { okroshkaDrySurface } from './okroshka-surface.js?v=0.13.0';

// Доли видимого кадра: центр и полуоси поверхности, на которую кладут продукт.
const PLATE_WELL = [.5, .52, .39, .33];
const BOWL_WELL = [.5, .47, .39, .25];
const BROTH_SURFACE = [.5, .41, .42, .24];
const DRY_BROTH_SURFACE = [.51, .65, .25, .085];
const PORRIDGE_SURFACE = [.5, .42, .42, .24];
const DRY_PORRIDGE_SURFACE = [.5, .48, .30, .125];
const MOON_PORRIDGE_SURFACE = [.5, .42, .41, .25];
const POPCORN_POT_BOTTOM = [.5, .52, .23, .08];
const POPCORN_POT_OPENING = [.5, .31, .29, .20];
const OKROSHKA_GARNISH_SPAN = { width: .80, depth: .64 };
const GLOWCAP_BOWL_WELL = [.5, .36, .40, .25];
const CUP_WELL = [.43, .22, .31, .12];
const FOOD_TOP = [.5, .24, .38, .14];
// Доли кадра с уже выложенной едой. У печенья, шарлотки и гренок в кадр входит тарелка.
const TOPPING_SURFACES = [
    [/^cupcakes_/, /^transfer\.(?:serving\.cupcakes\.)?plated\.cupcakes\./, [.5, .37, .42, .34, 'cream']],
    [/^doughnuts_/, /^transfer\.plated\.doughnuts\./, [.49, .47, .39, .36]],
    [/^cookies_iced$/, /^(?:serving\..*\.)?plated\.cookie_/, [.49, .45, .26, .24]],
    [/^charlotte_dusted$/, /^(?:serving\..*\.)?plated\.charlotte\./, [.51, .42, .23, .24, 'slice']],
    [/^sprat_(?:spread|top|build_)/, /^sprat\.(?:plate\.toast|spread|top)\./, [.5, .54, .32, .33]],
    [/^wedges_seasoning$/, /^wedges_seasoning\.plain$/, [.5, .36, .26, .19]],
    [/^pasta$/, /^plated\.pasta\.base\./, [.5, .37, .39, .25]],
    [/^carbonara_/, /^transfer\.plated\.carbonara\./, [.5, .37, .38, .25]],
];
const CREAM_CORNERS = [[0, -.99], [.47, -.49], [.74, -.10], [1, .36], [.86, .72],
    [.46, .83], [.18, .74], [0, .49], [-.18, .75], [-.49, .85], [-.87, .73], [-1, .32],
    [-.72, -.10], [-.47, -.49]];
const BOARD_TOP = [.5, .44, .39, .30, 'board'];
const CONTOUR_COLOR = '#fff4d5';
const CONTOUR_EDGE = '#51382c';
const STROKE_RADIUS_PX = 1.15;
const PERIMETER_SAMPLES = 32;
const EDGE_STEPS = 8;
const CURVE_STEPS = 12;
const CURVE_TANGENT = 1 / 6;
const HERRING_SURFACE_LEVELS = [.43, .43, .42, .42, .42, .40, .40, .39];
const MIMOSA_SURFACE_LEVELS = [.36, .40, .38, .36, .34, .33, .32];
const ANGLED_CORNERS = [[-1, .02], [.49, -1], [1, -.08], [-.46, 1]];

export function nextServingPortion(state, selected) {
    if (state.phase !== 'plating') return -1;
    const available = (_, index) => acceptsPortion(state, index);
    const chosen = state.portions.findIndex((portion, index) => portion === selected && available(portion, index));
    return chosen < 0 ? state.portions.findIndex(available) : chosen;
}

function contourCorners({ x, y, radiusX, radiusY, shape }) {
    const corners = { angled: ANGLED_CORNERS, slice: ANGLED_CORNERS, cream: CREAM_CORNERS }[shape];
    if (corners) return corners.map(([across, down]) => ({ x: x + across * radiusX, y: y + down * radiusY }));
    return [
        { x: x - radiusX * .84, y: y - radiusY }, { x: x + radiusX * .84, y: y - radiusY },
        { x: x + radiusX, y: y + radiusY }, { x: x - radiusX, y: y + radiusY },
    ];
}

function contourCurves(corners) {
    const point = index => corners[(index + corners.length) % corners.length];
    return corners.map((from, index) => {
        const before = point(index - 1);
        const to = point(index + 1);
        const after = point(index + 2);
        const first = { x: from.x + (to.x - before.x) * CURVE_TANGENT,
            y: from.y + (to.y - before.y) * CURVE_TANGENT };
        const second = { x: to.x - (after.x - from.x) * CURVE_TANGENT,
            y: to.y - (after.y - from.y) * CURVE_TANGENT };
        return { from, first, second, to };
    });
}

function curvePoint({ from, first, second, to }, t) {
    const rest = 1 - t;
    const coordinate = axis => rest ** 3 * from[axis] + 3 * rest ** 2 * t * first[axis] +
        3 * rest * t ** 2 * second[axis] + t ** 3 * to[axis];
    return { x: coordinate('x'), y: coordinate('y') };
}

const curvedContour = shape => shape === 'cream' || shape === 'slice';

export function servingTargetPerimeter(guide) {
    const { x, y, radiusX, radiusY, shape } = guide;
    if (shape) {
        const corners = contourCorners(guide);
        if (curvedContour(shape)) return contourCurves(corners).flatMap(curve =>
            Array.from({ length: CURVE_STEPS }, (_, step) => curvePoint(curve, step / CURVE_STEPS)));
        return corners.flatMap((from, index) => {
            const to = corners[(index + 1) % corners.length];
            return Array.from({ length: EDGE_STEPS }, (_, step) => ({
                x: from.x + (to.x - from.x) * step / EDGE_STEPS,
                y: from.y + (to.y - from.y) * step / EDGE_STEPS,
            }));
        });
    }
    return Array.from({ length: PERIMETER_SAMPLES }, (_, index) => {
        const angle = index * 2 * Math.PI / PERIMETER_SAMPLES;
        return { x: x + radiusX * Math.cos(angle), y: y + radiusY * Math.sin(angle) };
    });
}

export function paintServingTarget(ctx, guide) {
    if (!guide) return;
    const { x, y, radiusX, radiusY, shape, points: outline } = guide;
    ctx.save();
    ctx.beginPath();
    if (outline) {
        ctx.moveTo(...outline[0]);
        for (const point of outline.slice(1)) ctx.lineTo(...point);
        ctx.closePath();
    } else if (shape) {
        const points = contourCorners(guide);
        ctx.moveTo(points[0].x, points[0].y);
        if (curvedContour(shape)) {
            for (const { first, second, to } of contourCurves(points)) {
                ctx.bezierCurveTo(first.x, first.y, second.x, second.y, to.x, to.y);
            }
        } else {
            for (const point of points.slice(1)) ctx.lineTo(point.x, point.y);
        }
        ctx.closePath();
    } else ctx.ellipse(x, y, radiusX, radiusY, 0, 0, 2 * Math.PI);
    ctx.lineJoin = 'round';
    ctx.lineWidth = STROKE_RADIUS_PX * 2;
    ctx.strokeStyle = CONTOUR_EDGE;
    ctx.stroke();
    ctx.lineWidth = 1.1;
    ctx.strokeStyle = CONTOUR_COLOR;
    ctx.stroke();
    ctx.restore();
}

function frameGuide(atlas, box, profile) {
    const [across, down, widthShare, depthShare, shape] = profile;
    const width = box.right - box.left;
    const height = box.bottom - box.top;
    const guide = {
        x: box.left + width * across, y: box.top + height * down,
        radiusX: width * widthShare, radiusY: height * depthShare, shape, frame: box,
    };
    // Контур объединяет три кремовые верхушки, между ними остаются просветы.
    if (shape === 'cream') return guide;
    const supports = point => frameContains(atlas, box, point, STROKE_RADIUS_PX);
    if (!supports(guide)) {
        const middle = box.top + height * .5;
        const candidates = [0.08, .16, .24, .32, .40, .5, .6, .7, .8].map(row => box.top + height * row);
        candidates.sort((a, b) => Math.abs(a - guide.y) - Math.abs(b - guide.y) || Math.abs(a - middle) - Math.abs(b - middle));
        guide.y = candidates.find(y => supports({ x: guide.x, y })) ?? guide.y;
    }
    for (let attempt = 0; attempt < 12; attempt++) {
        if (servingTargetPerimeter(guide).every(supports)) return guide;
        guide.radiusX *= .88;
        guide.radiusY *= .88;
    }
    return null;
}

const TABLE_SURFACES = {
    dragon_punch: PLATE_LAYOUTS.dragon_punch.zones[0],
    lemonade: { x: 90, y: 204, radiusX: 16, radiusY: 6 },
    lemonade_mint: { x: 90, y: 204, radiusX: 16, radiusY: 6 },
    cookie_trifle: { x: 90, y: 181, radiusX: 20, radiusY: 7 },
    cookie_trifle_topped: { x: 90, y: 181, radiusX: 20, radiusY: 7 },
    mulled_drink: { x: 90, y: 175, radiusX: 20, radiusY: 8 },
    risotto_serve: { x: 90, y: 145, radiusX: 43, radiusY: 19 },
    mussels_serve: { x: 103, y: 119, radiusX: 44, radiusY: 23 },
};
const BLINI_TABLE_SURFACE = { x: 90, y: 139, radiusX: 32, radiusY: 10 };

function tableGuide({ layout, placements }, index) {
    if (index !== 0 || placements[0]) return null;
    return layout.startsWith('blini_fill_') ? BLINI_TABLE_SURFACE : TABLE_SURFACES[layout];
}

function specialSurface({ layout, placements, portions }, index, boxes) {
    const has = pattern => boxes.find(box => pattern.test(box.key));
    const last = pattern => boxes.findLast(box => pattern.test(box.key));
    const initial = !placements.some(Boolean);
    const topping = TOPPING_SURFACES.find(([pattern]) => pattern.test(layout));
    if (topping) {
        const [, frame, profile] = topping;
        const food = has(frame);
        if (food) return [food, profile];
    }
    if (layout === 'chicken_broth' || layout === 'chicken_broth_herbs') {
        const broth = has(/(?:^|\.)plated\.chicken_broth\.(?:base\.)?(?:golden|cloudy|pale|burnt)$/);
        return [broth, broth?.key.endsWith('.burnt') ? DRY_BROTH_SURFACE : BROTH_SURFACE];
    }
    if (index > 0 && layout.startsWith('porridge_')) {
        const porridge = has(/(?:^|\.)plated\.porridge\./);
        return [porridge, porridge?.key.includes('.burnt') ? DRY_PORRIDGE_SURFACE : PORRIDGE_SURFACE];
    }
    if (index > 0 && layout === 'moon_porridge_topped') {
        return [has(/(?:^|\.)plated\.moon_porridge\./), MOON_PORRIDGE_SURFACE];
    }
    if (layout === 'glowcap_soup') return [has(/(?:^|\.)serve\.glowcap_bowl$/), GLOWCAP_BOWL_WELL];
    if (layout === 'tiramisu') return [has(/^serve\.tiramisu\.empty$/), PLATE_WELL];
    if (layout === 'chebureki') return [has(/^serve\.chebureki\.empty$/), PLATE_WELL];
    if (layout === 'latte') return [has(/^latte\.cup\.full$/), [.44, .36, .34, .23]];
    if (layout === 'gingerbread') return [has(/^serve\.plate$/), PLATE_WELL];
    if (layout.startsWith('fried_potatoes_')) return [has(/^plated\.fried_potatoes/), [.49, .60, .34, .29]];
    if (layout.startsWith('burger_stack_')) {
        const stack = boxes.findLast(box => /^burger\.layer\./.test(box.key) && box.bottom <= 173);
        return stack ? [stack, [.5, .37, .39, .24]] : [has(/^burger\.assembly_board$/), [.5, .31, .15, .16]];
    }
    if (layout.startsWith('pizza_build_')) {
        const base = index > 0 && has(/^pizza\.layer\.pizza\.shaped$/);
        return base ? [base, [.5, .48, .39, .37]] : [has(/^serve\.pizza_board$/), BOARD_TOP];
    }
    if (layout.startsWith('rolls_build_')) {
        const base = last(/^rolls\.layer\.(nori|sushi_rice)/);
        return [base ?? has(/^serve\.roll_mat$/), [.5, .48, .37, .39, 'board']];
    }
    if (layout === 'lasagna_layers') {
        return [has(/^lasagna\.layer\./), [.50, .43, .32, .22, 'angled']];
    }
    if (layout === 'tiramisu_build') {
        return [has(/^tiramisu\.layer\./), [.5, initial ? .48 : .45, .38, initial ? .15 : .22, 'board']];
    }
    if (layout === 'trifle_layers') {
        const layer = last(/^trifle\.layer\./);
        return layer ? [layer, [.5, .33, .39, .24]] : [has(/^serve\.trifle_glass$/), [.5, .76, .33, .08]];
    }
    if (layout === 'sundae') {
        const scoop = boxes.filter(box => /^sundae\.(?:melt\.)?(vanilla|chocolate|strawberry)$/.test(box.key))
            .sort((a, b) => a.top - b.top)[0];
        if (scoop) return [scoop, [.5, .36, .34, .18]];
    }
    if (layout === 'sundae' || layout === 'sundae_build') return [has(/^sundae\.bowl$/), [.5, .27, .39, .19]];
    if (layout === 'tom_yum_load') return [has(/^depth\.station\.pot$/), [.5, .27, .32, .17]];
    if (layout === 'mulled_spice') return [has(/^mulled\.pot\./), [.5, .36, .34, .21]];
    if (layout === 'cake_tin') return [has(/(?:^|\.)cake_tin\./), [.49, initial ? .48 : .35, .39, .17]];
    if (layout === 'herring_layers' || layout === 'mimosa_layers') {
        const mimosa = layout === 'mimosa_layers';
        const levels = mimosa ? MIMOSA_SURFACE_LEVELS : HERRING_SURFACE_LEVELS;
        const level = levels[Math.min(levels.length - 1, placements.filter(Boolean).length)];
        return [has(/^(herring|mimosa)\.layer\./), [.5, level, .28, mimosa ? .067 : .093]];
    }
    if (layout.startsWith('medovik_') && layout !== 'medovik') {
        const level = .57 - Math.min(7, placements.filter(Boolean).length + (layout === 'medovik_crumb' ? 6 : 0)) * .055;
        return [has(/^medovik\.stack\./), [.5, level, .34, .18]];
    }
    if (layout === 'ramen') {
        return [has(/^ramen\.level\./), [index === 1 ? .35 : .64, .35, .18, .16]];
    }
    if (layout === 'meatballs_mash') return [has(/^serve\.plate\.ivory$/), [index ? .35 : .64, .50, .23, .28]];
    if (layout === 'meat_with_fries') return [has(/^serve\.plate\.ivory$/), [index ? .39 : .64, .50, .24, .28]];
    if (layout === 'pelmeni_both' && portions[index] === 'dill') {
        return [has(/^serve\.layer\.pelmeni\.whole\./) ?? has(/^plated\.pelmeni\./), [.44, .42, .34, .27]];
    }
    if (layout === 'steak') return [has(/(?:^|\.)world\.plate$/), [index ? .75 : .34, .51, index ? .23 : .29, index ? .27 : .28]];
    if (layout === 'nuggets' && index === 1) {
        const plate = boxes.find(box => box.key === 'serve.plate' && box.bottom < 190);
        return [plate, [.74, .40, .14, .16]];
    }
    if (layout === 'rolls') return [has(/^serve\.rolls_board/), [.39, .48, .29, .30, 'board']];
    if (layout === 'cocoa') {
        return index ? [has(/^cocoa\.(mix|pot)\./), CUP_WELL] : [has(/^serve\.plate\.ivory$/), PLATE_WELL];
    }
    if (layout === 'compote') return [has(/^plated\.compote\.empty$/), [.37, .26, .31, .13]];
    if (layout.startsWith('lemonade')) return [has(/^plated\.lemonade\./), [.37, .19, .29, .083]];
    if (layout.startsWith('cookie_trifle')) return [has(/^serve\.trifle_glass$/), [.5, .16, .40, .12]];
    if (layout === 'milkshake' && index > 0) {
        return [has(/^milkshake\.(plain|empty|bad|final)$/), [.5, .15, .41, .095]];
    }
    if (layout === 'tacos_fill') {
        const taco = has(/^tacos\.fill\./);
        return taco ? [taco, [.52, .45, .34, .30]] : [has(/^world\.tacos\.board$/), BOARD_TOP];
    }
    if (layout === 'roast_chicken_arrange') {
        return [has(/^roast_chicken\.arrange\.empty$/), [.5, .43, .38, .27]];
    }
    if (layout.startsWith('mashed_potatoes_')) {
        const portion = portions[index];
        if (portion === 'gravy') return [has(/\.cutlets$/), FOOD_TOP];
        if (portion === 'dill') return [has(/\.mash$/), [.47, .24, .33, .13]];
        if (portion === 'pickle') return [has(/^serve\.mashed_potatoes_plate$/), [.34, .68, .15, .12]];
        return [has(/^serve\.mashed_potatoes_plate$/), [index === 1 ? .69 : .39, .50, .23, .29]];
    }
    if (layout.startsWith('avocado_toast_')) {
        if (layout === 'avocado_toast_scoop') return [has(/^thirteen\.toast\.avocado_bowl$/), BOWL_WELL];
        const bread = has(/^thirteen\.toast\.(avocado_spread|toasted)/);
        if (index > 0 && bread) return [bread, [.47, .42, .31, .26]];
        const eggOnSaucer = layout.startsWith('avocado_toast_place');
        const landing = eggOnSaucer ? [.39, .38, .20, .22, 'board'] : [.44, .43, .28, .26, 'board'];
        return [has(/^serve\.bread_board$/), landing];
    }
    if (layout.startsWith('cheesecake_') && layout !== 'cheesecake_press' && index === 0) {
        return [has(/^serve\.bread_board$/), [.50, .33, .30, .20, 'board']];
    }
    if (layout === 'cheesecake_fill' && index > 0) {
        return [has(/^thirteen\.cake\.crust$/), [.5, .45, .40, .21]];
    }
    if (layout === 'cheesecake_press') return [has(/^thirteen\.cake\.pan$/), [.5, .53, .38, .20]];
    if (layout === 'thirteen_cake_topped' && index > 0) {
        return [has(/^thirteen\.cake\.slice\./), [.60, .28, .18, .12]];
    }
    if (layout === 'thirteen_toast_topped' && index > 0) {
        if (portions[index] === 'sesame_chili') {
            return [has(/^thirteen\.toast\.egg\./), [.5, .40, .32, .24]];
        }
        return [has(/^serve\.plate\.ivory$/), [.74, .61, .15, .15]];
    }
    if (index > 0 && layout.startsWith('pancakes_topped_')) {
        return [has(/(?:^|\.)plated\.pancakes\./), [.5, .38, .30, .24]];
    }
    if (layout === 'blini_both' && index > 0) {
        const food = has(/^plated\.|^serve\.layer\.(pancakes|doughnuts|cupcakes|carbonara)\./);
        if (food) return [food, FOOD_TOP];
    }
    if (/^khachapuri/.test(layout)) return [has(/^boat\./), [.5, .44, .32, .27]];
    if (/^(noodles_|thirteen_noodles_)/.test(layout)) {
        return [has(/^thirteen\.noodles\.bowl$/), BOWL_WELL];
    }
    if (layout.startsWith('thirteen_okroshka_')) {
        const bowl = boxes.find(box => box.key === 'thirteen.okroshka.empty' && box.top < 125);
        return [bowl, index ? [.5, .37, .35, .24] : [.5, .50, .35, .23]];
    }
    if (layout === 'okroshka_assemble') return [has(/^thirteen\.okroshka\.empty$/), [.5, .50, .35, .23]];
    if (layout === 'mussels_cheese') return [has(/^twelve\.mussels\.tray\.sauce$/), [.5, .45, .34, .26]];
    if (layout === 'mussels_sauce') {
        const across = .22 + (index - 1) % 4 * .185;
        const down = index > 4 ? .68 : .38;
        return [has(/^twelve\.mussels\.tray/), [across, down, .07, .10]];
    }
    if (layout.startsWith('mussels_') && layout !== 'mussels_serve') {
        return [has(/^twelve\.mussels\.tray/), BOARD_TOP];
    }
    if (layout.startsWith('popcorn_') && layout !== 'popcorn_serve') {
        const pot = has(/^twelve\.popcorn\.pot/);
        const filling = layout === 'popcorn_oil' || layout === 'popcorn_kernels' && index === 1;
        if (filling) return [pot, POPCORN_POT_BOTTOM];
        const profile = index > 0 || layout === 'popcorn_salt' ? POPCORN_POT_OPENING : [.5, .45, .28, .17];
        return [pot, profile];
    }
    return null;
}

function dishSurface(state, boxes) {
    const { layout } = state;
    const { x, y } = tableSetting(layout);
    const art = PLATE_LAYOUTS[layout].frame;
    const dishes = boxes.filter(box => box.matrix && !/(?:shadow|^#|\.front|\.rim|\.back|\.wall)/.test(box.key));
    const distance = box => Math.hypot((box.left + box.right) / 2 - PLATE.x - x,
        (box.top + box.bottom) / 2 - PLATE.y - y);
    const dish = dishes.sort((a, b) => distance(a) - distance(b)).find(box =>
        box.key.endsWith(art) || /^(?:serving\.|serve\.(?:plate|.*bowl|.*board)|plated\.|wok\.bowl|sprat\.)/.test(box.key))
        ?? dishes[0];
    if (!dish) return [];
    if (/tom_yum\.bowl/.test(dish.key)) return [dish, [.5, .42, .43, .29]];
    if (/popcorn\.bowl/.test(dish.key)) return [dish, [.50, .32, .41, .22]];
    if (/^serve\.olivier_bowl$|olivier\.serve\.olivier_bowl/.test(dish.key)) return [dish, [.5, .33, .36, .20]];
    if (/bowl|soup\.empty/.test(dish.key)) return [dish, BOWL_WELL];
    if (/board|roll_mat/.test(dish.key) && !/pizza_board/.test(dish.key)) return [dish, BOARD_TOP];
    return [dish, PLATE_WELL];
}

export function servingTargetGuide(atlas, state, index, boxes) {
    if (index < 0) return null;
    if (state.layout === 'nuggets' && state.portions[index] === 'mustard') {
        const { radiusX, radiusY } = PLATE_LAYOUTS.nuggets.zones[index];
        return { ...tableTarget(state.layout, index), radiusX, radiusY };
    }
    const table = tableGuide(state, index);
    if (table) return table;
    if (state.layout === 'okroshka_assemble' && /^thirteen_okroshka\.cut_(dill|onion)$/.test(state.portions[index])) {
        const bowl = boxes.find(box => box.key === 'thirteen.okroshka.empty');
        if (bowl) {
            const { x, y, radiusX, radiusY } = okroshkaDrySurface(bowl.x, bowl.y);
            const { width, depth } = OKROSHKA_GARNISH_SPAN;
            return { x, y, radiusX: radiusX * width, radiusY: radiusY * depth, frame: bowl };
        }
    }
    const surface = specialSurface(state, index, boxes);
    if (surface?.[0]) {
        const guide = frameGuide(atlas, ...surface);
        if (guide) return guide;
    }
    const [dish, shape] = dishSurface(state, boxes);
    return dish ? frameGuide(atlas, dish, shape) : null;
}
