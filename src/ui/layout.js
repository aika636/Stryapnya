const SCENE_WIDTH_PX = 180;
const SCENE_HEIGHT_PX = 240;
const MAX_VIEW_TOP_PX = 60;

/** Обрезаем только декоративный верх, до 60 логических px. */
export function sceneLayout(width, height, fillWidth = false) {
    const widthScale = width / SCENE_WIDTH_PX;
    const scale = fillWidth ? Math.min(widthScale, height / (SCENE_HEIGHT_PX - MAX_VIEW_TOP_PX))
        : Math.max(1, Math.floor(widthScale));
    const crop = SCENE_HEIGHT_PX - height / scale;
    const viewTop = Math.min(MAX_VIEW_TOP_PX, Math.max(0, fillWidth ? crop : Math.ceil(crop)));
    return { scale, viewTop, width: SCENE_WIDTH_PX * scale, height: (SCENE_HEIGHT_PX - viewTop) * scale };
}
