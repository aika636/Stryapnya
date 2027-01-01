import { validNoodleToppings, legacyNoodleToppings, noodleName } from './noodle-toppings.js?v=0.13.1';
import { isThirteen } from '../data/party-thirteen-art.js?v=0.13.1';
import { isTwelvePreview } from '../data/party-twelve-art.js?v=0.13.1';
import { PANCAKE_OUTCOMES } from '../data/dish-outcomes.js?v=0.13.1';
import { FAMILIES } from '../data/catalog.js?v=0.13.1';
import { recipeForSelection, selectionFor, selectedForm } from '../data/catalog-selection.js?v=0.13.1';
import { cleanArtwork, isArtworkLayout } from './desserts.js?v=0.13.1';
import { combinesForms, TEMPLATES } from '../data/templates.js?v=0.13.1';
import { PLATE, PLATE_LAYOUTS, SHAKE_TOPPINGS } from '../data/plate-layouts.js?v=0.13.1';
import { BALANCE } from './balance.js?v=0.13.1';
import { isServingStep } from './recipe.js?v=0.13.1';
import { titleId, titlesForRecipe } from './titles.js?v=0.13.1';

const VERSION = 1;
const MAX_SEED = 0xffffffff;
const MAX_DATE_MS = 8.64e15;
const MAX_LABELS = 3;
const MAX_TAG_CHARS = 48;
const THIRTEEN_EARLY_FRAMES = new Set(['softening', 'drained', 'soft', 'split', 'mush_split', 'split.unmixed', 'mush_split.unmixed', 'firm.unmixed']
    .map(stage => 'thirteen.noodles.' + stage));
const MAX_VARIANT_CHARS = 160;
const LIMITS = BALANCE.album;
const ENCODER = new TextEncoder();
const ID = /^[a-z][a-z0-9_]*$/;
const record = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const fraction = value => Number.isFinite(value) && value >= 0 && value <= 1;
const ordered = items => [...new Set(items)].sort();
const familyByRecipe = new Map(FAMILIES.flatMap(family => family.variants.map(({ recipeId }) => [recipeId, family.id])));

const archivedSelections = new Map([
    ['quick_salad||', selectionFor('veg_salad', { remove: ['onion'] })],
    ['mushroom_toast||', selectionFor('toast_plain', { add: ['mushroom'] })],
    ['cheese_sandwich||', selectionFor('hot_sandwich')],
]);

function archivedVariant(id, selection) {
    const variant = albumVariant(selection.recipeId, selection);
    const recipe = { ...variant.recipe, id: id.split('|')[0] };
    // У старой гренки свой набор титулов и одна готовая порция вместе с грибами.
    if (recipe.id === 'mushroom_toast') {
        recipe.name = 'Грибная гренка';
        recipe.components = [{ id: 'main', role: 'base', required: true, result: 'toast.fried', technique: { fry_toast: 1 } }];
        recipe.steps = [
            { id: 'fry_toast', verb: 'turn', output: 'toast.fried', params: { product: 'toast', vessel: 'pan' } },
            { ...recipe.steps.find(isServingStep), inputs: ['toast.fried'] },
        ];
    }
    return { ...variant, id, recipe, archived: true };
}

export function albumVariant(recipeId, selection = selectionFor(recipeId)) {
    const familyId = familyByRecipe.get(recipeId);
    if (!familyId) return null;
    const defaults = selectionFor(recipeId);
    const template = TEMPLATES[defaults.templateId];
    const { add, remove } = selection;
    if (!Array.isArray(add) || !Array.isArray(remove)) return null;
    if (!template && (add.length || remove.length)) return null;
    if (template) {
        const allowed = template.additions.filter(item => !item.included).map(item => item.product);
        if (add.length > allowed.length || add.some(product => !allowed.includes(product)) ||
            remove.length > template.exclusions.length || remove.some(product => !template.exclusions.includes(product))) return null;
        if (template.choices && (add.length !== 1 || !Object.hasOwn(template.choices, add[0]))) return null;
        if (template.forms && !combinesForms(template, add) && add.filter(product => Object.hasOwn(template.forms, product)).length > 1) return null;
    }
    const variant = { ...defaults, add: ordered(add.filter(product => product !== template?.defaultForm)), remove: ordered(remove) };
    const recipe = recipeForSelection(variant);
    if (recipe.id !== recipeId) return null;
    const form = template?.forms ? selectedForm(template, variant.add) : null;
    const id = [recipeId, variant.add.join('+'), variant.remove.join('+')].join('|');
    return { familyId, id, selection: variant, recipe, form };
}

export function albumVariantFromId(id) {
    if (typeof id !== 'string' || id.length > MAX_VARIANT_CHARS) return null;
    const archived = archivedSelections.get(id);
    if (archived) return archivedVariant(id, archived);
    const [recipeId, additions, exclusions, extra] = id.split('|');
    if (exclusions === undefined || extra !== undefined) return null;
    const split = value => value ? value.split('+') : [];
    const toppings = recipeId === 'spicy_cream_noodles' && !exclusions ? legacyNoodleToppings(additions) : [];
    if (toppings.length) {
        const base = albumVariant(recipeId);
        const recipe = { ...base.recipe, name: noodleName(toppings), archivedToppings: toppings };
        return { ...base, id, recipe, archived: true };
    }
    const variant = albumVariant(recipeId, { add: split(additions), remove: split(exclusions) });
    return variant?.id === id ? variant : null;
}

function ingredientsIn(values, recipe) {
    return Array.isArray(values) && values.length <= recipe.ingredients.length &&
        values.every(value => recipe.ingredients.includes(value));
}

function cleanComponent(component, recipe) {
    const definition = record(component) && recipe.components.find(item => item.id === component.id);
    if (!definition ||
        !ingredientsIn(component.ingredients, recipe) || typeof component.critical !== 'boolean' ||
        !validTag(component.outcome) || !Array.isArray(component.tags) || component.tags.length > LIMITS.tagsPerComponent ||
        !component.tags.every(validTag)) return null;
    const { id, ingredients, tags, critical, outcome, burgerLayers } = component;
    const clean = { id, ingredients: [...ingredients], tags: [...tags], critical, outcome };
    if (burgerLayers !== undefined) {
        const stack = recipe.steps.find(step =>
            step.output === definition.result && step.params?.layout?.startsWith('burger_stack_'));
        if (!stack || !Array.isArray(burgerLayers) || burgerLayers.length !== stack.inputs.length) return null;
        const seen = new Set();
        clean.burgerLayers = [];
        for (const layer of burgerLayers) {
            if (!record(layer) || !stack.inputs.includes(layer.id) || seen.has(layer.id)) return null;
            seen.add(layer.id);
            if (layer.id === 'patty.fried') {
                if (!['pale', 'golden', 'overdone', 'burnt'].includes(layer.outcome)) return null;
                clean.burgerLayers.push({ id: layer.id, outcome: layer.outcome });
            } else clean.burgerLayers.push({ id: layer.id });
        }
    }
    if (component.trifleLayers !== undefined || component.syrupAmount !== undefined) {
        const { trifleLayers, syrupAmount } = component;
        if (definition.result !== 'cookie_trifle.poured' || !Array.isArray(trifleLayers) || trifleLayers.length !== 3 ||
            trifleLayers.filter(layer => layer === 'biscuit').length !== 2 ||
            !trifleLayers.some(layer => layer === 'cream' || layer === 'runny') ||
            !Number.isFinite(syrupAmount) || syrupAmount < 0 || syrupAmount > BALANCE.dose.capacity) return null;
        clean.trifleLayers = [...trifleLayers];
        clean.syrupAmount = syrupAmount;
    }
    if (component.caesarMixed !== undefined || component.dressingAmount !== undefined) {
        const { caesarMixed, dressingAmount } = component;
        if (definition.result !== 'caesar.mixed' || !Number.isFinite(caesarMixed) || caesarMixed < 0 ||
            caesarMixed > 1 || !Number.isFinite(dressingAmount) || dressingAmount < 0 ||
            dressingAmount > BALANCE.dose.capacity) return null;
        clean.caesarMixed = caesarMixed;
        clean.dressingAmount = dressingAmount;
    }
    return clean;
}

function validTag(value) {
    return typeof value === 'string' && value.length <= MAX_TAG_CHARS && ID.test(value);
}

const withinPlateBounds = ({ x, y }, plate) =>
    Math.abs(x - plate.x) <= plate.radiusX && Math.abs(y - plate.y) <= plate.radiusY;

function cleanPlacement(placement, portion, surface) {
    if (!record(placement) || placement.portion !== portion) return null;
    const { x, y, quality } = placement;
    if (!Number.isInteger(x) || !Number.isInteger(y) || !fraction(quality)) return null;
    // У старых карточек мидий координаты укладки могли быть в пределах прежней зоны.
    if (!withinPlateBounds(placement, PLATE) && !(surface && withinPlateBounds(placement, surface))) return null;
    return { portion, x, y, quality };
}

function cleanPlate(plate, recipe) {
    const serving = recipe.steps.find(isServingStep);
    if (!serving || !record(plate) || plate.layout !== serving.params.layout || !Array.isArray(plate.placements) ||
        plate.placements.length !== serving.inputs.length) return null;
    const surface = PLATE_LAYOUTS[plate.layout]?.surface;
    const placements = serving.inputs.map((portion, index) => cleanPlacement(plate.placements[index], portion, surface));
    if (placements.some(placement => !placement)) return null;
    const clean = { layout: plate.layout, placements };
    if (plate.layout === 'thirteen_noodles_serve' && plate.toppings !== undefined) {
        if (!validNoodleToppings(plate.toppings)) return null;
        clean.toppings = [...plate.toppings];
    }
    if (isArtworkLayout(plate.layout)) {
        clean.artwork = cleanArtwork(plate.layout, plate.artwork);
        if (!clean.artwork) return null;
    }
    if (plate.layout === 'milkshake' && record(plate.decorations)) {
        clean.decorations = {};
        for (const { id } of SHAKE_TOPPINGS) {
            const side = plate.decorations[id];
            if (side === -1 || side === 1) clean.decorations[id] = side;
        }
    }
    return clean;
}

function expandPreparedIngredients(picture, recipe) {
    if (!Array.isArray(picture?.components) || picture.components.length !== 1) return picture;
    const [main] = picture.components;
    if (main?.id !== 'main' || !Array.isArray(main.ingredients) || !Array.isArray(picture.ingredients)) return picture;
    if (recipe.id === 'tacos') {
        const prepared = ['corn_tortilla', 'mince', 'tomato', 'lettuce'];
        const matches = values => values.length === prepared.length && prepared.every(id => values.includes(id));
        if (!matches(main.ingredients) || !matches(picture.ingredients)) return picture;
        const ingredients = [...recipe.ingredients];
        return { ...picture, ingredients, components: [{ ...main, ingredients }] };
    }
    if (recipe.id !== 'steak' || main.ingredients.length !== recipe.ingredients.length) return picture;
    if (!recipe.ingredients.every(id => main.ingredients.includes(id))) return picture;
    // В общей порции гарнир всегда был румяным, даже если стейк подгорел.
    const vegetables = { id: 'vegetables', ingredients: ['bell_pepper', 'asparagus'],
        outcome: 'golden', tags: ['golden', 'cooked'], critical: false };
    const components = [{ ...main, ingredients: ['beef_steak'] }, vegetables];
    if (picture.plate === null) return { ...picture, components };
    const placements = picture.plate?.placements;
    if (!Array.isArray(placements) || placements.length !== 1) return picture;
    const garnish = { portion: 'steak.vegetables_fried', x: PLATE.x, y: PLATE.y, quality: placements[0]?.quality };
    return { ...picture, components, plate: { ...picture.plate, placements: [...placements, garnish] } };
}

function cleanPicture(picture, recipe) {
    if (!record(picture) || !ingredientsIn(picture.ingredients, recipe) || !ingredientsIn(picture.uneven, recipe) ||
        !Array.isArray(picture.components) || picture.components.length > recipe.components.length) return null;
    const components = Array.from(picture.components, component => cleanComponent(component, recipe));
    if (components.some(component => !component) || new Set(components.map(component => component.id)).size !== components.length) return null;
    const plate = picture.plate === null ? null : cleanPlate(picture.plate, recipe);
    if (picture.plate !== null && !plate) return null;
    const { twelvePreview, thirteenPreview } = picture;
    if (twelvePreview !== undefined && (plate || !isTwelvePreview(recipe.id, twelvePreview))) return null;
    if (thirteenPreview !== undefined && (plate || !isThirteen(recipe) ||
        recipe.id !== 'spicy_cream_noodles' || !THIRTEEN_EARLY_FRAMES.has(thirteenPreview))) return null;
    return { ingredients: [...picture.ingredients], uneven: [...picture.uneven], components, plate,
        ...(twelvePreview && { twelvePreview }), ...(thirteenPreview && { thirteenPreview }) };
}

function legacyBliniRecipe(picture, recipe) {
    if (!['sour_cream', 'jam'].includes(recipe.filling)) return null;
    const components = Array.isArray(picture?.components) ? picture.components : [];
    const unfolded = components.some(component => Array.isArray(component?.tags) &&
        component.tags.some(tag => ['blini_golden', 'blini_pale', 'blini_burnt', 'blini_overdone'].includes(tag)) &&
        !component.tags.some(tag => typeof tag === 'string' && tag.startsWith('blini_fold_')));
    if (picture?.plate?.layout !== 'blini_topped' && (picture?.plate !== null || !unfolded)) return null;
    const template = TEMPLATES.blini;
    const serving = template.base.steps.find(isServingStep);
    return { ...recipe, filling: undefined, components: template.base.components, requirements: template.base.requirements,
        steps: [...template.base.steps.slice(0, -1), { ...serving, inputs: [...serving.inputs, recipe.filling],
            params: { ...serving.params, layout: 'blini_topped' } }] };
}

function legacyMulledRecipe(picture, recipe) {
    if (recipe.id !== 'mulled_drink' || !Array.isArray(picture?.ingredients) ||
        !picture.ingredients.includes('grape_juice')) return null;
    return {
        ...recipe,
        name: 'Безалкогольный глинтвейн',
        ingredients: recipe.ingredients.map(id => id === 'red_wine' ? 'grape_juice' : id),
    };
}

// У старых карточек добавка была второй порцией и могла требовать отдельной готовки.
function preparedNoodles(picture, recipe) {
    if (!recipe.archivedToppings || picture?.plate?.layout !== 'thirteen_noodles_topped') return picture;
    const { placements } = picture.plate;
    if (!Array.isArray(placements) || placements.length !== 2 || !Array.isArray(picture.components) ||
        !Array.isArray(picture.ingredients)) return picture;
    const components = picture.components.filter(item => item?.id === 'main');
    const ingredients = picture.ingredients.filter(id => recipe.ingredients.includes(id));
    const plate = { layout: 'thirteen_noodles_serve', placements: [placements[0]],
        toppings: recipe.archivedToppings };
    return { ...picture, ingredients, components, plate };
}

// В ранних альбомах титулы панкейка обозначали стопку.
const PANCAKE_TITLE_IDS = {
    '1esnuuf': titleId(PANCAKE_OUTCOMES.titles.golden[0]),
    '1ckojez': titleId(PANCAKE_OUTCOMES.titles.burnt[0]),
};

function currentTitleId(id, recipe) {
    return recipe.id === 'pancakes' && typeof id === 'string' && Object.hasOwn(PANCAKE_TITLE_IDS, id)
        ? PANCAKE_TITLE_IDS[id] : id;
}

function cleanCard(card, recipe, titleIds) {
    if (!record(card)) return null;
    const legacy = legacyBliniRecipe(card.picture, recipe) ?? legacyMulledRecipe(card.picture, recipe);
    if (legacy) {
        recipe = legacy;
        titleIds = titleIdsFor(legacy);
    }
    const { stars, technique, outcome, labels, date, seed } = card;
    const title = currentTitleId(card.title, recipe);
    if (typeof stars !== 'number' || !Number.isInteger(stars * 2) || stars < 0 || stars > 5 || !fraction(technique) ||
        !Number.isSafeInteger(date) || date < 0 || date > MAX_DATE_MS || !Number.isInteger(seed) || seed < 0 || seed > MAX_SEED ||
        !titleIds.has(title) || !validTag(outcome) || !Array.isArray(labels) || labels.length > MAX_LABELS ||
        !labels.every(label => typeof label === 'string' && label.length > 0 && label.length <= LIMITS.labelChars)) return null;
    const prepared = preparedNoodles(card.picture, recipe);
    const picture = cleanPicture(expandPreparedIngredients(prepared, recipe), recipe);
    if (!picture || outcome !== cardOutcome(picture, recipe)) return null;
    const clean = { stars, technique, title, outcome, labels: [...labels], date, seed, picture };
    return ENCODER.encode(JSON.stringify(clean)).length <= LIMITS.cardBytes ? clean : null;
}

function cardOutcome(picture, recipe) {
    const bases = recipe.components.filter(component => component.role === 'base');
    const outcomes = bases.map(base => picture.components.find(component => component.id === base.id)?.outcome);
    if (bases.some((base, index) => base.required && !outcomes[index])) return 'missing';
    return outcomes.find(Boolean) ?? 'missing';
}

export function captureAlbumCard(variant, dish, { stars, technique, title, labels, date, seed }) {
    const { recipe } = variant;
    const serving = recipe.steps.find(isServingStep);
    const plate = dish.assemblies.find(assembly => assembly.stepId === serving?.id)?.result ?? null;
    const components = dish.components.filter(component => component.produced).map(({ id, ingredients, tags, critical, result }) =>
        ({ id, ingredients, tags, critical, outcome: result.outcome,
            ...(result.burgerLayers && { burgerLayers: result.burgerLayers }),
            ...(result.trifleLayers && { trifleLayers: result.trifleLayers, syrupAmount: result.amount }),
            ...(result.caesarMixed !== undefined && { caesarMixed: result.caesarMixed, dressingAmount: result.dressingAmount }) }));
    const picture = { ingredients: dish.ingredients, uneven: dish.uneven, components, plate,
        ...(dish.twelvePreview && { twelvePreview: dish.twelvePreview }),
        ...(dish.thirteenPreview && { thirteenPreview: dish.thirteenPreview }) };
    return cleanCard({
        stars, technique: Math.min(1, technique), title: titleId(title), outcome: cardOutcome(picture, recipe),
        labels, date, seed, picture,
    }, recipe, titleIdsFor(recipe));
}

export function dishFromAlbumCard(card, recipe) {
    const { ingredients, uneven, components, plate, twelvePreview, thirteenPreview } = card.picture;
    const legacyRecipe = legacyBliniRecipe(card.picture, recipe) ?? legacyMulledRecipe(card.picture, recipe);
    const serving = (legacyRecipe ?? recipe).steps.find(isServingStep);
    return {
        recipeId: recipe.id, ingredients, uneven, ...(twelvePreview && { twelvePreview }),
        ...(thirteenPreview && { thirteenPreview }),
        ...(legacyRecipe && { legacyRecipe }),
        components: components.map(({ burgerLayers, trifleLayers, syrupAmount, caesarMixed, dressingAmount, ...component }) => ({ ...component, produced: true,
            result: { outcome: component.outcome, ...(burgerLayers && { burgerLayers }),
                ...(trifleLayers && { trifleLayers, amount: syrupAmount }),
                ...(caesarMixed !== undefined && { caesarMixed, dressingAmount }) } })),
        assemblies: plate ? [{ stepId: serving.id, result: plate }] : [],
    };
}

function titleIdsFor(recipe) {
    return new Set(titlesForRecipe(recipe).map(title => title.id));
}

export const albumCardId = card => `${card.date}-${card.seed}`;
export const albumEntry = (album, variant) => album.recipes[variant.familyId]?.[variant.id];

function betterCard(best, candidate) {
    if (!best || candidate.stars > best.stars || candidate.stars === best.stars && candidate.technique > best.technique) return candidate;
    return best;
}

function readEntry(raw, variant) {
    if (!record(raw)) return null;
    const { recipe } = variant;
    const titleIds = titleIdsFor(recipe);
    const opened = Array.isArray(raw.titles) ? raw.titles : [];
    const titles = new Set(opened.map(id => currentTitleId(id, recipe)).filter(id => titleIds.has(id)));
    let best = cleanCard(raw.best, recipe, titleIds);
    if (best) titles.add(best.title);
    const favorites = [];
    const savedIds = new Set();
    for (const value of Array.isArray(raw.favorites) ? raw.favorites : []) {
        const card = cleanCard(value, recipe, titleIds);
        if (!card || savedIds.has(albumCardId(card))) continue;
        savedIds.add(albumCardId(card));
        favorites.push(card);
        titles.add(card.title);
        best = betterCard(best, card);
        if (favorites.length === LIMITS.favoritesPerVariant) break;
    }
    return best || titles.size ? { best, titles: [...titles], favorites } : null;
}

export function readAlbum(raw) {
    const album = { version: VERSION, recipes: {} };
    // У схемы без номера те же вложенные записи. Схемы новее текущей пропускаем.
    if (!record(raw) || (raw.version !== undefined && raw.version !== VERSION) || !record(raw.recipes)) return album;
    for (const [familyId, variants] of Object.entries(raw.recipes)) {
        if (!record(variants)) continue;
        for (const [id, value] of Object.entries(variants)) {
            const variant = albumVariantFromId(id);
            if (variant?.familyId !== familyId) continue;
            const entry = readEntry(value, variant);
            if (entry) (album.recipes[familyId] ??= {})[id] = entry;
        }
    }
    return album;
}

function withEntry(album, variant, entry) {
    const { familyId, id } = variant;
    return { ...album, recipes: { ...album.recipes, [familyId]: { ...album.recipes[familyId], [id]: entry } } };
}

export function recordAlbumResult(album, variant, card) {
    const entry = albumEntry(album, variant) ?? { best: null, titles: [], favorites: [] };
    const best = betterCard(entry.best, card);
    const newTitle = !entry.titles.includes(card.title);
    if (best === entry.best && !newTitle) return { album, newTitle };
    const titles = newTitle ? [...entry.titles, card.title] : entry.titles;
    return { album: withEntry(album, variant, { ...entry, best, titles }), newTitle };
}

export function toggleAlbumFavorite(album, variant, card) {
    const updated = recordAlbumResult(album, variant, card).album;
    const entry = albumEntry(updated, variant);
    const remaining = entry.favorites.filter(item => albumCardId(item) !== albumCardId(card));
    const pressed = remaining.length === entry.favorites.length;
    const favorites = pressed ? [card, ...remaining].slice(0, LIMITS.favoritesPerVariant) : remaining;
    return { album: withEntry(updated, variant, { ...entry, favorites }), pressed };
}
