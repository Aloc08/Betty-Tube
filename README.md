<img src="assets/icons/bt_logo.png" alt="Betty Tube logo" width="100">

<h1><strong>Betty Tube</strong></h1>

![Version](https://img.shields.io/badge/Version-2.0.0-155875) [![Made with ❤️](https://img.shields.io/badge/Made%20with-%E2%9D%A4-red)](#credits) ![Chrome Extension](https://img.shields.io/badge/Platform-Chromium-blue) ![Manifest V3](https://img.shields.io/badge/Manifest-V3-555) [![License: GPL v3](https://img.shields.io/badge/License-GPLv3-blue.svg)](LICENSE)

A lightweight, open-source browser extension to customize and improve the desktop YouTube experience. Change the video layout, reduce distractions, add subtle animations and give YouTube your own look.


**26 optional enhancements · 6 built-in themes · Theme Studio**

[Available Enhancements](#-available-enhancements) · [Themes](#-themes--theme-studio) · [Installation](#-how-to-install) · [FAQ](FAQ.md) · [Changelog](CHANGELOG.md)

---

## ✨ What's New in v2.0.0

- **More ways to customize:** 26 enhancements, including Focus mode, Sticky player, Compact grid and new distraction controls.
- **A new Theme Studio:** create, preview, duplicate, save and share your own themes, or choose from six ready-to-use palettes.
- **A redesigned popup:** search, category filters, an active-only view and a master pause switch.
- **Improved layouts:** reversible page changes, better handling of playlists and queues, and improved behavior during YouTube's internal navigation.
- **A cleaner foundation:** shared interface appearance, independent feature settings, English interface and reduced extension permissions.

See the [complete v2.0.0 release notes](CHANGELOG.md) for all changes.

---

## 🎨 Available Enhancements

All features are optional. The names below match the extension's popup, so you can easily find each enhancement.

### 1. 📺 Centered player

- Centers the wide video player and places comments and recommended videos **side by side below it**.
- Places an active playlist or queue directly below the player, ahead of the video details and comments. Long playlists scroll within their own panel.

### 2. 🔍 Player size

- Adjusts the player width from **50% to 100%** of the available space in the normal desktop layout.
- Changes the player width without directly scaling its controls.

### 3. 🗨️ Comments on the right

- Moves comments to the right of the video, above the recommendations.
- Useful for reading the discussion while keeping the video in view.

### 4. 💬 Comments on the left

- Moves comments and recommendations to the left of the player.
- Keeps comments above recommended videos in the left column.

### 5. ⬅️ Recommendations on the left

- Moves the suggested videos column to the left of the player.
- Offers an alternative viewing layout without moving comments into that column.

### 6. 🚫 Hide Shorts

- Hides supported Shorts shelves, video cards and navigation links across YouTube.
- Reduces clutter without changing your account or deleting content.

### 7. 🖼️ Thumbnail zoom

- Adds a subtle zoom animation when hovering over supported thumbnails on Home and search pages.

### 8. ✨ Comment fade-in

- Adds a gentle fade-in effect as comments appear on the video page.

### 9. 🪄 Animated menus

- Adds a smooth fade-and-slide animation to supported dropdown menus for a more fluid experience.

### 10. 🔴 Button glow

- Adds a subtle pop and colored glow to supported buttons on hover.
- Choose your own glow color directly from the popup.

### 11. 👎 Show dislikes

- Displays an estimated dislike count using the public [Return YouTube Dislike](https://returnyoutubedislike.com/) API.
- Counts are not official YouTube totals. The feature makes a request using the current video ID and does not submit votes.

### 12. 🔲 Engagement buttons

- Restyles supported engagement buttons (such as Like, Dislike and Share) with cleaner, rounded chip-style borders.
- Highlights active like and dislike states.

### 13. 🎯 Focus mode

- Hides recommended videos on the watch page to reduce distractions.
- Keeps playlists and queues accessible; use **Hide comments** or **Hide live chat** for further control.

### 14. 🙈 Hide comments

- Hides the comments section without changing or deleting any comments.

### 15. 🧹 Hide Home filters

- Removes the topic filter bar on the YouTube Home page for a cleaner feed.

### 16. 🧱 Compact grid

- Allows **3–7 videos per row** on wide Home screens (at least 1100 px).
- Makes better use of available desktop space.

### 17. 📌 Sticky player

- Keeps the video player visible while scrolling down the normal desktop watch page.
- Useful when reading comments or the video description.

### 18. 🎬 Hide end screens

- Hides supported end-screen recommendations and promotional overlays inside the video player.

### 19. 🌿 Reduce motion

- Disables the animations added by Betty Tube, without turning off other enhancements.
- The extension also respects the browser's reduced-motion preference.

### 20. 🛍️ Hide merchandise

- Hides supported merchandise and shopping sections below videos.

### 21. 💭 Hide live chat

- Hides live chat and chat replay from the watch page.

### 22. 🏷️ Hide watermark

- Hides the channel logo overlaid on the video, without changing the video itself.

### 23. 💡 Disable ambient light

- Removes the ambient glow around the player without changing YouTube's own ambient-mode preference.

### 24. ℹ️ Hide info cards

- Hides supported info-card notifications and the info-card button in the video player.

### 25. 📰 Hide Home posts

- Hides community posts in the Home feed, leaving more room for video content.

### 26. 👤 Hide feed avatars

- Hides supported channel avatars on Home and search results for a more minimal look.

> **Layout compatibility:** Centered player, Comments on the right, Comments on the left and Recommendations on the left are alternative layouts. Only one can be selected at a time; the other enhancements are independently configurable. Some combinations, such as Focus mode with a comment-relocating layout, intentionally change the resulting arrangement.

---

## 🧩 Popup Interface

The extension includes a compact settings panel accessible from the browser toolbar. Pin Betty Tube for **quick access**!

- Toggle enhancements **on or off** and adjust their additional settings.
- Find features using search, the **Layout**, **Focus**, **Appearance** and **Player** categories, or the **Active** filter.
- Choose a YouTube theme from the dropdown or open **Editor** to launch Theme Studio.
- Use the main switch to temporarily pause all YouTube customizations **without losing your preferences**.
- Changes are saved automatically and applied to open YouTube pages as they become available. Reload tabs opened before installation or an extension update.
- Use **Reset** to disable features and restore the original theme and control defaults, while keeping custom themes and the extension's appearance preference.

---

## 🌈 Themes & Theme Studio

Give YouTube a personal look without editing CSS or installing another extension.

### Built-in themes

| Theme | Style | Accent |
| --- | --- | --- |
| Midnight | Dark blue-purple | `#A99BFF` |
| Mocha | Warm, earthy brown | `#E5A778` |
| Ocean | Deep blue with teal highlights | `#50D9CF` |
| Paper | Soft, light neutral | `#8B3C58` |
| Neon | Dark purple with pink highlights | `#ED82F8` |
| Forest | Deep green | `#8DD8A0` |

Select **Original YouTube** whenever you want to return to the website's native colors. This does not disable other enhancements.

### 🎨 Create your own theme

Open **Editor** in the popup (or the extension's options page) to access Theme Studio:

1. Select an existing theme or click **New** to start a fresh draft.
2. Customize the background, surface, text, secondary text, accent and border colors.
3. Choose a corner radius (0–32 px) and typography (system, YouTube, serif or monospace).
4. Check the live **Home** and **Video** previews and review the readability indicators.
5. Click **Save theme** to keep your design, or **Save and apply** to use it on YouTube.

Use **Duplicate** to create a separate variation, **Revert changes** to undo unsaved edits, and **Delete** to remove a custom theme. Built-in presets cannot be overwritten. Editing and saving an already active custom theme updates its appearance on YouTube.

The preview is a local simulation, not a live YouTube page. The contrast checker is a helpful guide, not a guarantee of full accessibility.

### 📤 Sharing themes

- Click **Export JSON** to download the current theme or draft as a `.betty.json` file.
- Use **Import JSON** to open a shared theme, then save or apply it.
- Your library can contain up to 100 custom themes. Imports are limited to 100,000 bytes per file.

Theme files contain only theme settings, not feature selections or personal account information. For the JSON format and a complete example, see the [developer documentation](DEVELOPMENT.md#theme-file-format).

### 🌓 Extension appearance

The popup and Theme Studio share an appearance setting: **Dark**, **Light**, **System** or **YouTube theme**. The last option follows the selected YouTube palette, falling back to System if Original YouTube is selected.

This setting controls the extension interface itself, independently of whether YouTube customizations are paused.

---

## 📦 How to Install

Betty Tube is intended for desktop Chrome and compatible Chromium-based browsers, including Edge and Brave.

1. Clone or download the [repository](https://github.com/Aloc08/Betty-Tube) and extract the ZIP.
2. Open your browser's extension management page:

   | Browser | Address |
   | --- | --- |
   | Google Chrome | `chrome://extensions` |
   | Microsoft Edge | `edge://extensions` |
   | Brave | `brave://extensions` |

3. Enable **Developer mode**.
4. Click **Load unpacked** and select the extracted folder containing `manifest.json`.
5. Pin Betty Tube from the browser's extensions menu if desired.
6. Open or refresh [YouTube](https://www.youtube.com/), select your favorite enhancements and enjoy your new layout! 🎉

### 🔄 Updating an existing installation

Export important custom themes before updating. Replace the extension files in the **same installation folder**, click **Reload** on its existing extension card and refresh your YouTube tabs.

Avoid uninstalling or loading a second copy: keeping the same extension ID and browser profile is necessary to retain local settings. Older supported preferences are read as fallbacks; legacy player widths above 100% are limited to 100% in v2.0.0.

---

## ⚙️ Notes

- Optimized for **desktop YouTube**. Structural layouts, Player size and Sticky player are intended for the normal watch page at viewport widths of at least 1000 px; theater, fullscreen and miniplayer modes suspend these changes when detected.
- A unified controller uses `MutationObserver`, navigation events and storage listeners to keep settings applied during YouTube's single-page navigation.
- Features and custom themes are optional; a new installation starts with no enhancements selected and the original YouTube theme.
- No account, additional extension or runtime dependency is required to use Betty Tube.

---

## ⚠️ Warnings

Betty Tube customizes YouTube locally in your browser. YouTube changes its interface frequently, so features may behave differently across accounts, browsers and page variants. If something looks wrong, pause the extension or disable the affected enhancement and refresh the page.

Betty Tube is **not an ad blocker**, video downloader or YouTube Premium replacement. It does not modify video files or provide paid features.

**This project is not affiliated with, associated with, authorized, sponsored or endorsed by YouTube or Google LLC.**

---

## ❤️ User and Privacy Friendly

- Settings and custom themes are saved locally in your browser profile. New preferences are not synchronized between devices.
- The supplied extension contains no analytics, telemetry or account login. Themes are not uploaded to a remote service.
- Visual changes are performed locally. The optional **Show dislikes** enhancement is the exception: it requests an estimated count from Return YouTube Dislike using the current video ID, without sending cookies as request credentials or submitting votes. As with other web requests, the service may receive network metadata such as your IP address.
- The only declared extension API permission is `storage`. YouTube content scripts and host access to the dislike API are also declared in the manifest.

Read the [privacy FAQ](FAQ.md#-privacy--compatibility) for more information.

---

## 📚 Documentation & Support

| Document | What you'll find |
| --- | --- |
| [FAQ.md](FAQ.md) | Common questions, setup tips, useful feature combinations and troubleshooting. |
| [CHANGELOG.md](CHANGELOG.md) | Release history and all changes introduced in v2.0.0. |
| [DEVELOPMENT.md](DEVELOPMENT.md) | Source structure, settings, theme JSON format, testing and release verification. |
| [AI.md](AI.md) | Transparency about AI-assisted development. |
| [LICENSE](LICENSE) | GNU General Public License v3.0. |

---

## 💡 Contributing

Found a bug? Have a suggestion? Want to contribute?

Feel free to [open an issue](https://github.com/Aloc08/Betty-Tube/issues) or propose an improvement. Include your browser version, enabled features and steps to reproduce the problem, so it is easier to investigate.

See the [developer documentation](DEVELOPMENT.md) for the code structure and test instructions.

---

## ☕ Donations

If you enjoy this project and want to support its development, consider buying me a coffee! Your contribution is always optional and helps support future improvements.

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/R5R01HZ2ZF)

---

## Credits

Developed and maintained by [Aloc08](https://github.com/Aloc08).

Thanks to [Return YouTube Dislike](https://returnyoutubedislike.com/) for the public API used by the optional dislike-count feature.

Parts of the code were developed with AI assistance. See [AI.md](AI.md) for details.

---

## License

This project is licensed under the [GNU General Public License v3.0 (GPL-3.0)](LICENSE).
