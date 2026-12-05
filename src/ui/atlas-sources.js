export const ALBUM_THUMB_SOURCES = [
    'sweets-thumbs',
    'dumplings-thumbs',
    'bowls-depth-thumbs',
    'fries-thumbs',
    'staples-thumbs',
    'album-thumbs',
];

// Порядок совпадает с приоритетом отрисовки при совпадении ключей.
export const SOURCE_PRIORITY = [
    'cookie-table',
    'lemonade-table',
    'punch-table',
    'moon-table',
    'trifle-table',
    'pantry',
    'pelmeni-syrniki',
    'glowcap-cuts',
    'pour',
    'pour-batter',
    'pour-milk',
    'pour-semolina',
    'staples',
    'staples-buckwheat',
    'staples-pasta',
    'dishes-dragon-egg',
    'pan-eggs',
    'egg-and-cuts',
    'bowls-depth',
    'depth-blini-batter',
    'depth-broth',
    'depth-charlotte',
    'depth-curd',
    'depth-dough',
    'depth-mince',
    'depth-porridge',
    'depth-salad',
    'depth-soups',
    'pan-omelette',
    'fries',
    'cloudy-soups',
    'skim',
    'broth',
    'garnishes',
    'cookies',
    'dumplings',
    'breakfast',
    'breakfast-blini',
    'breakfast-porridge',
    'dessert',
    'cut-apple',
    'cut-beet',
    'cut-bread',
    'cut-carrot',
    'cut-cucumber',
    'cut-herbs',
    'cut-meat',
    'cut-mushroom',
    'cut-onion',
    'food',
    'plate-compote',
    'plate-meat',
    'plate-omelette',
    'plate-salad',
    'plate-soups',
    'plate-toast',
    'kitchen2',
    'station-heat',
    'stations',
    'kitchen',
    'kitchen-classic',
    'atlas',
    'baking',
    'baking-apple',
    'baking-bread',
    'baking-cabbage',
    'baking-pastries',
    ...ALBUM_THUMB_SOURCES,
];

export const MENU_SOURCES = ['kitchen'];

export const DISH_SOURCES = {
    apple_compote: [
        'atlas', 'cut-apple', 'food', 'kitchen', 'kitchen-classic', 'kitchen2', 'plate-compote',
        'station-heat', 'stations',
    ],
    beet_soup: [
        'atlas', 'bowls-depth', 'cloudy-soups', 'cut-beet', 'cut-carrot', 'cut-onion', 'depth-soups', 'food',
        'kitchen', 'kitchen-classic', 'kitchen2', 'plate-soups', 'skim', 'station-heat', 'stations',
    ],
    blini: [
        'atlas', 'bowls-depth', 'breakfast', 'breakfast-blini', 'depth-blini-batter', 'egg-and-cuts', 'food',
        'kitchen-classic', 'kitchen2', 'pantry', 'pour-batter', 'station-heat', 'stations',
    ],
    buckwheat_mushrooms: [
        'atlas', 'bowls-depth', 'cut-herbs', 'cut-mushroom', 'cut-onion', 'food', 'kitchen-classic',
        'kitchen2', 'staples', 'staples-buckwheat', 'station-heat', 'stations',
    ],
    charlotte: [
        'baking', 'bowls-depth', 'cut-apple', 'depth-charlotte', 'dessert', 'egg-and-cuts', 'food',
        'kitchen-classic', 'kitchen2', 'pantry', 'station-heat', 'stations',
    ],
    cheese_sandwich: [
        'atlas', 'cut-bread', 'egg-and-cuts', 'food', 'kitchen', 'kitchen-classic', 'kitchen2',
        'plate-toast', 'station-heat', 'stations',
    ],
    chicken_broth: [
        'atlas', 'bowls-depth', 'broth', 'cut-carrot', 'cut-onion', 'depth-broth', 'food', 'kitchen-classic',
        'kitchen2', 'skim', 'station-heat', 'stations',
    ],
    cookie_trifle: [
        'bowls-depth', 'kitchen-classic', 'kitchen2', 'stations', 'trifle-table',
    ],
    cookies: [
        'baking', 'bowls-depth', 'cookie-table', 'cookies', 'food', 'garnishes', 'kitchen-classic',
        'kitchen2', 'station-heat', 'stations',
    ],
    dragon_egg: [
        'atlas', 'dishes-dragon-egg', 'food', 'kitchen-classic', 'kitchen2', 'station-heat', 'stations',
    ],
    dragon_punch: [
        'kitchen-classic', 'kitchen2', 'lemonade-table', 'punch-table', 'station-heat', 'stations',
    ],
    fried_egg: [
        'atlas', 'cut-herbs', 'egg-and-cuts', 'food', 'kitchen-classic', 'kitchen2', 'pan-eggs', 'pantry',
        'station-heat', 'stations',
    ],
    fries: [
        'atlas', 'food', 'fries', 'kitchen-classic', 'kitchen2', 'station-heat', 'stations',
    ],
    glowcap_soup: [
        'atlas', 'dessert', 'food', 'glowcap-cuts', 'kitchen-classic', 'kitchen2', 'station-heat',
        'stations',
    ],
    home_bread: [
        'baking', 'baking-bread', 'bowls-depth', 'depth-dough', 'egg-and-cuts', 'food', 'kitchen-classic',
        'kitchen2', 'pantry', 'station-heat', 'stations',
    ],
    hot_sandwich: [
        'atlas', 'cut-bread', 'cut-herbs', 'cut-mushroom', 'egg-and-cuts', 'food', 'kitchen',
        'kitchen-classic', 'kitchen2', 'plate-toast', 'station-heat', 'stations',
    ],
    lemonade: [
        'food', 'kitchen-classic', 'kitchen2', 'lemonade-table', 'pour', 'stations',
    ],
    meat_bites: [
        'atlas', 'cut-meat', 'food', 'kitchen', 'kitchen-classic', 'kitchen2', 'plate-meat', 'station-heat',
        'stations',
    ],
    meat_with_fries: [
        'atlas', 'cut-meat', 'food', 'fries', 'kitchen', 'kitchen-classic', 'kitchen2', 'plate-meat',
        'station-heat', 'stations',
    ],
    moon_porridge: [
        'atlas', 'bowls-depth', 'breakfast', 'kitchen-classic', 'kitchen2', 'moon-table', 'station-heat',
        'stations',
    ],
    mushroom_toast: [
        'atlas', 'cut-bread', 'cut-mushroom', 'food', 'kitchen', 'kitchen-classic', 'kitchen2',
        'plate-toast', 'station-heat', 'stations',
    ],
    omelette: [
        'atlas', 'bowls-depth', 'egg-and-cuts', 'food', 'kitchen', 'kitchen-classic', 'kitchen2',
        'pan-omelette', 'pantry', 'plate-omelette', 'station-heat', 'stations',
    ],
    omelette_plain: [
        'atlas', 'bowls-depth', 'cut-herbs', 'cut-mushroom', 'egg-and-cuts', 'food', 'kitchen',
        'kitchen-classic', 'kitchen2', 'pan-omelette', 'pantry', 'plate-omelette', 'station-heat',
        'stations',
    ],
    pasta_cheese: [
        'atlas', 'bowls-depth', 'egg-and-cuts', 'food', 'kitchen-classic', 'kitchen2', 'staples',
        'staples-pasta', 'station-heat', 'stations',
    ],
    pelmeni: [
        'atlas', 'bowls-depth', 'depth-mince', 'dumplings', 'kitchen-classic', 'kitchen2', 'pantry',
        'pelmeni-syrniki', 'station-heat', 'stations',
    ],
    pirozhki_apple: [
        'baking', 'baking-apple', 'baking-pastries', 'bowls-depth', 'cut-apple', 'depth-dough',
        'egg-and-cuts', 'food', 'kitchen-classic', 'kitchen2', 'pantry', 'station-heat', 'stations',
    ],
    pirozhki_cabbage: [
        'baking', 'baking-cabbage', 'baking-pastries', 'bowls-depth', 'depth-dough', 'egg-and-cuts', 'food',
        'kitchen-classic', 'kitchen2', 'pantry', 'station-heat', 'stations',
    ],
    quick_salad: [
        'bowls-depth', 'cut-cucumber', 'depth-salad', 'egg-and-cuts', 'food', 'kitchen', 'kitchen-classic',
        'kitchen2', 'plate-salad', 'stations',
    ],
    semolina_porridge: [
        'atlas', 'bowls-depth', 'breakfast', 'breakfast-porridge', 'depth-porridge', 'garnishes',
        'kitchen-classic', 'kitchen2', 'pantry', 'pour-milk', 'pour-semolina', 'station-heat', 'stations',
    ],
    syrniki: [
        'atlas', 'bowls-depth', 'depth-curd', 'dumplings', 'egg-and-cuts', 'food', 'kitchen-classic',
        'kitchen2', 'pantry', 'pelmeni-syrniki', 'station-heat', 'stations',
    ],
    toast_plain: [
        'atlas', 'cut-bread', 'cut-mushroom', 'egg-and-cuts', 'food', 'kitchen', 'kitchen-classic',
        'kitchen2', 'plate-toast', 'station-heat', 'stations',
    ],
    veg_salad: [
        'bowls-depth', 'cut-cucumber', 'cut-herbs', 'cut-onion', 'depth-salad', 'egg-and-cuts', 'food',
        'kitchen', 'kitchen-classic', 'kitchen2', 'plate-salad', 'stations',
    ],
    veg_soup: [
        'atlas', 'bowls-depth', 'cloudy-soups', 'cut-carrot', 'cut-onion', 'depth-soups', 'food', 'kitchen',
        'kitchen-classic', 'kitchen2', 'plate-soups', 'skim', 'station-heat', 'stations',
    ],
};
