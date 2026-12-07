# ❓ Frequently Asked Questions

Everything you need to get started with Betty Tube, personalize YouTube and solve common issues.

[Back to README](README.md) · [What's new](CHANGELOG.md) · [Report a bug](https://github.com/Aloc08/Betty-Tube/issues)

## Quick answers

| I want to… | What to do |
| --- | --- |
| Get a bigger, centered video | Enable **Centered player** and adjust **Player size** if needed. |
| Watch without distractions | Enable **Focus mode**, then add **Hide comments** or **Hide live chat** if desired. |
| Clean up my Home feed | Enable **Hide Shorts**, **Hide Home posts** and **Hide Home filters**. |
| Change YouTube's colors | Pick a theme in the popup or create one with **Editor**. |
| Temporarily use normal YouTube | Turn off the main **Customizations** switch. |
| Fix a broken layout | Pause Betty Tube, refresh YouTube and test one feature at a time. |

**Jump to:** [Getting started](#-getting-started) · [Layouts & features](#-layouts--features) · [Themes](#-themes--theme-studio) · [Privacy & compatibility](#-privacy--compatibility) · [Troubleshooting](#-troubleshooting)

---

## 🚀 Getting started

<details>
<summary><b>Is Betty Tube free? Do I need an account?</b></summary>

Yes, Betty Tube is free and open source under GPL-3.0. All included enhancements and theme tools are available without an account or subscription. Donations are entirely optional.

</details>

<details>
<summary><b>Why can't I find Betty Tube in my toolbar?</b></summary>

After [loading the unpacked extension](README.md#-how-to-install), open your browser's extensions menu (usually the puzzle-piece icon) and pin Betty Tube. If it is not listed, check that the extension is enabled on the browser's extension management page and that you selected the folder containing `manifest.json`.

</details>

<details>
<summary><b>Will my settings be saved automatically?</b></summary>

Yes. Changes are saved in the current browser profile. Wait for the popup's **Saved** status before closing it if you have just changed a setting. Theme Studio drafts are different: use **Save theme** or **Save and apply** to keep them in the library.

</details>

<details>
<summary><b>How do I update without losing my preferences?</b></summary>

1. Export important custom themes as a backup.
2. Replace the extension files inside the original installation folder.
3. Reload its existing extension card and refresh any open YouTube tabs.

Keep the same browser profile and extension ID. Uninstalling the extension or loading a second copy can result in a separate or cleared settings store. Legacy sync preferences are read as fallbacks when available; the previous player zoom value is limited to the supported 50–100% range.

</details>

<details>
<summary><b>What is the difference between Pause, Reset and Original YouTube?</b></summary>

| Action | Result |
| --- | --- |
| Turn off the main switch | Temporarily suspends YouTube customizations and retains all selections. |
| Select Original YouTube | Removes the custom site palette while leaving selected features enabled. |
| Click Reset | Disables all features, restores the original theme, resets the controls and turns the main switch back on. Custom themes and interface appearance are retained. |

Use Pause for a quick comparison with the native website; use Reset to start over without deleting your theme library.

</details>

<details>
<summary><b>Can I transfer all my preferences to another computer?</b></summary>

New preferences are stored locally, not synchronized between devices. Theme Studio can export and import custom themes, but these files do not contain layout selections or feature toggles. Set up those preferences separately on your other installation.

</details>

---

## 🎬 Layouts & features

<details>
<summary><b>Can I enable several enhancements at the same time?</b></summary>

Yes. Most features are independent, but only one of these four structural layouts can be selected:

- Centered player
- Comments on the right
- Comments on the left
- Recommendations on the left

Choosing another layout replaces the previous one. Turn off the selected layout to return to the native arrangement. Other features, such as Player size, themes or Hide Shorts, remain independently configurable. Not every combination produces the same visual result: Focus mode can take precedence over comment relocation, for example.

The **Active** filter shows selected features even when the main switch is paused.

</details>

<details>
<summary><b>What are some useful feature combinations?</b></summary>

| Setup | Suggested features |
| --- | --- |
| Cinema-style viewing | Centered player + Player size + Hide end screens |
| Distraction-free studying | Focus mode + Hide comments + Hide live chat + Hide info cards |
| Video and discussion | Comments on the right, or Sticky player with the native layout |
| Minimal Home feed | Hide Shorts + Hide Home filters + Hide Home posts + Hide feed avatars |
| More videos at a glance | Compact grid + Hide Home filters |
| Less visual movement | Reduce motion, optionally with Disable ambient light |

These are starting points, not built-in presets. Enable only the features you actually want.

</details>

<details>
<summary><b>Where should a playlist or queue appear with Centered player?</b></summary>

A supported visible playlist or queue should be placed directly below the video player, ahead of the video metadata and comments. The panel reserves its own vertical space, and longer lists scroll internally. When you switch layouts or enter theater mode, the extension attempts to restore its original location.

If the playlist overlaps other content, reload the extension and YouTube, then try Centered player on its own. If the problem persists, report whether you are using a playlist or queue and whether expanding the description or reopening the playlist triggers the issue.

The v2.0.0 correction is covered by a local geometry regression test, but actual YouTube markup can vary.

</details>

<details>
<summary><b>Does Focus mode hide comments, playlists or live chat?</b></summary>

Focus mode targets recommendations. It is designed to preserve playlists and live chat. Enable **Hide comments** and **Hide live chat** separately if you want to remove those sections as well.

</details>

<details>
<summary><b>Why doesn't Player size or Compact grid work on a small window?</b></summary>

Some enhancements are limited to the desktop layout to avoid conflicts with YouTube's own responsive interface.

| Feature | Conditions |
| --- | --- |
| Structural layouts, Player size, Sticky player | Normal watch page; viewport at least 1000 px wide. |
| Compact grid | Home page; viewport at least 1100 px wide. |
| Thumbnail zoom and Button glow | Supported hover-capable devices; reduced motion is not requested. |

The first group is suspended in theater, fullscreen and miniplayer when those modes are detected. Return to the normal player and widen the browser window if necessary.

</details>

<details>
<summary><b>Does Hide Shorts remove Shorts completely or change my recommendations?</b></summary>

No. It hides supported Shorts elements visually, such as shelves, cards and navigation links. It does not change YouTube's recommendation algorithm, account settings or viewing history, and direct Shorts URLs can still be opened. Newly introduced YouTube elements may require selector updates.

</details>

<details>
<summary><b>Are the dislike counts accurate?</b></summary>

The **Show dislikes** feature displays estimates from Return YouTube Dislike, not official YouTube totals. Values may differ from actual counts and may be unavailable for some videos. If the service is unreachable or returns an invalid response, Betty Tube does not add a count. No votes are submitted.

</details>

---

## 🎨 Themes & Theme Studio

<details>
<summary><b>Why isn't the theme I created visible on YouTube?</b></summary>

**Save theme** stores a draft in your library; it does not automatically select a new theme. Choose **Save and apply**, or select the saved theme in the popup. Also check that the main switch is enabled and refresh any tabs opened before the extension was installed or updated.

Saving a custom theme that is already active will update its site palette.

</details>

<details>
<summary><b>Can I change the popup colors without changing YouTube?</b></summary>

Yes. The appearance selector at the top of the popup and Theme Studio is independent of the site's theme:

| Appearance | Result |
| --- | --- |
| Dark | Dark extension interface. |
| Light | Light extension interface. |
| System | Follows the browser's preferred color scheme. |
| YouTube theme | Uses the selected site palette; falls back to System if Original YouTube is selected. |

Both extension interfaces use the same setting. It remains active even when YouTube customizations are paused.

</details>

<details>
<summary><b>How do I edit a theme without overwriting it?</b></summary>

Select the theme, click **Duplicate**, edit the new draft, and save it under a name of your choice. **Revert changes** restores the draft's starting values. Built-in presets cannot be overwritten; saving an edited preset creates a custom theme instead.

</details>

<details>
<summary><b>How do I share, back up or import a custom theme?</b></summary>

1. Open Theme Studio and select the theme or draft you want to share.
2. Click **Export JSON** to download a `.betty.json` file.
3. On the other installation, click **Import JSON**, choose the file and save or apply the imported draft.

The library supports up to 100 custom themes. Imports must be no larger than 100,000 bytes and follow the Betty Tube theme format. Existing theme names are preserved. The importer uses validated design values only; it does not interpret theme files as CSS or execute JavaScript.

See the [theme file specification and JSON example](DEVELOPMENT.md#theme-file-format).

</details>

<details>
<summary><b>Why does Theme Studio look different from the real YouTube website?</b></summary>

The Home and Video previews are local simulations that demonstrate colors, typography, radius and contrast. They do not load a live copy of YouTube. The actual website may use different components, layouts or experimental designs. The readability check flags supported text contrast ratios below 4.5:1, but does not guarantee accessibility across all of YouTube.

</details>

<details>
<summary><b>Can I get my deleted theme back?</b></summary>

There is no built-in recycle bin for deleted themes. If you have an exported JSON copy, import it again and save it to your library. Deleting the currently active custom theme returns the site palette to Original YouTube.

</details>

---

## 🔐 Privacy & compatibility

<details>
<summary><b>Does Betty Tube track me or send data to external services?</b></summary>

The supplied extension does not include analytics or telemetry and stores settings locally. The exception to its local-only visual operation is the optional Show dislikes feature: it sends the current video ID to the Return YouTube Dislike API to retrieve an estimate. Requests omit credentials; the remote service can still receive ordinary network metadata, including your IP address. Disable Show dislikes if you do not want those requests.

No theme data or voting actions are sent to that service by Betty Tube.

</details>

<details>
<summary><b>Why does the extension need access to YouTube and another website?</b></summary>

The `storage` permission lets it retain preferences and themes. Declared content scripts apply enhancements on `youtube.com` and `www.youtube.com`. Host access to `returnyoutubedislikeapi.com` enables the optional dislike lookup. The API host permission is declared even when the feature is off, but the lookup is triggered by the feature.

</details>

<details>
<summary><b>Does Betty Tube use AI or send my videos to an AI service?</b></summary>

No. AI was used to assist part of the development process, not as a runtime component. The extension does not contain an AI model or integration with an AI API. Read [AI.md](AI.md) for the disclosure.

</details>

<details>
<summary><b>Does it work on Firefox, Safari or mobile YouTube?</b></summary>

The supplied version is a Manifest V3 extension designed for desktop Chromium browsers, including Chrome, Edge and Brave. Firefox, Safari, mobile YouTube and embedded players are not documented as supported targets. Compatibility with every Chromium browser or version is not guaranteed.

</details>

<details>
<summary><b>Can I use Betty Tube with other YouTube extensions?</b></summary>

You can try, but extensions that modify the same player, layout, buttons or colors may conflict. If an issue appears, temporarily disable other YouTube customization extensions and test Betty Tube alone. Avoid running multiple copies of Betty Tube at once.

</details>

<details>
<summary><b>Does it block ads or unlock YouTube Premium features?</b></summary>

No. Betty Tube is intended for visual customization and distraction reduction, not ad blocking, downloading videos or unlocking paid features. Hiding an interface element does not change the underlying video or account entitlements.

</details>

---

## 🛠️ Troubleshooting

### Something isn't working — what should I try first?

| Symptom | First things to check |
| --- | --- |
| Nothing changes | Enable the extension and main switch, select a feature, reload the YouTube tab. |
| Layout is broken | Pause, refresh, re-enable only the affected layout; test at normal desktop width. |
| Feature cannot be found | Select All, clear the search and turn off the Active filter. |
| Animations do not play | Disable Reduce motion and check the system's reduced-motion preference. |
| Dislike count is missing | Check Show dislikes, try another video and reload; the external API may be unavailable. |
| Theme import fails | Check the file format, six-digit hex colors and file size. |
| Theme cannot be saved | Correct invalid colors and check whether the 100-theme library limit has been reached. |
| Other changes appear unexpectedly | Test without competing YouTube extensions and with Original YouTube selected. |

If the issue remains, check that only one copy of Betty Tube is installed. YouTube changes its DOM and runs interface experiments, so a previously working selector may need updating. Pausing Betty Tube and refreshing the tab is the quickest way to return to the native layout for comparison.

### How can I report a useful bug?

[Open an issue](https://github.com/Aloc08/Betty-Tube/issues) and include enough detail to reproduce it. You can copy the following template:

```text
Betty Tube version:
Browser and version:
Operating system:
Page type (Home / Video / Playlist / Queue / Search / Live):
Viewport width and player mode:
Enabled features and selected layout:
Selected YouTube theme:

Steps to reproduce:
1.
2.
3.

Expected behavior:
Actual behavior:
Does it also happen with other extensions disabled?
Screenshot or relevant console error (optional):
```

Remove personal details, private video URLs, account identifiers and sensitive information before sharing screenshots or logs.

Automated tests use local fixtures and mocked extension APIs, not every live YouTube variant. See [DEVELOPMENT.md](DEVELOPMENT.md#testing) for details.

---

Still have a question? [Open an issue](https://github.com/Aloc08/Betty-Tube/issues) or return to the [README](README.md).
