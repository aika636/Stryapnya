import { FAMILIES } from '../data/catalog.js?v=0.11.0';
import { recipeForSelection, selectionFor, selectedForm } from '../data/catalog-selection.js?v=0.11.0';
import { cleanArtwork, isArtworkLayout } from './desserts.js?v=0.11.0';
import { TEMPLATES } from '../data/templates.js?v=0.11.0';
import { PLATE, SHAKE_TOPPINGS } from '../data/plate-layouts.js?v=0.11.0';
import { BALANCE } from './balance.js?v=0.11.0';
import { isServingStep } from './recipe.js?v=0.11.0';
import { titleId, titlesForRecipe } from './titles.js?v=0.11.0';

const VERSION = 1;
const MAX_SEED = 0xffffffff;
const MAX_DATE_MS = 8.64e15;
const MAX_LABELS = 3;
const MAX_TAG_CHARS = 48;
const MAX_VARIANT_CHARS = 160;
const LIMITS = BALANCE.album;
const ENCODER = new TextEncoder();
const ID = /^[a-z][a-z0-9_]*$/;
const record = value => Boolean(value && typeof value === 'object' && !Array.isArray(value));
const fraction = value => Number.isFinite(value) && value >= 0 && value <= 1;
const ordered = items => [...new Set(items)].sort();
const familyByRecipe = new Map(FAMILIES.flatMap(family => family.variants.map(({ recipeId }) => [recipeId, family.id])));

// Старые результаты хранятся отдельно, чтобы не вытеснять избранное обычного рецепта.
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
        if (template.forms && add.filter(product => Object.hasOwn(template.forms, product)).length > 1) return null;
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
    const variant = albumVariant(recipeId, { add: split(additions), remove: split(exclusions) });
    return variant?.id === id ? variant : null;
}

function ingredientsIn(values, recipe) {
    return Array.isArray(values) && values.length <= recipe.ingredients.length &&
        values.every(value => recipe.ingredients.includes(value));
}

function cleanComponent(component, recipe) {
    if (!record(component) || !recipe.components.some(item => item.id === component.id) ||
        !ingredientsIn(component.ingredients, recipe) || typeof component.critical !== 'boolean' ||
        !validTag(component.outcome) || !Array.isArray(component.tags) || component.tags.length > LIMITS.tagsPerComponent ||
        !component.tags.every(validTag)) return null;
    const { id, ingredients, tags, critical, outcome } = component;
    return { id, ingredients: [...ingredients], tags: [...tags], critical, outcome };
}

function validTag(value) {
    return typeof value === 'string' && value.length <= MAX_TAG_CHARS && ID.test(value);
}

function cleanPlacement(placement, portion) {
    if (!record(placement) || placement.portion !== portion) return null;
    const { x, y, quality } = placement;
    if (!Number.isInteger(x) || !Number.isInteger(y) || Math.abs(x - PLATE.x) > PLATE.radiusX ||
        Math.abs(y - PLATE.y) > PLATE.radiusY || !fraction(quality)) return null;
    return { portion, x, y, quality };
}

function cleanPlate(plate, recipe) {
    const serving = recipe.steps.find(isServingStep);
    if (!serving || !record(plate) || plate.layout !== serving.params.layout || !Array.isArray(plate.placements) ||
        plate.placements.length !== serving.inputs.length) return null;
    const placements = serving.inputs.map((portion, index) => cleanPlacement(plate.placements[index], portion));
    if (placements.some(placement => !placement)) return null;
    const clean = { layout: plate.layout, placements };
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
    return { ingredients: [...picture.ingredients], uneven: [...picture.uneven], components, plate };
}

function cleanCard(card, recipe, titleIds) {
    if (!record(card)) return null;
    const { stars, technique, title, outcome, labels, date, seed } = card;
    if (typeof stars !== 'number' || !Number.isInteger(stars * 2) || stars < 0 || stars > 5 || !fraction(technique) ||
        !Number.isSafeInteger(date) || date < 0 || date > MAX_DATE_MS || !Number.isInteger(seed) || seed < 0 || seed > MAX_SEED ||
        !titleIds.has(title) || !validTag(outcome) || !Array.isArray(labels) || labels.length > MAX_LABELS ||
        !labels.every(label => typeof label === 'string' && label.length > 0 && label.length <= LIMITS.labelChars)) return null;
    const picture = cleanPicture(expandPreparedIngredients(card.picture, recipe), recipe);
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
        ({ id, ingredients, tags, critical, outcome: result.outcome }));
    const picture = { ingredients: dish.ingredients, uneven: dish.uneven, components, plate };
    return cleanCard({
        stars, technique: Math.min(1, technique), title: titleId(title), outcome: cardOutcome(picture, recipe),
        labels, date, seed, picture,
    }, recipe, titleIdsFor(recipe));
}

export function dishFromAlbumCard(card, recipe) {
    const { ingredients, uneven, components, plate } = card.picture;
    const serving = recipe.steps.find(isServingStep);
    return {
        recipeId: recipe.id, ingredients, uneven,
        components: components.map(component => ({ ...component, produced: true, result: { outcome: component.outcome } })),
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
    const titles = new Set(Array.isArray(raw.titles) ? raw.titles.filter(id => titleIds.has(id)) : []);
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
