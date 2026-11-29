let main;
try {
    let version;
    try {
        const response = await fetch(new URL('./manifest.json', import.meta.url), { cache: 'no-store' });
        if (!response.ok) throw new Error(`manifest.json: HTTP ${response.status}`);
        ({ version } = await response.json());
        if (typeof version !== 'string' || !version.trim()) throw new Error('В manifest.json нет строки version');
    } catch (e) {
        console.warn('[Stryapnya] не удалось прочитать версию, используется резервная', e);
        ({ VERSION: version } = await import('./src/version.js'));
    }
    main = await import(new URL(`./src/main.js?v=${version}`, import.meta.url).href);
} catch (e) {
    console.error('[Stryapnya] ошибка загрузки', e);
}

export function enable() { main?.enable?.(); }
export function disable() { main?.disable?.(); }
