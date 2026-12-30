const GROUPS = {
    'serving-world': ['tacos', 'steak', 'tom_yum', 'shawarma'],
    'serving-twelve': ['spicy_cream_noodles', 'baked_mussels', 'risotto', 'popcorn'],
    'serving-table': ['cupcakes', 'pizza', 'olivier', 'pancakes', 'veg_salad'],
    'serving-bowls': ['veg_soup', 'beet_soup', 'semolina_porridge', 'moon_porridge', 'chicken_broth', 'glowcap_soup'],
};

export const SERVING_ART_SOURCES = Object.keys(GROUPS);
export const SERVING_ART = Object.fromEntries(
    Object.entries(GROUPS).flatMap(([source, recipes]) => recipes.map(recipe => [recipe, source])),
);

export const SERVING_FINISH_SOURCE = 'serving-finish';
export const SERVING_FINISH_RECIPES = new Set([
    'charlotte', 'cookies', 'medovik', 'rolls',
    'burger', 'carbonara', 'chicken_broth', 'cupcakes', 'doughnuts', 'moon_porridge',
    'pelmeni', 'syrniki', 'vareniki', 'blini', 'semolina_porridge', 'mashed_potatoes',
    'pancakes', 'cookie_trifle', 'fried_potatoes', 'omelette', 'omelette_plain',
]);

export const SERVING_PORTION_SOURCE = 'serving-portions';
export const SERVING_TRANSFER_SOURCE = 'serving-transfers';
export const TRANSFER_RECIPES = new Set([
    'burger', 'caesar', 'carbonara', 'chebureki', 'cupcakes', 'doughnuts', 'olivier',
    'pancakes', 'pilaf', 'pizza', 'rolls', 'shawarma', 'tiramisu',
]);
export const LAYERED_RECIPES = new Set([
    'herring_coat', 'mimosa', 'medovik', 'mulled_drink', 'meatballs_mash',
    'blini', 'sprat_toasts', 'lasagna', 'khinkali', 'nuggets', 'wedges', 'tacos', 'roast_chicken', 'steak',
    'mashed_potatoes', 'vareniki', 'pelmeni', 'cocoa',
    'spicy_cream_noodles', 'baked_mussels', 'risotto', 'chicken_broth',
]);
