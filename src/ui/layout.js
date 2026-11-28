/** Сохраняем целый масштаб и обрезаем только декоративный верх, до 60 логических px. */
export function sceneLayout(width, height) {
    const scale = Math.max(1, Math.floor(width / 180));
    const viewTop = Math.min(60, Math.max(0, Math.ceil(240 - height / scale)));
    return { scale, viewTop, width: 180 * scale, height: (240 - viewTop) * scale };
}
