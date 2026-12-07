(() => {
    'use strict';
    const features = [
        ['style1', 'Centered player', 'Wide player, with the playlist above comments and recommendations.', 'Layout'],
        ['style2', 'Player size', 'Adjust the width without enlarging the controls.', 'Layout'],
        ['style3', 'Comments on the right', 'Comments above recommendations in the right column.', 'Layout'],
        ['style4', 'Comments on the left', 'Comments and recommendations in the left column.', 'Layout'],
        ['style5', 'Recommendations on the left', 'Move the recommended videos column to the left.', 'Layout'],
        ['style6', 'Hide Shorts', 'Hide Shorts shelves, cards and links.', 'Focus'],
        ['style7', 'Thumbnail zoom', 'Subtle zoom on hover.', 'Appearance'],
        ['style8', 'Comment fade-in', 'Animate comments as they appear.', 'Appearance'],
        ['style9', 'Animated menus', 'Smoother menu opening animations.', 'Appearance'],
        ['style10', 'Button glow', 'Customizable glow on hover.', 'Appearance'],
        ['style11', 'Show dislikes', 'Public estimate from Return YouTube Dislike.', 'Player'],
        ['style12', 'Engagement buttons', 'Restyled chips and like/dislike states.', 'Player'],
        ['focus', 'Focus mode', 'Hide recommendations on the watch page.', 'Focus'],
        ['hideComments', 'Hide comments', 'Reduce distractions on the watch page.', 'Focus'],
        ['hideChips', 'Hide Home filters', 'Remove the topic filter bar from Home.', 'Focus'],
        ['compact', 'Compact grid', 'More thumbnails per row on wide screens.', 'Layout'],
        ['sticky', 'Sticky player', 'Keep the video visible while scrolling through comments.', 'Player'],
        ['cleanEnd', 'Hide end screens', 'Hide promotional overlays at the end of videos.', 'Focus'],
        ['reduceMotion', 'Reduce motion', 'Disable animations added by Betty-Tube.', 'Appearance'],
        ['hideMerch', 'Hide merchandise', 'Hide product sections below videos.', 'Focus'],
        ['hideChat', 'Hide live chat', 'Hide live chat and chat replay.', 'Focus'],
        ['hideWatermark', 'Hide watermark', 'Hide the channel logo overlaid on the video.', 'Player'],
        ['hideAmbient', 'Disable ambient light', 'Hide the glow around the player.', 'Player'],
        ['hidePlayerCards', 'Hide info cards', 'Hide info card notifications in the player.', 'Player'],
        ['hidePosts', 'Hide Home posts', 'Remove community posts from the Home feed.', 'Focus'],
        ['hideAvatars', 'Hide feed avatars', 'Reduce visual clutter in Home and search.', 'Appearance']
    ].map(([id, name, desc, group]) => ({ id, name, desc, group }));
    const layouts = ['style1', 'style3', 'style4', 'style5'];
    const palettes = [
        {
            id: 'midnight',
            name: 'Midnight',
            background: '#101119',
            surface: '#1b1d29',
            text: '#f2f1fb',
            muted: '#b2b4c8',
            accent: '#a99bff',
            border: '#34364a',
            radius: 16,
            font: 'system'
        },
        {
            id: 'mocha',
            name: 'Mocha',
            background: '#1c1716',
            surface: '#2e2422',
            text: '#fff1e5',
            muted: '#ccb6a7',
            accent: '#e5a778',
            border: '#4b3933',
            radius: 14,
            font: 'system'
        },
        {
            id: 'ocean',
            name: 'Ocean',
            background: '#0a1720',
            surface: '#142a37',
            text: '#e6f7ff',
            muted: '#9dbbc9',
            accent: '#50d9cf',
            border: '#284857',
            radius: 18,
            font: 'system'
        },
        {
            id: 'paper',
            name: 'Paper',
            background: '#f7f5ef',
            surface: '#ffffff',
            text: '#292720',
            muted: '#67645d',
            accent: '#8b3c58',
            border: '#dfd9cf',
            radius: 12,
            font: 'system'
        },
        {
            id: 'neon',
            name: 'Neon',
            background: '#110d1b',
            surface: '#211833',
            text: '#f9edff',
            muted: '#c4add9',
            accent: '#ed82f8',
            border: '#4b3464',
            radius: 20,
            font: 'system'
        },
        {
            id: 'forest',
            name: 'Forest',
            background: '#101b17',
            surface: '#1d3028',
            text: '#e9f8ec',
            muted: '#a8c0af',
            accent: '#8dd8a0',
            border: '#345044',
            radius: 14,
            font: 'system'
        }
    ];
    const colors = ['background', 'surface', 'text', 'muted', 'accent', 'border'];
    const hex = (v, f) => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : f;
    const number = (v, f, min, max) => v !== null && v !== '' && Number.isFinite(Number(v)) ? Math.min(max, Math.max(min, Math.round(Number(v)))) : f;
    const cleanTheme = (v, id) => {
        const base = palettes[0];
        const t = { id, name: typeof v?.name === 'string' ? v.name.trim().slice(0, 60) || 'Untitled theme' : 'Untitled theme' };
        for (const k of colors)
            t[k] = hex(v?.[k], base[k]);
        t.radius = number(v?.radius, base.radius, 0, 32);
        t.font = ['system', 'serif', 'mono', 'native'].includes(v?.font) ? v.font : 'system';
        return t;
    };
    function normalize(local = {}, legacy = {}) {
        const old = Array.isArray(legacy.enabledStyles) ? legacy.enabledStyles : [];
        const layout = layouts.includes(local.layout) ? local.layout : local.layout === 'native' ? 'native' : layouts.find(x => old.includes(x)) || 'native';
        const active = {};
        for (const { id } of features)
            active[id] = layouts.includes(id) ? layout === id : typeof local['feature:' + id] === 'boolean' ? local['feature:' + id] : old.includes(id);
        const custom = Array.isArray(local.customThemes) ? local.customThemes.filter(t => t && typeof t.id === 'string' && /^custom-[a-z0-9-]{1,80}$/.test(t.id)).slice(0, 100).map(t => cleanTheme(t, t.id)) : [];
        const themes = [...palettes, ...custom.filter((t, i, a) => a.findIndex(x => x.id === t.id) === i)];
        const theme = themes.find(t => t.id === local.themeId) || null;
        return {
            enabled: local.enabled !== false,
            layout,
            active,
            playerZoom: number(local.playerZoom ?? legacy.playerZoom, 90, 50, 100),
            glow: hex(local.glow ?? legacy.buttonGlowColor, '#a99bff'),
            grid: number(local.grid, 5, 3, 7),
            ui: ['light', 'dark', 'system', 'theme'].includes(local.ui) ? local.ui : 'dark',
            themes,
            custom: themes.slice(palettes.length),
            theme,
            themeId: theme?.id || 'native'
        };
    }
    async function read() {
        const [local, legacy] = await Promise.all([
            chrome.storage.local.get(null),
            chrome.storage.sync.get(['enabledStyles', 'playerZoom', 'buttonGlowColor']).catch(() => ({}))
        ]);
        return normalize(local, legacy);
    }
    const set = values => chrome.storage.local.set(values);
    function onChange(fn) {
        const cb = (changes, area) => {
            if (area === 'local' || area === 'sync')
                fn(changes, area);
        };
        chrome.storage.onChanged.addListener(cb);
        return () => chrome.storage.onChanged.removeListener(cb);
    }
    function luminance(h) {
        const rgb = h.slice(1).match(/../g).map(x => parseInt(x, 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4);
        return rgb[0] * .2126 + rgb[1] * .7152 + rgb[2] * .0722;
    }
    function contrast(a, b) {
        const x = luminance(a), y = luminance(b);
        return (Math.max(x, y) + .05) / (Math.min(x, y) + .05);
    }
    globalThis.Betty = {
        features,
        layouts,
        palettes,
        colors,
        hex,
        number,
        cleanTheme,
        normalize,
        read,
        set,
        onChange,
        contrast
    };
})();
