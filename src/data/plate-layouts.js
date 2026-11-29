// Координаты центров в сцене 180×240, радиусы — в логических px.
export const PLATE = { x: 90, y: 156, radiusX: 47, radiusY: 25 };

export const PLATE_LAYOUTS = {
    single: {
        frame: 'serve.plate',
        zones: [{ id: 'main', x: 90, y: 156, radiusX: 27, radiusY: 16 }],
        homes: [{ x: 90, y: 204 }],
    },
    main_and_side: {
        frame: 'serve.plate',
        zones: [
            { id: 'main', x: 71, y: 156, radiusX: 17, radiusY: 15 },
            { id: 'side', x: 109, y: 156, radiusX: 17, radiusY: 15 },
        ],
        homes: [{ x: 53, y: 204 }, { x: 127, y: 204 }],
    },
    bowl: {
        frame: 'serve.bowl',
        zones: [{ id: 'main', x: 90, y: 156, radiusX: 28, radiusY: 16 }],
        homes: [{ x: 90, y: 204 }],
    },
};
