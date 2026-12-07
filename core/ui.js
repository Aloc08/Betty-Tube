(() => {
    const appearance = document.getElementById('ui');
    const root = document.documentElement;
    const media = matchMedia('(prefers-color-scheme: dark)');
    let state;
    const tokens = ['bg', 'panel', 'panel2', 'line', 'ink', 'muted', 'accent', 'accent-ink'];
    function update(next) {
        state = next;
        appearance.value = state.ui;
        for (const token of tokens)
            root.style.removeProperty('--' + token);
        const theme = state.ui === 'theme' ? state.theme : null;
        const dark = state.ui === 'system' || (state.ui === 'theme' && !theme)
            ? media.matches
            : state.ui === 'dark' || (theme && Betty.contrast(theme.background, '#ffffff') > Betty.contrast(theme.background, '#000000'));
        root.dataset.ui = dark ? 'dark' : 'light';
        if (!theme)
            return;
        const values = [
            theme.background,
            theme.surface,
            `color-mix(in srgb, ${theme.surface} 90%, ${theme.text})`,
            theme.border,
            theme.text,
            theme.muted,
            theme.accent,
            Betty.contrast(theme.accent, '#000000') >= Betty.contrast(theme.accent, '#ffffff') ? '#000000' : '#ffffff'
        ];
        tokens.forEach((token, index) => root.style.setProperty('--' + token, values[index]));
    }
    media.addEventListener('change', () => {
        if (state)
            update(state);
    });
    globalThis.BettyUI = { update };
})();
