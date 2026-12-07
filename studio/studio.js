'use strict';
const $ = id => document.getElementById(id);
let state;
let draft;
let baseline;
let selected;
let dirty = false;
let busy = false;
let rev = 0;
const labels = {
    background: 'Background',
    surface: 'Surface',
    text: 'Text',
    muted: 'Secondary text',
    accent: 'Accent',
    border: 'Borders'
};
const makeId = () => 'custom-' + Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
function msg(text, error = false) {
    $('message').textContent = text;
    $('message').style.color = error ? 'var(--danger)' : '';
}
function change() {
    dirty = true;
    preview();
    $('draft').textContent = 'Unsaved';
}
function preview() {
    const mock = $('mock');
    for (const k of Betty.colors)
        mock.style.setProperty('--p-' + k, draft[k]);
    mock.style.setProperty('--p-radius', draft.radius + 'px');
    mock.style.setProperty('--p-accent-text', Betty.contrast('#000000', draft.accent) >= Betty.contrast('#ffffff', draft.accent) ? '#000000' : '#ffffff');
    mock.style.setProperty('--p-font', ({
        system: 'system-ui,sans-serif',
        native: 'Roboto,Arial,sans-serif',
        serif: 'Georgia,serif',
        mono: 'ui-monospace,monospace'
    })[draft.font]);
    $('radius-value').textContent = draft.radius + ' px';
    const pairs = [
        ['Text / background', 'text', 'background'],
        ['Text / surface', 'text', 'surface'],
        ['Secondary text / background', 'muted', 'background']
    ];
    $('contrast').replaceChildren(...pairs.map(([label, a, b]) => {
        const r = Betty.contrast(draft[a], draft[b]);
        const line = document.createElement('div');
        line.textContent = label + ': ' + r.toFixed(2) + ':1' + (r < 4.5 ? ' · low contrast' : ' · OK');
        if (r < 4.5)
            line.style.color = 'var(--danger)';
        return line;
    }));
}
function fields() {
    $('name').value = draft.name;
    $('radius').value = draft.radius;
    $('font').value = draft.font;
    for (const k of Betty.colors) {
        $(k).value = draft[k];
        $(k + '-hex').value = draft[k];
        $(k + '-hex').removeAttribute('aria-invalid');
    }
    preview();
    $('draft').textContent = dirty ? 'Unsaved' : selected?.startsWith('custom-') ? 'Saved' : 'Preset';
    $('editor-title').textContent = selected?.startsWith('custom-') ? 'Edit theme' : selected ? 'Edit preset' : 'New theme';
    $('delete').hidden = !selected?.startsWith('custom-');
}
function allowDiscard() {
    return !dirty || confirm('Discard unsaved changes?');
}
function selectTheme(t) {
    if (busy || !allowDiscard())
        return;
    selected = t.id;
    draft = { ...t };
    baseline = { ...draft };
    dirty = false;
    fields();
    library();
    msg('Edit the values and save your version.');
}
function library() {
    for (const [target, items] of [['presets', Betty.palettes], ['custom', state.custom]]) {
        const box = $(target);
        box.replaceChildren();
        if (!items.length) {
            const p = document.createElement('p');
            p.className = 'muted';
            p.textContent = 'No custom themes';
            box.append(p);
        }
        for (const t of items) {
            const b = document.createElement('button');
            b.className = 'theme-card';
            b.disabled = busy;
            b.setAttribute('aria-pressed', String(selected === t.id));
            const sw = document.createElement('span');
            sw.className = 'swatches';
            for (const c of ['background', 'surface', 'accent']) {
                const i = document.createElement('i');
                i.style.background = t[c];
                sw.append(i);
            }
            const name = document.createElement('strong');
            name.textContent = t.name;
            b.append(sw, name);
            if (state.themeId === t.id) {
                const active = document.createElement('small');
                active.textContent = 'Active';
                b.append(active);
            }
            b.addEventListener('click', () => selectTheme(t));
            box.append(b);
        }
    }
    $('active-name').textContent = (state.theme?.name || 'Original YouTube') + (state.enabled ? '' : ' · paused');
    BettyUI.update(state);
    $('ui').disabled = false;
}
async function refresh() {
    const r = ++rev;
    try {
        const next = await Betty.read();
        if (r !== rev)
            return;
        state = next;
        if (!draft) {
            const t = state.theme || Betty.palettes[0];
            selected = t.id;
            draft = { ...t };
            baseline = { ...draft };
            fields();
        }
        library();
    }
    catch (e) {
        msg('Could not load settings.', true);
    }
}
function setBusy(value) {
    busy = value;
    for (const el of document.querySelectorAll('.editor input,.editor select,.editor button,.library button,#native'))
        el.disabled = value;
}
async function persist(apply) {
    if (!draft || busy)
        return;
    if (document.querySelector('[aria-invalid=true]')) {
        msg('Correct the invalid hex colors.', true);
        return;
    }
    setBusy(true);
    try {
        const latest = await Betty.read();
        let id = selected?.startsWith('custom-') ? selected : makeId();
        let value = Betty.cleanTheme(draft, id);
        if (!selected?.startsWith('custom-') && value.name === Betty.palettes.find(t => t.id === selected)?.name)
            value.name = (value.name + ' custom').slice(0, 60);
        if (!latest.custom.some(t => t.id === id) && latest.custom.length >= 100)
            throw Error('The 100-theme limit has been reached.');
        const custom = latest.custom.filter(t => t.id !== id);
        custom.push(value);
        await Betty.set({ customThemes: custom, ...(apply ? { themeId: id } : {}) });
        selected = id;
        draft = { ...value };
        baseline = { ...draft };
        dirty = false;
        fields();
        await refresh();
        msg(apply ? (state.enabled ? 'Theme applied to YouTube.' : 'Theme selected. Enable Betty-Tube in the popup to see it.') : 'Theme saved to the library.');
    }
    catch (e) {
        msg('Could not save: ' + e.message, true);
    }
    finally {
        setBusy(false);
    }
}
for (const k of Betty.colors) {
    const wrap = document.createElement('div');
    wrap.className = 'color-field';
    const label = document.createElement('label');
    label.htmlFor = k;
    label.textContent = labels[k];
    const row = document.createElement('div');
    row.className = 'color-inputs';
    const picker = document.createElement('input');
    picker.type = 'color';
    picker.id = k;
    const hex = document.createElement('input');
    hex.type = 'text';
    hex.id = k + '-hex';
    hex.maxLength = 7;
    hex.setAttribute('aria-label', labels[k] + ' hex value');
    picker.addEventListener('input', () => {
        if (!draft)
            return;
        draft[k] = picker.value;
        hex.value = picker.value;
        hex.removeAttribute('aria-invalid');
        change();
    });
    hex.addEventListener('input', () => {
        if (!draft)
            return;
        if (!/^#[\da-f]{6}$/i.test(hex.value)) {
            hex.setAttribute('aria-invalid', 'true');
            dirty = true;
            $('draft').textContent = 'Unsaved';
            return;
        }
        hex.removeAttribute('aria-invalid');
        draft[k] = hex.value.toLowerCase();
        picker.value = draft[k];
        change();
    });
    row.append(picker, hex);
    wrap.append(label, row);
    $('colors').append(wrap);
}
$('name').addEventListener('input', () => {
    if (draft) {
        draft.name = $('name').value;
        change();
    }
});
$('radius').addEventListener('input', () => {
    if (draft) {
        draft.radius = Number($('radius').value);
        change();
    }
});
$('font').addEventListener('change', () => {
    if (draft) {
        draft.font = $('font').value;
        change();
    }
});
$('new').addEventListener('click', () => {
    if (busy || !draft || !allowDiscard())
        return;
    selected = null;
    draft = { ...Betty.palettes[0], name: 'My theme' };
    baseline = { ...draft };
    dirty = true;
    fields();
    library();
    msg('New draft ready.');
});
$('duplicate').addEventListener('click', () => {
    if (!draft || busy || document.querySelector('[aria-invalid=true]'))
        return;
    draft = { ...draft, name: (draft.name.slice(0, 52) + ' - copy') };
    baseline = { ...draft };
    selected = null;
    dirty = true;
    fields();
    library();
    msg('Copy ready to save.');
});
$('revert').addEventListener('click', () => {
    if (!draft || busy || !allowDiscard())
        return;
    draft = { ...baseline };
    dirty = selected === null;
    fields();
    library();
    msg('Changes reverted.');
});
$('save').addEventListener('click', () => persist(false));
$('apply').addEventListener('click', () => {
    if (busy)
        return;
    if (!dirty && selected && Betty.palettes.some(t => t.id === selected)) {
        Betty.set({ themeId: selected }).then(() => msg('Preset selected.'), () => msg('Could not save settings.', true));
    }
    else
        persist(true);
});
$('native').addEventListener('click', () => Betty.set({ themeId: 'native' }).then(() => msg('Original theme restored.'), () => msg('Could not save settings.', true)));
$('ui').addEventListener('change', () => {
    if (state)
        Betty.set({ ui: $('ui').value }).catch(() => {
            BettyUI.update(state);
            msg('Could not save settings.', true);
        });
});
$('delete').addEventListener('click', async () => {
    if (busy || !selected?.startsWith('custom-') || !confirm('Delete this theme from the library?'))
        return;
    setBusy(true);
    try {
        const latest = await Betty.read();
        await Betty.set({ customThemes: latest.custom.filter(t => t.id !== selected), ...(latest.themeId === selected ? { themeId: 'native' } : {}) });
        selected = Betty.palettes[0].id;
        draft = { ...Betty.palettes[0] };
        baseline = { ...draft };
        dirty = false;
        fields();
        await refresh();
        msg('Theme deleted.');
    }
    catch (e) {
        msg('Could not delete the theme.', true);
    }
    finally {
        setBusy(false);
    }
});
$('export').addEventListener('click', () => {
    if (!draft)
        return;
    if (document.querySelector('[aria-invalid=true]')) {
        msg('Correct the colors before exporting.', true);
        return;
    }
    const { id, ...theme } = Betty.cleanTheme(draft, 'export');
    const blob = new Blob([JSON.stringify({ format: 'betty-tube-theme', version: 1, theme }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = (theme.name.replace(/[^\p{L}\p{N}-]+/gu, '-').slice(0, 60) || 'theme') + '.betty.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
    msg('Export prepared.');
});
$('import').addEventListener('click', () => {
    if (!busy && allowDiscard())
        $('file').click();
});
$('file').addEventListener('change', async () => {
    const f = $('file').files[0];
    $('file').value = '';
    if (!f)
        return;
    try {
        if (f.size > 100000)
            throw Error('File is too large.');
        const data = JSON.parse(await f.text());
        if (data?.format !== 'betty-tube-theme' || data.version !== 1 || !data.theme || typeof data.theme.name !== 'string' || !Betty.colors.every(k => /^#[0-9a-f]{6}$/i.test(data.theme[k] || '')))
            throw Error('Invalid Betty-Tube theme format.');
        selected = null;
        draft = Betty.cleanTheme(data.theme, makeId());
        baseline = { ...draft };
        dirty = true;
        fields();
        library();
        msg('Theme imported as a draft. Save it to add it to the library.');
    }
    catch (e) {
        msg('Could not import: ' + e.message, true);
    }
});
for (const id of ['home', 'watch'])
    $(id).addEventListener('click', () => {
        for (const t of ['home', 'watch']) {
            $(t).setAttribute('aria-pressed', String(id === t));
            $('mock-' + t).hidden = id !== t;
        }
    });
window.addEventListener('beforeunload', e => {
    if (dirty) {
        e.preventDefault();
        e.returnValue = '';
    }
});
Betty.onChange(refresh);
refresh();
