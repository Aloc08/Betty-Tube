'use strict';
const $ = id => document.getElementById(id);
let state;
let filter = 'All';
let reading = 0;
let pending = 0;
let failed = false;
const groups = ['Layout', 'Focus', 'Appearance', 'Player'];
function status(text, error = false) {
    $('save').textContent = text;
    $('save').classList.toggle('error', error);
}
async function write(values) {
    if (!pending)
        failed = false;
    pending++;
    status('Saving…');
    try {
        await Betty.set(values);
    }
    catch (e) {
        failed = true;
        status('Could not save settings', true);
        console.error(e);
    }
    finally {
        pending--;
        if (!pending) {
            if (!failed)
                status('Saved');
            refresh();
        }
    }
}
function refreshHeader() {
    BettyUI.update(state);
    $('ui').disabled = false;
    $('enabled').checked = state.enabled;
    $('enabled').disabled = false;
    $('theme').disabled = false;
    $('status').textContent = state.enabled ? 'Customizations enabled' : 'Paused · Original YouTube';
    $('count').textContent = Object.values(state.active).filter(Boolean).length + ' selected';
    const opts = [['native', 'Original YouTube'], ...state.themes.map(t => [t.id, t.name])];
    if (JSON.stringify(opts) !== $('theme').dataset.options) {
        $('theme').replaceChildren(...opts.map(([id, n]) => new Option(n, id)));
        $('theme').dataset.options = JSON.stringify(opts);
    }
    $('theme').value = state.themeId;
}
function syncRows() {
    for (const f of Betty.features) {
        const el = $(f.id);
        if (!el)
            continue;
        el.checked = state.active[f.id];
        const extra = $(f.id + '-extra');
        if (extra)
            extra.hidden = !el.checked;
    }
    for (const [id, value] of [['zoom', state.playerZoom], ['grid', state.grid], ['glow', state.glow]]) {
        const el = $(id);
        if (el && document.activeElement !== el)
            el.value = value;
        const out = $(id + '-value');
        if (out)
            out.textContent = id === 'zoom' ? value + '%' : value;
    }
}
function toggle(id, checked) {
    if (Betty.layouts.includes(id)) {
        state.layout = checked ? id : 'native';
        for (const k of Betty.layouts)
            state.active[k] = state.layout === k;
        write({ layout: state.layout });
    }
    else {
        state.active[id] = checked;
        write({ ['feature:' + id]: checked });
    }
    if ($('active-only').checked)
        render();
    else
        syncRows();
    refreshHeader();
}
function makeExtra(f) {
    let config;
    if (f.id === 'style2')
        config = ['zoom', 'Width', 'range', 50, 100, 'playerZoom'];
    if (f.id === 'compact')
        config = ['grid', 'Videos per row', 'range', 3, 7, 'grid'];
    if (f.id === 'style10')
        config = ['glow', 'Color', 'color', null, null, 'glow'];
    if (!config)
        return null;
    const [id, label, type, min, max, key] = config;
    const div = document.createElement('div');
    div.className = 'feature-extra';
    div.id = f.id + '-extra';
    const l = document.createElement('label');
    l.htmlFor = id;
    l.textContent = label;
    const input = document.createElement('input');
    input.id = id;
    input.type = type;
    if (type === 'range') {
        input.min = min;
        input.max = max;
        input.step = 1;
    }
    input.value = state[key];
    const out = document.createElement('output');
    out.id = id + '-value';
    out.htmlFor = id;
    out.textContent = type === 'range' ? (id === 'zoom' ? state[key] + '%' : state[key]) : state[key];
    input.addEventListener('input', () => {
        out.textContent = id === 'zoom' ? input.value + '%' : input.value;
    });
    input.addEventListener('change', () => {
        state[key] = type === 'range' ? Number(input.value) : input.value;
        write({ [key]: state[key] });
    });
    div.append(l, input, out);
    return div;
}
function render() {
    const q = $('search').value.toLocaleLowerCase().trim();
    const list = $('features');
    list.replaceChildren();
    let total = 0;
    for (const group of groups) {
        if (filter !== 'All' && filter !== group)
            continue;
        const items = Betty.features.filter(f => f.group === group && (!$('active-only').checked || state.active[f.id]) && [f.name, f.desc].join(' ').toLocaleLowerCase().includes(q));
        if (!items.length)
            continue;
        total += items.length;
        const title = document.createElement('h2');
        title.className = 'group-title';
        title.textContent = group;
        list.append(title);
        if (group === 'Layout') {
            const note = document.createElement('p');
            note.className = 'layout-note';
            note.textContent = 'Choose one of the four video layouts. Other features can be combined.';
            list.append(note);
        }
        for (const f of items) {
            const item = document.createElement('article');
            item.className = 'feature';
            const row = document.createElement('div');
            row.className = 'feature-row';
            const copy = document.createElement('div');
            copy.className = 'feature-copy';
            const label = document.createElement('label');
            label.htmlFor = f.id;
            label.textContent = f.name;
            const desc = document.createElement('p');
            desc.id = f.id + '-desc';
            desc.textContent = f.desc;
            copy.append(label, desc);
            const sw = document.createElement('label');
            sw.className = 'switch';
            const input = document.createElement('input');
            input.type = 'checkbox';
            input.id = f.id;
            input.setAttribute('aria-label', f.name);
            input.setAttribute('aria-describedby', desc.id);
            input.addEventListener('change', () => toggle(f.id, input.checked));
            sw.append(input, document.createElement('span'));
            row.append(copy, sw);
            item.append(row);
            const extra = makeExtra(f);
            if (extra)
                item.append(extra);
            list.append(item);
        }
    }
    $('empty').hidden = total !== 0;
    syncRows();
}
async function refresh() {
    const r = ++reading;
    try {
        const next = await Betty.read();
        if (r !== reading || pending)
            return;
        const first = !state;
        state = next;
        refreshHeader();
        if (first || $('active-only').checked)
            render();
        else
            syncRows();
    }
    catch (e) {
        status('Could not load settings', true);
    }
}
for (const name of ['All', ...groups]) {
    const b = document.createElement('button');
    b.textContent = name;
    b.setAttribute('aria-pressed', String(filter === name));
    b.addEventListener('click', () => {
        if (!state)
            return;
        filter = name;
        for (const other of $('filters').children)
            other.setAttribute('aria-pressed', String(other === b));
        render();
    });
    $('filters').append(b);
}
$('search').addEventListener('input', () => {
    if (state)
        render();
});
$('active-only').addEventListener('change', () => {
    if (state)
        render();
});
$('enabled').addEventListener('change', () => {
    state.enabled = $('enabled').checked;
    refreshHeader();
    write({ enabled: state.enabled });
});
$('theme').addEventListener('change', () => {
    state.themeId = $('theme').value;
    state.theme = state.themes.find(t => t.id === state.themeId) || null;
    BettyUI.update(state);
    write({ themeId: state.themeId });
});
$('ui').addEventListener('change', () => {
    if (!state)
        return;
    state.ui = $('ui').value;
    refreshHeader();
    write({ ui: state.ui });
});
$('studio').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('reset').addEventListener('click', () => {
    if (!state || !confirm('Reset features and the YouTube theme? Your custom themes will be kept.'))
        return;
    const values = {
        layout: 'native',
        enabled: true,
        themeId: 'native',
        playerZoom: 90,
        glow: '#a99bff',
        grid: 5
    };
    for (const f of Betty.features)
        if (!Betty.layouts.includes(f.id))
            values['feature:' + f.id] = false;
    state = { ...state, ...Betty.normalize(values), themes: state.themes, custom: state.custom, ui: state.ui };
    refreshHeader();
    render();
    write(values);
});
Betty.onChange(refresh);
refresh();
