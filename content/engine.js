(() => {
    'use strict';
    if (globalThis.__bettyTubeRunning)
        return;
    globalThis.__bettyTubeRunning = true;
    let state = null;
    let revision = 0;
    let frame = 0;
    let navigating = false;
    let navTimer = 0;
    let lastURL = location.href;
    let rootWatch = null;
    let dislike = { id: null, value: null, token: 0 };
    const relocations = new Map();
    const root = document.documentElement;
    const watchKeys = [
        'style2',
        'style8',
        'style11',
        'style12',
        'focus',
        'hideComments',
        'sticky',
        'cleanEnd',
        'hideMerch',
        'hideChat',
        'hideWatermark',
        'hideAmbient',
        'hidePlayerCards'
    ];
    const media = matchMedia('(min-width: 1000px)');
    const watchURL = () => location.pathname === '/watch';
    function restore(key) {
        const entry = relocations.get(key);
        if (!entry) return;

        relocations.delete(key);
        const { node, marker, parent, next, destination } = entry;
        if (node.parentNode === destination) {
            if (marker.parentNode && (!node.isConnected || marker.isConnected)) {
                marker.parentNode.insertBefore(node, marker);
            } else if (key === 'playlist' && parent.querySelector('ytd-playlist-panel-renderer')) {
                node.remove();
            } else if (parent.isConnected || (!node.isConnected && parent.getRootNode() === destination.getRootNode())) {
                parent.insertBefore(node, next?.parentNode === parent ? next : null);
            } else {
                node.remove();
            }
        }
        marker.remove();
        node.removeAttribute('data-bt-relocated');
    }

    function restoreAll() {
        for (const key of [...relocations.keys()].reverse()) restore(key);
    }

    function move(key, node, destination, before = null) {
        const previous = relocations.get(key);
        if (previous?.node === node && node.parentNode === destination && previous.marker.isConnected) {
            if (key === 'playlist' && before !== node && (before?.parentNode === destination || (!before && node.nextElementSibling))) {
                destination.insertBefore(node, before);
            }
            return;
        }
        restore(key);
        if (!node || !destination || node.contains(destination) || !node.parentNode) return;
        if (node.parentNode === destination && (key !== 'playlist' || before === node)) return;

        const parent = node.parentNode;
        const next = node.nextSibling;
        const marker = document.createComment('bt:' + key);
        parent.insertBefore(marker, node);
        relocations.set(key, { node, marker, parent, next, destination });
        node.setAttribute('data-bt-relocated', key);
        destination.insertBefore(node, before?.parentNode === destination ? before : null);
    }

    function placePlaylist(w, centered) {
        const primary = w.querySelector('#primary-inner');
        const player = primary?.querySelector(':scope > #player');
        if (!centered || !primary || !player) {
            restore('playlist');
            return;
        }

        const current = relocations.get('playlist');
        if (current && (!current.marker.isConnected || !w.contains(current.node))) restore('playlist');
        const panels = [...w.querySelectorAll('ytd-playlist-panel-renderer:not([hidden])')]
            .filter(el => !el.closest('[hidden]'));
        const panel = panels.find(el => el.closest('[data-bt-relocated="playlist"]')) ||
            panels.find(el => el.closest('#secondary') || el.closest('#primary-inner'));
        if (!panel) {
            restore('playlist');
            return;
        }

        const wrapper = panel.closest('#playlist');
        const node = wrapper && w.contains(wrapper) && !wrapper.contains(player) ? wrapper : panel;
        move('playlist', node, primary, player.nextElementSibling);
    }

    function clearCounts() {
        document.querySelectorAll('.bt-dislike-count').forEach(n => n.remove());
    }
    function clearWatch() {
        restoreAll();
        if (rootWatch) {
            rootWatch.removeAttribute('data-bt-watch');
            rootWatch.removeAttribute('data-bt-layout');
            rootWatch.removeAttribute('data-bt-normal');
            rootWatch = null;
        }
        clearCounts();
    }
    function invalidateDislike() {
        dislike = { id: null, value: null, token: dislike.token + 1 };
        clearCounts();
    }
    function setAttr(el, k, v) {
        if (v === null) {
            if (el.hasAttribute(k))
                el.removeAttribute(k);
        }
        else if (el.getAttribute(k) !== v)
            el.setAttribute(k, v);
    }
    function applyGlobal() {
        if (!state)
            return;
        const active = state.enabled ? Betty.features.filter(f => state.active[f.id] && !watchKeys.includes(f.id) && !Betty.layouts.includes(f.id)).map(f => f.id) : [];
        setAttr(root, 'data-bt-features', active.length ? active.join(' ') : null);
        const t = state.enabled ? state.theme : null;
        setAttr(root, 'data-bt-theme', t ? t.id : null);
        if (t) {
            for (const k of Betty.colors)
                root.style.setProperty('--bt-' + k, t[k]);
            root.style.setProperty('--bt-radius', t.radius + 'px');
            root.style.setProperty('--bt-accent-text', Betty.contrast('#000000', t.accent) >= Betty.contrast('#ffffff', t.accent) ? '#000000' : '#ffffff');
            root.style.setProperty('--bt-font', ({
                system: 'system-ui, sans-serif',
                serif: 'Georgia, serif',
                mono: 'ui-monospace, monospace',
                native: 'Roboto, Arial, sans-serif'
            })[t.font]);
        }
        else
            for (const k of [...Betty.colors, 'radius', 'font', 'accent-text'])
                root.style.removeProperty('--bt-' + k);
        if (state.enabled) {
            root.style.setProperty('--bt-zoom', state.playerZoom + '%');
            root.style.setProperty('--bt-glow', state.glow);
            root.style.setProperty('--bt-grid', state.grid);
        }
        else
            for (const k of ['zoom', 'glow', 'grid'])
                root.style.removeProperty('--bt-' + k);
    }
    function findWatch() {
        const id = new URL(location.href).searchParams.get('v');
        const candidates = [...document.querySelectorAll('ytd-watch-flexy:not([hidden])')].filter(el => !el.closest('[hidden]'));
        return candidates.find(el => el.getAttribute('video-id') === id) || candidates.find(el => !el.getAttribute('video-id')) || null;
    }
    function normal(w) {
        return media.matches && !document.fullscreenElement && !w.hasAttribute('theater') && !w.hasAttribute('fullscreen') && !w.hasAttribute('miniplayer') && !w.hasAttribute('is-fullscreen') && !w.hasAttribute('is-theater-mode');
    }
    function dislikeButton(w) {
        return w.querySelector('dislike-button-view-model button, ytd-segmented-like-dislike-button-renderer #dislike-button button, #segmented-dislike-button button, #top-level-buttons-computed button[aria-label*="Dislike" i], #top-level-buttons-computed button[aria-label*="Non mi piace" i], #top-level-buttons-computed button[aria-label*="No me gusta" i], #top-level-buttons-computed button[aria-label*="Gefällt mir nicht" i]');
    }
    function updateDislike(w) {
        const id = new URL(location.href).searchParams.get('v');
        if (!id || !/^[-\w]{11}$/.test(id))
            return;
        if (dislike.id !== id) {
            invalidateDislike();
            const token = dislike.token;
            dislike.id = id;
            chrome.runtime.sendMessage({ type: 'bt:dislikes', id }).then(res => {
                if (dislike.token !== token || dislike.id !== id)
                    return;
                dislike.value = typeof res?.value === 'number' ? res.value : null;
                schedule();
            }).catch(() => { });
        }
        if (dislike.value === null)
            return;
        const button = dislikeButton(w);
        if (!button)
            return;
        for (const span of document.querySelectorAll('.bt-dislike-count'))
            if (span.parentElement !== button)
                span.remove();
        let span = button.querySelector('.bt-dislike-count');
        if (!span) {
            span = document.createElement('span');
            span.className = 'bt-dislike-count';
            span.title = 'Return YouTube Dislike estimate';
            button.append(span);
        }
        const label = Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(dislike.value);
        if (span.textContent !== label)
            span.textContent = label;
    }
    function reconcile() {
        frame = 0;
        if (location.href !== lastURL) {
            lastURL = location.href;
            clearWatch();
            invalidateDislike();
        }
        if (!state?.enabled || navigating || !watchURL()) {
            if (rootWatch)
                clearWatch();
            return;
        }
        const w = findWatch();
        if (!w) {
            if (rootWatch)
                clearWatch();
            return;
        }
        if (rootWatch !== w) {
            clearWatch();
            rootWatch = w;
        }
        const keys = watchKeys.filter(k => state.active[k]);
        setAttr(w, 'data-bt-watch', keys.join(' '));
        const isNormal = normal(w);
        setAttr(w, 'data-bt-normal', isNormal ? '' : null);
        const layout = isNormal ? state.layout : 'native';
        setAttr(w, 'data-bt-layout', layout === 'native' ? null : layout);
        placePlaylist(w, layout === 'style1');
        const comments = w.querySelector('ytd-comments#comments, #comments');
        const secondary = w.querySelector('#secondary');
        const inner = secondary?.querySelector('#secondary-inner');
        if (comments && secondary && !state.active.hideComments && isNormal && ((layout === 'style1' && !state.active.focus) || ((layout === 'style3' || layout === 'style4') && !state.active.focus))) {
            if (layout === 'style1')
                move('comments', comments, secondary, inner || secondary.firstChild);
            else if (inner)
                move('comments', comments, inner, inner.firstChild);
            else
                restore('comments');
        }
        else
            restore('comments');
        if (state.active.style11)
            updateDislike(w);
        else if (dislike.id !== null)
            invalidateDislike();
    }
    function schedule() {
        if (!frame)
            frame = requestAnimationFrame(reconcile);
    }
    async function reload() {
        const current = ++revision;
        try {
            const next = await Betty.read();
            if (current !== revision)
                return;
            state = next;
            applyGlobal();
            if (!state.enabled || !state.active.style11)
                invalidateDislike();
            if (!state.enabled)
                clearWatch();
            schedule();
        }
        catch (e) {
            console.warn('Betty-Tube: settings unavailable', e);
        }
    }
    function startNavigation() {
        navigating = true;
        clearWatch();
        invalidateDislike();
        clearTimeout(navTimer);
        navTimer = setTimeout(() => {
            navigating = false;
            schedule();
        }, 2500);
    }
    function finishNavigation() {
        clearTimeout(navTimer);
        navigating = false;
        schedule();
    }
    document.addEventListener('yt-navigate-start', startNavigation, true);
    document.addEventListener('yt-navigate-finish', finishNavigation, true);
    document.addEventListener('yt-page-data-updated', schedule, true);
    window.addEventListener('popstate', () => {
        clearWatch();
        invalidateDislike();
        schedule();
    });
    document.addEventListener('fullscreenchange', schedule);
    media.addEventListener('change', schedule);
    const observer = new MutationObserver(records => {
        if (location.href !== lastURL || records.some(r => r.type === 'childList' || r.attributeName === 'hidden' || r.target.matches?.('ytd-watch-flexy')))
            schedule();
    });
    observer.observe(root, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['hidden', 'video-id', 'theater', 'fullscreen', 'miniplayer', 'is-fullscreen', 'is-theater-mode']
    });
    setInterval(() => {
        if (location.href !== lastURL)
            schedule();
    }, 500);
    Betty.onChange(reload);
    reload();
})();
