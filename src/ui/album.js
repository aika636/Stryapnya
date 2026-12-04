import { albumCardId, albumEntry, albumVariant, albumVariantFromId, dishFromAlbumCard, toggleAlbumFavorite } from '../core/album.js?v=0.10.0';
import { starsText } from '../core/score.js?v=0.10.0';
import { titlesForRecipe } from '../core/titles.js?v=0.10.0';
import { CATALOG, FAMILIES } from '../data/catalog.js?v=0.10.0';
import { selectionFor } from '../data/catalog-selection.js?v=0.10.0';
import { button, el } from './dom.js?v=0.10.0';
import { sourcesForRecipe } from './atlas.js?v=0.10.0';
import { drawFinale, finalePlate } from './finale.js?v=0.10.0';
import { saveFinalePng } from './finale-export.js?v=0.10.0';
import { icon, portionFrame } from './portions.js?v=0.10.0';

const DATE_FORMAT = new Intl.DateTimeFormat('ru', { dateStyle: 'medium' });
const FORM_NAMES = { cookie_round: 'Круг', cookie_star: 'Звезда', cookie_heart: 'Сердце' };

function variantNote(variant) {
    return variant.recipe.quick ? 'Быстрая партия' : FORM_NAMES[variant.form];
}

function albumVariants(album, family) {
    const variants = new Map();
    for (const { recipeId, add, remove } of family.variants) {
        const selection = selectionFor(recipeId, { ...(add && { add }), ...(remove && { remove }) });
        const variant = albumVariant(recipeId, selection);
        variants.set(variant.id, variant);
    }
    const quick = CATALOG.find(entry => entry.family === family.id && entry.quickId)?.quickId;
    if (quick) {
        const variant = albumVariant(quick);
        variants.set(variant.id, variant);
    }
    for (const id of Object.keys(album.recipes[family.id] ?? {})) {
        if (!variants.has(id)) variants.set(id, albumVariantFromId(id));
    }
    return variants.values();
}

function starsNode(stars) {
    const node = el('div', 'str-stars', starsText(stars));
    node.setAttribute('aria-label', `Звёзд: ${stars} из 5`);
    return node;
}

function cardTitle(card, titles) {
    return titles.find(title => title.id === card.title).name;
}

function labelRow(card) {
    const labels = el('div', 'str-labels');
    for (const label of card.labels) labels.append(el('span', 'str-chip', label));
    return labels;
}

function showPicture(atlas, recipe, dish, canvas) {
    const ctx = canvas.getContext('2d');
    if (ctx) drawFinale(ctx, atlas, recipe, dish);
}

function resultCard(card, titles) {
    const info = el('div', 'str-card str-album-result');
    info.append(el('div', 'str-ctitle', cardTitle(card, titles)), starsNode(card.stars));
    if (card.labels.length) info.append(labelRow(card));
    info.append(el('div', 'str-score-details', `Техника: ${Math.round(card.technique * 100)}%`),
        el('div', 'str-album-date', DATE_FORMAT.format(card.date)));
    return info;
}

export function albumFavoriteButton(store, variant, card) {
    const favorite = button('str-btn str-btn-alt str-album-star', '', () => {
        const result = store.update(album => toggleAlbumFavorite(album, variant, card));
        if (result) showPressed(result.pressed);
    });
    favorite.setAttribute('aria-label', 'В альбом');
    function showPressed(pressed) {
        favorite.textContent = pressed ? '★ В альбоме' : '☆ В альбом';
        favorite.setAttribute('aria-pressed', String(pressed));
    }
    const entry = albumEntry(store.read(), variant);
    showPressed(entry?.favorites.some(item => albumCardId(item) === albumCardId(card)) ?? false);
    return favorite;
}

export function createAlbumView(panel, { atlas, store, cook, onNavigate }) {
    let activeVariant = null;
    let activeFavorite = null;
    let scroll = 0;
    let detailScroll = 0;
    let observer;
    let page;

    function reset(name) {
        observer?.disconnect();
        page = el('section', 'str-album-page');
        const heading = el('h2', 'str-heading', name);
        heading.tabIndex = -1;
        page.append(heading);
        panel.replaceChildren(page);
        onNavigate();
        return heading;
    }

    function drawIcon(slot, variant) {
        const frame = portionFrame({ id: variant.recipe.components[0].result });
        const sources = sourcesForRecipe(variant.recipe);
        async function paint() {
            if (!atlas.has(frame)) await atlas.load(sources);
            if (slot.isConnected) slot.replaceChildren(icon(atlas, frame));
        }
        if (observer) {
            slot.paint = paint;
            observer.observe(slot);
        } else void paint();
    }

    function showGrid(returnVariant) {
        activeVariant = activeFavorite = null;
        const heading = reset('Альбом блюд');
        const grid = el('div', 'str-album-grid');
        const album = store.read();
        let returnButton;
        if (typeof IntersectionObserver === 'function') {
            observer = new IntersectionObserver((items, currentObserver) => {
                for (const item of items) {
                    if (!item.isIntersecting) continue;
                    currentObserver.unobserve(item.target);
                    void item.target.paint();
                }
            }, { root: panel });
        }
        for (const family of FAMILIES) {
            for (const variant of albumVariants(album, family)) {
                const { recipe } = variant;
                const entry = albumEntry(album, variant);
                const total = titlesForRecipe(recipe).length;
                const tile = button('str-album-tile', '', () => {
                    scroll = panel.scrollTop;
                    showVariant(variant);
                });
                tile.dataset.strAlbumVariant = variant.id;
                const art = el('span', `str-album-icon${entry ? '' : ' str-album-silhouette'}`);
                art.setAttribute('aria-hidden', 'true');
                tile.append(art, el('span', 'str-album-tile-name', recipe.name));
                const note = variantNote(variant);
                if (note) tile.append(el('span', 'str-album-note', note));
                if (entry?.best) tile.append(starsNode(entry.best.stars));
                else tile.append(el('span', 'str-album-note', entry ? 'Нет результата' : 'Ещё не готовили'));
                tile.append(el('span', 'str-album-count', `${entry?.titles.length ?? 0} из ${total} титулов`));
                grid.append(tile);
                drawIcon(art, variant);
                if (variant.id === returnVariant?.id) returnButton = tile;
            }
        }
        page.append(grid);
        panel.scrollTop = scroll;
        (returnButton ?? heading).focus({ preventScroll: true });
    }

    function addPicture(container, recipe, card, afterDraw) {
        const canvas = finalePlate(recipe.name);
        const dish = dishFromAlbumCard(card, recipe);
        container.prepend(canvas);
        const paint = () => {
            showPicture(atlas, recipe, dish, canvas);
            afterDraw?.(dish);
        };
        const sources = sourcesForRecipe(recipe);
        if (atlas.hasSources(sources)) paint();
        else void atlas.load(sources).then(() => { if (canvas.isConnected) paint(); });
    }

    function titlesSection(titles, opened) {
        const section = el('section', 'str-album-section');
        const list = el('ul', 'str-album-titles');
        for (const title of titles) list.append(el('li', null, opened.includes(title.id) ? title.name : '???'));
        section.append(el('h3', 'str-choice-label', `Титулы · ${opened.length} из ${titles.length}`), list);
        return section;
    }

    function favoritesSection(variant, favorites, titles) {
        const section = el('section', 'str-album-section');
        section.append(el('h3', 'str-choice-label', 'Избранное'));
        if (!favorites.length) {
            section.append(el('p', 'str-album-empty', 'Сохрани карточку звёздочкой после подачи.'));
            return section;
        }
        const grid = el('div', 'str-album-grid');
        for (const card of favorites) {
            const tile = button('str-album-tile str-album-favorite', '', () => {
                detailScroll = panel.scrollTop;
                showFavorite(variant, card);
            });
            tile.dataset.strAlbumCard = albumCardId(card);
            grid.append(tile);
            tile.append(el('span', 'str-album-tile-name', cardTitle(card, titles)), starsNode(card.stars));
            addPicture(tile, variant.recipe, card);
        }
        section.append(grid);
        return section;
    }

    function showVariant(variant, returnCard) {
        activeVariant = variant;
        activeFavorite = null;
        const { recipe } = variant;
        const heading = reset(recipe.name);
        const titles = titlesForRecipe(recipe);
        const entry = albumEntry(store.read(), variant);
        const note = variantNote(variant);
        if (note) page.append(el('div', 'str-album-note', note));
        if (entry?.best) {
            const result = el('section', 'str-album-section');
            result.append(el('h3', 'str-choice-label', 'Лучший результат'));
            const artwork = el('div', 'str-album-artwork');
            result.append(artwork, resultCard(entry.best, titles));
            page.append(result);
            addPicture(artwork, recipe, entry.best);
        } else page.append(el('p', 'str-album-empty', entry ? 'Нет сохранённого результата' : 'Ещё не готовили'));
        page.append(button('str-btn', 'Готовить', () => cook(variant)),
            titlesSection(titles, entry?.titles ?? []), favoritesSection(variant, entry?.favorites ?? [], titles));
        panel.scrollTop = returnCard ? detailScroll : 0;
        const target = returnCard && [...page.querySelectorAll('.str-album-favorite')]
            .find(tile => tile.dataset.strAlbumCard === albumCardId(returnCard));
        (target || heading).focus({ preventScroll: true });
    }

    function showFavorite(variant, card) {
        activeFavorite = card;
        const { recipe } = variant;
        const heading = reset(recipe.name);
        const artwork = el('div', 'str-album-artwork');
        const titles = titlesForRecipe(recipe);
        let dish;
        const save = button('str-btn str-save-png', 'Сохранить картинку', () => saveFinalePng(atlas, recipe, dish, {
            ...card, title: cardTitle(card, titles),
        }));
        save.disabled = true;
        const remove = button('str-btn str-btn-alt', 'Убрать из избранного', () => {
            store.update(album => {
                const saved = albumEntry(album, variant)?.favorites.some(item => albumCardId(item) === albumCardId(card));
                return saved ? toggleAlbumFavorite(album, variant, card) : { album };
            });
            showVariant(variant, card);
        });
        const actions = el('div', 'str-album-actions');
        actions.append(save, remove);
        page.append(artwork, resultCard(card, titles), actions);
        addPicture(artwork, recipe, card, restored => {
            dish = restored;
            save.disabled = false;
        });
        panel.scrollTop = 0;
        heading.focus({ preventScroll: true });
    }

    return {
        open() {
            scroll = 0;
            showGrid();
        },
        backLabel() {
            return activeVariant ? '‹ Назад' : '‹ Блюда';
        },
        back() {
            if (activeFavorite) showVariant(activeVariant, activeFavorite);
            else if (activeVariant) showGrid(activeVariant);
            else return false;
            return true;
        },
        close() {
            observer?.disconnect();
            panel.replaceChildren();
        },
    };
}
