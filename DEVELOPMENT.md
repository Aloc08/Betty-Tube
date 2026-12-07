# Developer Documentation

[Back to README](README.md) · [FAQ](FAQ.md) · [Changelog](CHANGELOG.md) · [AI disclosure](AI.md)

This guide describes the source code, settings model, theme file format and verification workflow for Betty Tube v2.0.0. For user-facing installation and feature descriptions, start with the [README](README.md).

## Project structure

The source is distributed unminified and indented with four spaces. No bundler or package installation is necessary to load the extension.

```text
Betty-Tube-2.0/
├── assets/
│   ├── icons/
│   └── images/
├── content/
│   ├── engine.js
│   └── youtube.css
├── core/
│   ├── settings.js
│   ├── ui.js
│   └── ui.css
├── popup/
├── studio/
├── tests/
├── background.js
├── manifest.json
├── README.md
├── FAQ.md
├── CHANGELOG.md
├── DEVELOPMENT.md
├── AI.md
└── LICENSE
```

| Component | Responsibility |
| --- | --- |
| `core/settings.js` | Feature catalog, defaults, validation, theme presets and legacy storage fallback. |
| `core/ui.js`, `core/ui.css` | Shared appearance tokens and interface components. |
| `content/engine.js` | Navigation and DOM lifecycle, reversible layouts and settings application. |
| `content/youtube.css` | Opt-in YouTube selectors, styles and responsive rules. |
| `popup/` | Feature controls, filtering and theme selection. |
| `studio/` | Theme drafts, library, preview, contrast checks and JSON exchange. |
| `background.js` | Dislike API requests, timeout, caching and message handling. |
| `tests/` | Settings and simulated browser regression tests. |

Independent features use separate `feature:<id>` storage keys to avoid overwriting unrelated changes. The structural layout uses one `layout` key. Other existing keys, preset IDs and the theme schema are retained in v2.0.0. YouTube-specific selectors retain multilingual fallbacks, including Italian, Spanish and German dislike labels.

## Settings and runtime behavior

- `layout` selects one of the four structural layouts or `native`. Other features use individual `feature:<id>` booleans. Missing values may fall back to the legacy `enabledStyles` array.
- `enabled` pauses or resumes site customizations; `themeId` selects a built-in or custom palette, or `native` for Original YouTube.
- `playerZoom` is normalized to 50–100 (default 90); `grid` is normalized to 3–7 (default 5); `glow` is a six-digit hex color (default `#a99bff`).
- `ui` accepts `dark`, `light`, `system` or `theme`. The default is `dark`. The custom theme library is stored under `customThemes`.
- The content engine applies feature attributes and CSS variables, observes navigation and DOM changes, and restores relocated elements when their layout is no longer active.
- The dislike service worker validates messages from YouTube, requests counts without credentials, uses an eight-second timeout, deduplicates pending requests and caches successful estimates for five minutes (up to 100 entries).

## Theme file format

Theme Studio exports UTF-8 JSON files with the `.betty.json` suffix. Import requires the `betty-tube-theme` format identifier, version `1`, a theme name and all six valid six-digit hex colors. Radius and font are normalized to the supported values. Files larger than 100,000 bytes are rejected; the custom library holds up to 100 themes.

Example of a valid theme file:

```json
{
    "format": "betty-tube-theme",
    "version": 1,
    "theme": {
        "name": "Evening",
        "background": "#101119",
        "surface": "#1b1d29",
        "text": "#f2f1fb",
        "muted": "#b2b4c8",
        "accent": "#a99bff",
        "border": "#34364a",
        "radius": 16,
        "font": "system"
    }
}
```

Supported font values: `system`, `native`, `serif`, `mono`. Colors use `#RRGGBB`. Theme format version `1` is independent of extension version `2.0.0`; previously exported 2.0 themes remain compatible.

Theme names are trimmed and limited to 60 characters; radius is limited to 0–32 px. The importer accepts the defined theme properties rather than arbitrary CSS or scripts. Internal theme IDs are not exported. Importing creates a draft, not an automatically saved theme.

## Testing

Run the following from the extension directory:

```sh
node tests/test-settings.cjs
python -m pip install playwright
python tests/browser_test.py
```

The tests require Node.js, Python 3 and a Chromium executable. Set the `CHROMIUM` environment variable to its path (default: `/usr/bin/chromium`). Set `BETTY_SCREENSHOTS` to a directory to optionally capture popup and Studio screenshots. These dependencies are only needed for development tests.

| Suite | Coverage |
| --- | --- |
| Settings | Defaults, legacy fallback, exclusive layouts, normalization, theme validation, deduplication and contrast. |
| Browser | Rapid toggles, simulated persistence, navigation, layout restoration, responsive behavior, six added features, pause, shared appearance and theme import/export. |
| Playlist regression | Absolute-positioned zero-height containers, actual geometry, dynamic reordering and replacement, description expansion, collapsed playlists and queues. |

The browser suite uses local fixtures and mocked extension APIs. It verifies the exported JSON Blob rather than a native browser download. The original development notes record that the playlist geometry regression failed with the earlier CSS and passed with the correction included in v2.0.0.

For this documentation package, the settings suite, simulated Chromium suite, JavaScript syntax checks and manifest JSON parsing were run successfully. These checks do not replace the manual release checklist below.

### Manual release checklist

- Load the unpacked extension in a compatible browser and reload YouTube.
- Toggle several independent features in rapid succession; reopen the popup and verify persistence.
- Open a real playlist, enable Centered player and check that the entire playlist appears above the description and comments. Expand the description and collapse/reopen the playlist.
- Test queues, navigation to Home and back, resizing, theater, fullscreen and miniplayer; repeat with Focus mode and Hide comments.
- Create, duplicate, save, apply, export and reimport a custom theme. Verify both interfaces follow the same appearance setting.
- Test Show dislikes on a real video and check graceful failure if the service is unavailable.

Offline tests do not establish native installation compatibility or cover every YouTube DOM variant, account experiment or browser. Live YouTube and the live dislike API require separate manual verification.

## Contributing

Keep feature identifiers and stored preference keys stable when possible. Consider legacy fallback behavior when modifying normalization or defaults. For layout fixes, test both applying and restoring relocated DOM elements, including internal navigation and changing viewport sizes. Keep changes scoped to enabled features and avoid unnecessary permissions or network access.

For user-facing changes, update the README, FAQ and changelog where appropriate. Include reproducible steps and test results in bug reports or proposed changes. Do not include private account data in test fixtures or screenshots.

See [LICENSE](LICENSE) and [AI.md](AI.md) for licensing and development transparency.
