function hasBasketLayers(atlas) {
    return atlas.has?.('basket.back') && atlas.has('basket.front');
}

export function drawBasketBack(ctx, atlas, x, y) {
    atlas.draw(ctx, hasBasketLayers(atlas) ? 'basket.back' : 'basket.up', x, y);
}

export function drawBasketFront(ctx, atlas, x, y) {
    if (hasBasketLayers(atlas)) atlas.draw(ctx, 'basket.front', x, y);
}

export function drawBasketFood(ctx, atlas, state, x, y, product = 'fries') {
    const frame = `${product}.basket.${state}`;
    if (atlas.has?.(frame)) atlas.draw(ctx, frame, x, y);
    else atlas.draw(ctx, `fries.${state}`, x, y - 5);
}
