import { assemble, cutGroup, dish } from './popular-recipe-parts.js?v=0.11.0';

function heat(id, label, inputs, output, targetSec, vessel = 'pot') {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output,
        params: { vessel, product: vessel === 'oven' ? 'baked_mussels' : id, targetSec, windowSec: 3 } };
}

function transfer(id, label, inputs, output = 'dish') {
    return assemble(id, label, id, inputs, output, output === 'dish' ? 'serve' : 'table');
}

const mussels = dish('baked_mussels', 'Запечённые мидии',
    ['mussel_halves', 'garlic_cream_sauce', 'grated_parmesan', 'lemon_wedge'], [
        transfer('mussels_tray', 'Разложить мидии на противне', ['mussel_halves'], 'mussels.tray'),
        transfer('mussels_sauce', 'Наполнить раковины чесночным соусом', ['mussels.tray', 'garlic_cream_sauce'], 'mussels.sauced'),
        transfer('mussels_cheese', 'Посыпать мидии тёртым сыром', ['mussels.sauced', 'grated_parmesan'], 'mussels.cheese'),
        heat('mussels_bake', 'Запечь мидии в духовке', ['mussels.cheese'], 'mussels.baked', 9, 'oven'),
        transfer('mussels_serve', 'Выложить мидии и положить лимон', ['mussels.baked', 'lemon_wedge']),
    ], 'mussels.baked', { mussels_tray: 0.10, mussels_sauce: 0.20, mussels_cheese: 0.10, mussels_bake: 0.60 }, 'twelve_golden');

const risotto = dish('risotto', 'Ризотто',
    ['onion', 'arborio_rice', 'risotto_oil', 'hot_stock', 'grated_parmesan', 'butter'], [
        cutGroup('risotto_cut', 'Мелко нарезать лук для ризотто', ['onion'], 'risotto.onion', [['onion', 'dice']]),
        heat('risotto_toast', 'Обжарить лук и рис на масле', ['risotto_oil', 'risotto.onion', 'arborio_rice'], 'risotto.toasted', 6),
        heat('risotto_broth', 'Подливать бульон порциями и мешать', ['risotto.toasted', 'hot_stock'], 'risotto.cooked', 16),
        transfer('risotto_finish', 'Вмешать пармезан и масло', ['risotto.cooked', 'grated_parmesan', 'butter'], 'risotto.finished'),
        transfer('risotto_serve', 'Выложить ризотто на широкую тарелку', ['risotto.finished']),
    ], 'risotto.finished', { risotto_cut: 0.10, risotto_toast: 0.15, risotto_broth: 0.60, risotto_finish: 0.15 }, 'twelve_golden');

const popcorn = dish('popcorn', 'Попкорн',
    ['popcorn_oil_bottle', 'popping_corn', 'fine_salt'], [
        transfer('popcorn_oil', 'Влить масло в кастрюлю', ['popcorn_oil_bottle'], 'popcorn.oiled'),
        transfer('popcorn_kernels', 'Засыпать зёрна и накрыть крышкой', ['popcorn.oiled', 'popping_corn'], 'popcorn.covered'),
        heat('popcorn_pop', 'Прогреть и встряхивать кастрюлю', ['popcorn.covered'], 'popcorn.popped', 9),
        transfer('popcorn_salt', 'Посолить попкорн', ['popcorn.popped', 'fine_salt'], 'popcorn.salted'),
        transfer('popcorn_serve', 'Пересыпать попкорн в миску', ['popcorn.salted']),
    ], 'popcorn.salted', { popcorn_oil: 0.10, popcorn_kernels: 0.10, popcorn_pop: 0.70, popcorn_salt: 0.10 }, 'twelve_golden');

export const PARTY_TWELVE_RECIPES = { baked_mussels: mussels, risotto, popcorn };
