import { HIDDEN_FAMILIES } from './hidden-dishes.js?v=0.11.0';

const CATEGORIES = [
    {
        id: 'breakfast', name: 'Завтраки',
        families: ['fried_egg', 'omelette', 'syrniki', 'pancakes', 'blini', 'semolina_porridge', 'toast', 'sandwich', 'avocado_toast'],
    },
    { id: 'soups', name: 'Супы', families: ['soup', 'chicken_broth', 'tom_yum', 'ramen', 'okroshka'] },
    { id: 'snacks', name: 'Салаты и закуски', families: ['caesar', 'salad', 'olivier', 'herring_coat', 'mimosa', 'sprat_toasts', 'rolls', 'baked_mussels'] },
    {
        id: 'mains', name: 'Основные блюда',
        families: [
            'steak', 'roast_chicken', 'meat', 'shashlik', 'mashed_potatoes', 'meatballs_mash', 'pilaf', 'fried_potatoes',
            'buckwheat', 'wok', 'lasagna', 'carbonara', 'pasta', 'spicy_cream_noodles', 'risotto',
        ],
    },
    {
        id: 'fast_food', name: 'Фастфуд',
        families: ['burger', 'pizza', 'tacos', 'shawarma', 'chebureki', 'nuggets', 'fryer', 'wedges', 'popcorn'],
    },
    { id: 'dumplings', name: 'Пельмени и вареники', families: ['pelmeni', 'vareniki', 'khinkali'] },
    { id: 'bakery', name: 'Выпечка', families: ['home_bread', 'pirozhki', 'khachapuri', 'charlotte', 'cookies', 'gingerbread', 'cupcakes', 'doughnuts'] },
    { id: 'desserts', name: 'Десерты', families: ['sundae', 'fondant', 'tiramisu', 'cookie_trifle', 'waffles', 'medovik', 'cheesecake'] },
    { id: 'drinks', name: 'Напитки', families: ['lemonade', 'compote', 'milkshake', 'latte', 'cocoa', 'mulled_drink'] },
    {
        id: 'fantasy', name: 'Фэнтезийная кухня',
        families: ['dragon_punch', 'dragon_egg', 'moon_porridge', 'glowcap_soup', 'gnome_pockets'],
    },
];

export const MENU_CATEGORIES = CATEGORIES.map(category => ({
    ...category, families: category.families.filter(id => !HIDDEN_FAMILIES.has(id)),
}));
