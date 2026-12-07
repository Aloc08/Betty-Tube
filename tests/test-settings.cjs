const assert = require('node:assert/strict');
require('../core/settings.js');

const { normalize, cleanTheme, contrast, features, layouts } = globalThis.Betty;
const defaults = normalize();
assert.equal(features.length, 26);
assert.equal(new Set(features.map(feature => feature.id)).size, features.length);
assert.equal(defaults.enabled, true);
assert.equal(defaults.layout, 'native');
assert.equal(defaults.ui, 'dark');
assert.equal(Object.values(defaults.active).some(Boolean), false);

const legacy = { enabledStyles: ['style1', 'style3', 'style6'], playerZoom: 120 };
const migrated = normalize({}, legacy);
assert.equal(migrated.layout, 'style1');
assert.equal(migrated.active.style3, false);
assert.equal(migrated.active.style6, true);
assert.equal(migrated.playerZoom, 100);

const settings = normalize({
    layout: 'style5',
    'feature:style6': false,
    'feature:hideChat': true,
    'feature:hidePosts': true,
    ui: 'theme',
    themeId: 'paper'
}, legacy);
assert.equal(layouts.filter(id => settings.active[id]).length, 1);
assert.equal(settings.active.style6, false);
assert.equal(settings.active.hideChat, true);
assert.equal(settings.active.hidePosts, true);
assert.equal(settings.ui, 'theme');
assert.equal(settings.theme.id, 'paper');
assert.equal(normalize({ ui: 'system' }).ui, 'system');
assert.equal(normalize({ ui: 'invalid' }).ui, 'dark');

const theme = cleanTheme({ name: ' Test ', accent: 'red', radius: 99, font: 'invalid' }, 'custom-test');
assert.equal(theme.name, 'Test');
assert.equal(theme.accent, '#a99bff');
assert.equal(theme.radius, 32);
assert.equal(theme.font, 'system');
assert.equal(contrast('#ffffff', '#000000'), 21);
assert.equal(normalize({ customThemes: [theme, theme], themeId: theme.id }).custom.length, 1);
console.log('Schema: OK');
