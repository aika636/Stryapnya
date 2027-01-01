import { recipeForSelection, selectForm, selectedForm, selectionFor } from '../data/catalog-selection.js?v=0.13.2';
import { TEMPLATES, combinesForms } from '../data/templates.js?v=0.13.2';
import { albumVariant } from '../core/album.js?v=0.13.2';
import { createDishPreview } from './dish-preview.js?v=0.13.2';
import { tableFrame } from './fridge-table.js?v=0.13.2';
import { menuFrame } from './recipe-menu.js?v=0.13.2';
import { isSafeSummary } from '../core/proposal.js?v=0.13.2';
import { button, el } from './dom.js?v=0.13.2';
import { portionName } from './portions.js?v=0.13.2';

const DRAFT_MESSAGES = {
    changed: 'Чат сменился — итог не вставлен',
    missing: 'Поле сообщения недоступно',
    invalid: 'Введите непустой итог без макросов и команды в начале строки.',
    command: 'Убери команду из начала черновика, чтобы вставить итог.',
    inserted: 'Итог в черновике',
};
const MAX_COOKING_STAGES = 5;
const PRODUCT_ICON_PX = 64;

function renderCookingStages(list, recipe) {
    const stages = new Map();
    for (const step of recipe.steps) {
        let label = step.label.split(' ')[0];
        if (step.verb === 'cut') label = 'Нарезать';
        if (step.verb === 'turn') label = 'Пожарить';
        if (step.output === 'dish') label = 'Подать';
        const intermediate = step.verb === 'assemble' && step.output !== 'dish';
        if (!stages.has(label) || !intermediate) stages.set(label, intermediate);
    }
    const ordered = [...stages.keys()];
    // Сохраняем место для самого приготовления и подачи, когда в рецепте много переносов.
    for (let index = 0; index < ordered.length && ordered.length > MAX_COOKING_STAGES;) {
        if (stages.get(ordered[index])) ordered.splice(index, 1);
        else index++;
    }
    if (ordered.length > MAX_COOKING_STAGES) {
        ordered.splice(MAX_COOKING_STAGES - 1, ordered.length - MAX_COOKING_STAGES);
    }
    list.replaceChildren(...ordered.map(stage => el('li', null, stage)));
}

// Варианты без собственного кадра: значок берётся у того, что кладётся на блюдо.
const ICON_ALIASES = {
    plain: null,
    berry: 'cheesecake_berry',
    caramel: 'salted_caramel',
    cherry: 'cherry_tomato',
    cookie_round: 'cookie_round.baked.golden',
    cookie_star: 'cookie_star.baked.golden',
    cookie_heart: 'cookie_heart.baked.golden',
};

/** Кадр значка продукта; null — значка у варианта нет. */
export function productIconFrame(atlas, product, recipe) {
    const id = Object.hasOwn(ICON_ALIASES, product) ? ICON_ALIASES[product] : product;
    if (id === null) return null;
    return id.includes('.') ? id : tableFrame(atlas, id, recipe);
}

export function drawProductIcon(context, atlas, frame, size) {
    const bounds = atlas.frameBounds?.(frame);
    if (!bounds?.w || !bounds.h) return false;
    const scale = size / Math.max(bounds.w, bounds.h);
    context.save();
    context.imageSmoothingEnabled = false;
    context.translate(Math.round((size - bounds.w * scale) / 2), Math.round((size - bounds.h * scale) / 2));
    context.scale(scale, scale);
    atlas.draw(context, frame, -bounds.x, -bounds.y);
    context.restore();
    return true;
}

// Доля ячейки под каждый из двух продуктов составного значка.
const PAIR_PART = .7;

/** Значок продукта или пары «a+b» внахлёст; false — кадров ещё нет. */
export function drawRecipeIcon(context, atlas, product, recipe, size) {
    const frames = product.split('+').map(id => productIconFrame(atlas, id, recipe));
    if (!frames.every(frame => frame && atlas.has(frame))) return false;
    if (frames.length === 1) return drawProductIcon(context, atlas, frames[0], size);
    const part = size * PAIR_PART;
    return frames.map((frame, index) => {
        context.save();
        context.translate(index * (size - part), Math.round(size * .04 + index * (size - part) * .85));
        const drawn = drawProductIcon(context, atlas, frame, Math.round(part));
        context.restore();
        return drawn;
    }).every(Boolean);
}

/** Пока картинки нет, возвращается пустая ячейка того же размера. */
function productIcon(atlas, product, recipe) {
    if (ICON_ALIASES[product] === null) return null;
    const icon = el('canvas', 'str-icon');
    icon.width = icon.height = PRODUCT_ICON_PX;
    const context = icon.getContext('2d');
    if (!context) return icon;
    const ready = `icon.${recipe.id}.${product}`;
    if (atlas.has(ready)) {
        atlas.drawFrameBox(context, ready, { x: 0, y: 0, w: PRODUCT_ICON_PX, h: PRODUCT_ICON_PX });
    } else drawRecipeIcon(context, atlas, product, recipe, PRODUCT_ICON_PX);
    return icon;
}

function dishFrame(atlas, selection, template) {
    const base = selectionFor(selection.recipeId);
    const form = template?.forms ? selectedForm(template, selection.add) : null;
    const variants = [selection, { ...base, add: form ? [form] : base.add }, base];
    for (const variant of variants) {
        const id = albumVariant(variant.recipeId, variant)?.id;
        const frame = id && menuFrame(atlas, id);
        if (frame) return frame;
    }
}

function optionGroup(title, options, radio, select, content) {
    if (!options.length) return [];
    const group = el('fieldset', 'str-dish-group');
    const choices = el('div', 'str-dish-options');
    group.append(el('legend', null, title), choices);
    content.append(group);
    return options.map(item => {
        const name = item.label ?? portionName(item.product);
        const label = el('label', 'str-dish-option');
        const control = el('input');
        control.type = radio ? 'radio' : 'checkbox';
        if (radio) control.name = 'str-dish-base';
        const picture = el('span', 'str-dish-option-icon');
        picture.setAttribute('aria-hidden', 'true');
        label.append(control, picture, el('span', null, name));
        control.addEventListener('change', () => select(item));
        choices.append(label);
        return { ...item, control, picture };
    });
}

function compositionRow(product) {
    const row = el('li');
    const picture = el('span', 'str-dish-ingredient-icon');
    picture.setAttribute('aria-hidden', 'true');
    row.append(picture, el('span', null, portionName(product)));
    return { product, picture, row };
}

function stackDishVariants(titles, ingredients, variants, titleFor) {
    // Скрытые варианты занимают те же ячейки, поэтому браузер сам учитывает переносы на этой ширине.
    const names = new Set(variants.map(titleFor));
    if (names.size > 1) {
        for (const name of names) titles.append(el('div', 'str-heading str-dish-size-sample', name));
    }
    const lists = new Map(variants.map(recipe => [recipe.ingredients.join(','), recipe.ingredients]));
    if (lists.size > 1) {
        for (const products of lists.values()) {
            const sample = el('ul', 'str-dish-ingredients str-dish-size-sample');
            sample.append(...products.map(product => compositionRow(product).row));
            ingredients.append(sample);
        }
    }
}

export function renderSceneConfirmation(container, { selection: initial, atlas, fromScene, adjustments, change, cook }) {
    const template = TEMPLATES[initial.templateId];
    const panel = el('section', 'str-confirm str-dish');
    const scroller = el('div', 'str-dish-scroll');
    const content = el('div', 'str-dish-content');
    const picture = el('div', 'str-dish-picture');
    picture.setAttribute('aria-hidden', 'true');
    const preview = createDishPreview(picture, atlas);
    const heading = el('h2', 'str-heading');
    heading.tabIndex = -1;
    heading.setAttribute('aria-live', 'polite');
    const composition = el('ul', 'str-composition str-dish-ingredients');
    composition.setAttribute('aria-label', 'Состав');
    const titles = el('div', 'str-dish-size');
    const ingredients = el('div', 'str-dish-size');
    titles.append(heading);
    ingredients.append(composition);
    const preparation = el('section', 'str-dish-preparation');
    const stages = el('ol', 'str-dish-stages');
    preparation.append(el('h3', null, 'Как готовим'), stages);
    const actions = el('div', 'str-confirm-actions str-dish-actions');
    const start = button('str-btn', 'Готовить', () => cook(recipe, selection));
    actions.append(start);
    if (fromScene) actions.append(button('str-btn str-btn-alt', 'Выбрать другое', change));
    if (fromScene) content.append(el('p', 'str-dish-source', 'Блюдо из сцены'));
    content.append(picture, titles, ingredients);
    scroller.append(content);
    panel.append(scroller, actions);

    let selection = initial;
    let recipe = recipeForSelection(initial);
    const additions = template?.additions ?? [];
    const bases = additions.filter(item => item.form || Object.hasOwn(template?.choices ?? {}, item.product));
    if (template?.forms && !template.defaultForm) bases.unshift({ product: '', label: 'Без начинки' });
    if (template?.combinedForms) {
        const [first, ...rest] = template.combinedForms.map(id => portionName(id));
        const names = [first, ...rest.map(name => name.toLowerCase())].join(' и ');
        bases.push({ combined: true, label: names, icon: template.combinedForms.join('+') });
    }
    const baseOptions = optionGroup('Основа', bases, true, select, content);
    const extraOptions = optionGroup('Добавить', additions.filter(item =>
        !item.included && !bases.includes(item)), false, select, content);
    const withoutOptions = optionGroup('Убрать', additions.filter(item =>
        item.included && template.exclusions.includes(item.product)), false, select, content);
    content.append(preparation);
    const controls = [...baseOptions, ...extraOptions, ...withoutOptions];
    let variants = [recipe];
    if (controls.length) {
        const baseSelections = [initial, ...baseOptions.map(option => withOption(initial, option))];
        const selections = [...extraOptions, ...withoutOptions].reduce((current, option) =>
            [...current, ...current.map(value => withOption(value, option))], baseSelections);
        variants = selections.map(recipeForSelection);
    }
    stackDishVariants(titles, ingredients, variants, titleFor);
    container.replaceChildren(panel);
    render();
    return { heading, dispose: preview.dispose };

    function titleFor(variant) {
        return adjustments?.length ? `${variant.name} (${adjustments.join('. ')})` : variant.name;
    }

    function withOption(value, { product, combined }) {
        if (combined) return { ...value, add: [...template.combinedForms] };
        if (template.choices) return { ...value, add: [product] };
        if (template.forms && (!product || Object.hasOwn(template.forms, product))) {
            const add = product ? selectForm(template, value.add, product)
                : value.add.filter(item => !Object.hasOwn(template.forms, item));
            return { ...value, add };
        }
        const field = template.exclusions.includes(product) ? 'remove' : 'add';
        const current = value[field];
        const next = current.includes(product) ? current.filter(item => item !== product) : [...current, product];
        return { ...value, [field]: next };
    }

    function select(option) {
        selection = withOption(selection, option);
        recipe = recipeForSelection(selection);
        render();
    }

    function drawProducts(art, products) {
        for (const { product, icon: pair, picture } of [...products, ...controls]) {
            const id = pair ?? product;
            if (!id) continue;
            const icon = productIcon(art, id, recipe);
            picture.replaceChildren(...icon ? [icon] : []);
        }
    }

    function render() {
        const name = titleFor(recipe);
        if (heading.textContent !== name) heading.textContent = name;
        const base = template?.forms ? selectedForm(template, selection.add) ?? '' : selection.add[0];
        const combined = template && combinesForms(template, selection.add);
        for (const option of baseOptions) {
            option.control.checked = combined ? Boolean(option.combined) : base === option.product;
        }
        for (const { product, control } of extraOptions) control.checked = selection.add.includes(product);
        for (const { product, control } of withoutOptions) control.checked = selection.remove.includes(product);
        const products = recipe.ingredients.map(compositionRow);
        composition.replaceChildren(...products.map(item => item.row));
        renderCookingStages(stages, recipe);
        preview.render(recipe, albumVariant(selection.recipeId, selection)?.id,
            () => dishFrame(atlas, selection, template), art => drawProducts(art, products));
    }
}

export function renderUnavailable(container, { unavailable, similar, versions, change }) {
    const panel = el('section', 'str-confirm str-dish str-dish-unavailable');
    const content = el('div', 'str-dish-content');
    const heading = el('h2', 'str-heading', unavailable.name);
    heading.tabIndex = -1;
    content.append(el('p', 'str-dish-source', 'Блюдо из сцены'), heading,
        el('p', 'str-composition', unavailable.notice ?? 'Такого блюда пока нет в меню.'));
    const options = el('div', 'str-unavailable-options');
    for (const { name, pick } of versions) options.append(button('str-btn str-btn-alt', name, pick));
    for (const { name, pick } of similar) options.append(button('str-btn str-btn-alt', `Похожее: ${name}`, pick));
    content.append(options);
    const scroller = el('div', 'str-dish-scroll');
    scroller.append(content);
    const actions = el('div', 'str-dish-actions');
    actions.append(button('str-btn str-btn-alt', 'Выбрать другое', change));
    panel.append(scroller, actions);
    container.replaceChildren(panel);
    return heading;
}

export function createResultEditor(draft, source, line) {
    const panel = el('section', 'str-result-editor');
    const label = el('label', 'str-result-label', 'Итог для сообщения');
    const textarea = el('textarea', 'str-result-text');
    textarea.value = line;
    textarea.rows = 3;
    label.append(textarea);
    const feedback = el('div', 'str-result-feedback');
    feedback.setAttribute('role', 'status');
    let inserted = false;
    let blockedByCommand = false;
    let confirmedVersion;
    const insert = button('str-btn', 'Вставить итог в сообщение', () => {
        if (inserted) return;
        const { status, version } = draft.insert(source, textarea.value, confirmedVersion);
        blockedByCommand = status === 'command';
        confirmedVersion = version;
        inserted = status === 'inserted';
        textarea.readOnly = inserted;
        refresh();
    });

    function refresh() {
        let status = draft.status(source.chatKey);
        if (status !== 'ready') confirmedVersion = undefined;
        if (status === 'ready') {
            if (inserted) status = 'inserted';
            else if (!isSafeSummary(textarea.value)) status = 'invalid';
        }
        insert.disabled = status !== 'ready';
        const label = confirmedVersion === undefined ? 'Вставить итог в сообщение' : 'Сцена изменилась — всё равно вставить?';
        if (insert.textContent !== label) insert.textContent = label;
        const feedbackStatus = status === 'ready' && blockedByCommand ? 'command' : status;
        const message = DRAFT_MESSAGES[feedbackStatus] ?? '';
        if (feedback.textContent !== message) feedback.textContent = message;
        feedback.hidden = !message;
    }

    textarea.addEventListener('input', refresh);
    panel.append(label, insert, feedback);
    const dispose = draft.subscribe(refresh);
    refresh();
    return { panel, dispose };
}
