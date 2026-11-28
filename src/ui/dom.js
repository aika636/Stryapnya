export function el(tag, cls, text) {
    const node = document.createElement(tag);
    node.dataset.strOwn = '1';
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

export function button(cls, text, action) {
    const node = el('button', cls, text);
    node.type = 'button';
    if (action) node.addEventListener('click', action);
    return node;
}

export const vibrate = () => { try { globalThis.navigator?.vibrate?.(10); } catch { /* Не все устройства поддерживают вибрацию. */ } };
