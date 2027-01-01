import { BALANCE } from '../core/balance.js?v=0.13.0';
import { assemble, cutGroup, dish, serve } from './popular-recipe-parts.js?v=0.13.0';

function heatDish(id, label, vessel, inputs, output, options = {}) {
    return { id, label, verb: 'heat', zone: 'heat', inputs, output,
        params: { vessel, product: output.split('.')[0], ...options } };
}

const ovenTiming = { targetSec: BALANCE.oven.center, events: [{ type: 'rotate', atProgress: 0.5 }] };

const lasagnaLayers = assemble('layer_lasagna', 'Собрать слои лазаньи', 'lasagna_layers',
    ['lasagna_sheets', 'meat_sauce', 'cheese'], 'lasagna.layered');
const bakeLasagna = heatDish('bake_lasagna', 'Запечь лазанью', 'oven', [lasagnaLayers.output], 'lasagna.baked', ovenTiming);
const lasagna = dish('lasagna', 'Лазанья', lasagnaLayers.inputs,
    [lasagnaLayers, bakeLasagna, serve('lasagna', [bakeLasagna.output])],
    bakeLasagna.output, { layer_lasagna: 0.35, bake_lasagna: 0.65 }, 'golden');

const foldKhinkali = {
    id: 'fold_khinkali', label: 'Собрать складки хинкали', verb: 'shape', zone: 'table',
    inputs: ['ready_dough', 'mince'], output: 'khinkali.shaped', params: { form: 'khinkali', presses: 3 },
};
const boilKhinkali = heatDish('boil_khinkali', 'Сварить хинкали', 'pot',
    [foldKhinkali.output, 'water'], 'khinkali.boiled', { targetSec: BALANCE.heat.center, autoOutcome: 'burnt' });
const khinkali = dish('khinkali', 'Хинкали', [...foldKhinkali.inputs, 'water'],
    [foldKhinkali, boilKhinkali, serve('khinkali', [boilKhinkali.output])],
    boilKhinkali.output, { fold_khinkali: 0.4, boil_khinkali: 0.6 }, 'golden');

const cutChicken = cutGroup('cut_nuggets', 'Нарезать курицу кусочками', ['chicken'], 'nuggets.cut', [['chicken', 'chunks']]);
const breadNuggets = assemble('bread_nuggets', 'Обвалять курицу в сухарях', 'nuggets_breading',
    [cutChicken.output, 'breadcrumbs'], 'nuggets.breaded');
const fryNuggets = heatDish('fry_nuggets', 'Обжарить наггетсы', 'fryer', [breadNuggets.output], 'nuggets.fried',
    { targetSec: BALANCE.fryer.center });
const nuggets = dish('nuggets', 'Наггетсы с соусами', ['chicken', 'breadcrumbs', 'ketchup', 'mustard'],
    [cutChicken, breadNuggets, fryNuggets, serve('nuggets', [fryNuggets.output, 'ketchup', 'mustard'])],
    fryNuggets.output, { cut_nuggets: 0.2, bread_nuggets: 0.2, fry_nuggets: 0.6 }, 'golden');

const cutWedges = cutGroup('cut_wedges', 'Нарезать картофель дольками', ['potato'], 'wedges.cut', [['potato', 'wedges']]);
const seasonWedges = assemble('season_wedges', 'Приправить дольки', 'wedges_seasoning',
    [cutWedges.output, 'paprika'], 'wedges.seasoned');
const bakeWedges = heatDish('bake_wedges', 'Запечь дольки', 'oven', [seasonWedges.output], 'wedges.baked', ovenTiming);
const wedges = dish('wedges', 'Картошка по-деревенски', ['potato', 'paprika'],
    [cutWedges, seasonWedges, bakeWedges, serve('wedges', [bakeWedges.output])],
    bakeWedges.output, { cut_wedges: 0.25, season_wedges: 0.15, bake_wedges: 0.6 }, 'golden');

export const OVEN_AND_SNACK_RECIPES = { lasagna, khinkali, nuggets, wedges };
