# Архитектура

Без сборки, ES-модули. Слои:
- `src/core/` — чистая логика без DOM и ST, тесты под `node --test`.
- `src/data/` — данные: `ingredients.js`, `recipes.js` (обычные JS-объекты, только идентификаторы и числа).
- `src/ui/` — окно, сцена, атлас спрайтов (canvas).
- `index.js` — подключение к SillyTavern (пункт в меню палочки).

## Глагол
Интерфейс и список глаголов — `docs/verbs.md`. Реестр: `src/core/verbs/index.js`.

## Рецепт
Граф шагов (`src/data/recipes.js`):
- `ingredients` — id продуктов из `ingredients.js`;
- `components` — `{ id, role: base|binder|addition, required, result, qualityWeight, technique: { stepId: вес } }`;
  `qualityWeight` компонентов и `technique` внутри компонента — в сумме 1;
- `steps` — `{ id, verb, zone, inputs, output, params }`; вход — ингредиент или выход другого шага;
- `requirements` — `{ component, state, weight }`; `state` проверяется по тегам результата самого шага компонента;
- `scoring` — `criticalBaseTags`, `criticalBaseStarCap`, `missingBaseStarCap`, `incompatibleExtras`.

`validateRecipe(recipe, { verbs, ingredients })` (`core/recipe.js`) возвращает список ошибок: повторы id,
висячие входы, непроизводимые результаты, веса, неизвестные глаголы и типы событий, циклы.

Рецепты MVP: `fries`, `meat_with_fries`, `omelette`, `veg_soup`. Нарезка, переворот, смешивание и сборка
пока заглушки, поэтому нарезка во «фри» не входит в `technique`.

## Сессия (`core/session.js`)
Состояние готовки одного блюда, функции чистые, неверное действие — исключение.
- `createSession(recipe, seed)`, `takeIngredient(s, id)` — порция на подносе (каждый ингредиент один раз);
- `availableSteps(s)` — шаги, чьи входы лежат на подносе и которые не сделаны и не идут;
- `startStep` забирает входы и создаёт состояние глагола (seed = `deriveSeed(seed, stepId)`); одна активная операция;
- `stepActive(s, dt, input)` — по `isDone` выход ложится на поднос: теги входов объединяются с тегами результата,
  критичность наследуется (соус не стирает уголь); качество шага записывается в `done[stepId]`;
- `runStub(s, stepId, quality)` — пройти заглушку целиком; `s.last` — состояние последнего завершённого шага;
- `serve(s)` — итог для оценки: компоненты (`produced`, `quality`, теги, критичность), `P`, несовместимые добавки.
  Недоделанное подавать можно.

## Оценка (`core/score.js`, числа — `balance.score`)
`S = clamp(75T + 20R + 5P − B, 0, 100)`, звёзды = S / 20 с округлением до половинки.
- `T = Σ qualityWeightᵢ · qᵢ`; `qᵢ` — взвешенное по `technique` качество шагов компонента; отсутствующий
  компонент — 0, без перенормировки;
- `R` — доля выполненных требований (нет требований — 1); `P` — среднее качество шагов `assemble` (нет — 1);
- `B` — по 5 за каждую использованную `incompatibleExtras`, не больше 10;
- потолок 2★ (S ≤ 40): у основы критический признак или тег из `criticalBaseTags`, либо пропущена обязательная основа.

`titleForDish` (`core/titles.js`): провал основы → её титул; иначе по метке основы; иначе общий по звёздам.
`scoreFryer` и `titleFor` — оценка и титул одиночного результата фритюра.
