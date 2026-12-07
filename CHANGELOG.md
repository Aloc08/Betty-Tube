# Changelog

[Back to README](README.md) · [FAQ](FAQ.md)

## 2.0.0 - 07/12/2026

A major update that expands Betty Tube from a collection of visual enhancements into a more complete YouTube customization extension. All changes below are included in this single release.

### Added

- Expanded the feature catalog to **26 enhancements**, retaining the original 12 and introducing 14 new options:
  - **Layout and playback:** Compact grid, Sticky player, Hide watermark, Disable ambient light and Hide info cards.
  - **Focus and feed:** Focus mode, Hide comments, Hide Home filters, Hide end screens, Hide merchandise, Hide live chat and Hide Home posts.
  - **Appearance:** Reduce motion and Hide feed avatars.
- Six built-in YouTube themes: Midnight, Mocha, Ocean, Paper, Neon and Forest, plus the option to restore Original YouTube.
- Theme Studio with local Home and Video previews, six editable colors, corner radius, typography, contrast checks and a custom theme library.
- Theme creation, duplication, draft reversion, deletion and JSON import/export, with separate save and apply actions.
- Search, category filters, an Active-only filter and a master pause switch in the popup.
- Shared Dark, Light, System and YouTube theme appearance settings for the popup and Theme Studio.
- Automated settings and simulated Chromium regression tests, including playlist geometry and layout restoration coverage.

### Changed

- Redesigned the popup and Theme Studio with compact, shared interface components and more consistent appearance controls.
- Unified content-script behavior under a single controller for YouTube's single-page navigation and dynamic DOM updates, with reversible structural layouts.
- Replaced shared feature-list writes with independent local storage keys and a dedicated layout key. Supported legacy sync preferences remain readable as fallbacks.
- Limited Player size to 50-100% of the available width rather than the previous 50-120% zoom range.
- Retained configurable button glow and introduced adjustable 3–7-column Home grids.
- Removed repeated legacy script injection and reduced the extension API permissions to `storage` (YouTube content-script matches and dislike API host access remain declared).

### Fixed

- Moved visible playlists and queues directly below the centered player, before video metadata and comments.
- Corrected centered playlist overlap caused by inherited absolute positioning and constrained or zero-height containers. The playlist now reserves space in normal vertical flow, with adaptive internal scrolling.
- Improved playlist and comment restoration using separate relocation markers; handled playlist container replacement and dynamic reordering.
- Improved layout behavior when expanding descriptions, collapsing or reopening playlists, navigating between videos, resizing, pausing customizations and entering YouTube's native player modes.
- Improved combinations of Centered player, Focus mode, hidden comments and narrow viewports.
- Preserved independent feature updates during rapid changes and blocked conflicting draft edits during theme save/delete operations.

### Compatibility and verification

- Existing custom theme names and the v1 JSON theme file format remain supported. Theme file versions are independent of the extension version.
- Bundled tests cover settings normalization, simulated navigation and persistence, feature combinations, shared appearance, theme exchange and playlist geometry. Native extension installation, live YouTube variants and live dislike API behavior require separate manual verification.
- See [DEVELOPMENT.md](DEVELOPMENT.md#testing) for test commands and the manual release checklist.

## 0.1.0 - 2026-01-25

### Fixed and mitigated

- Resolved reported misalignment of `#cinematics` relative to `#primary` at certain viewport sizes; the original release notes described the issue as resolving spontaneously.
- Mitigated element repositioning failures during resize and scripts running before the DOM was ready by reloading the page. These issues could still recur and were potentially related.
- Corrected alignment of the enlarged player's timeline and restored missing player controls (settings, theater mode, subtitles and others).

### Changed

- General extension refactoring.
- Made the enlarged player zoom factor configurable from 50% to 120% across layouts (historical range; superseded by 2.0).
- Added custom colors for Button Hover Pop & Glow.
- Added support for additional languages in Enable YouTube Dislikes.

## 0.0.0 - 2025-07-13

Initial pre-release.

### Added

- Centered video player with comments and suggested videos side by side below it.
- Enlarged video player option.
- Comments on the right or left of the player.
- Suggested videos on the left of the player.
- Option to hide Shorts suggestions.
- Thumbnail hover zoom animation on Home.
- Comment fade-in animation on load.
- Button Hover Pop & Glow.
- Enable YouTube Dislikes.
- Engagement Chip Enhancer.
