import json
import os
import re
import base64
from pathlib import Path

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
ORIGIN = 'https://www.youtube.com'
VIDEO = '/watch?v=abcdefghijk&list=PLtest'
MOCK = """
(() => {
    const shared = window.top.__btTestStorage ||= { values: {}, listeners: new Set() };
    window.chrome = {
        storage: {
            local: {
                get: async () => ({...shared.values}),
                set: async values => {
                    Object.assign(shared.values, values);
                    for (const fn of shared.listeners) fn({}, 'local');
                }
            },
            sync: { get: async () => ({}) },
            onChanged: { addListener: fn => shared.listeners.add(fn), removeListener: fn => shared.listeners.delete(fn) }
        },
        runtime: { openOptionsPage: async () => {}, sendMessage: async () => ({value: 42}) }
    };
})();
"""
FIXTURE = '''<!doctype html><html><head>
<link rel="stylesheet" href="/content/youtube.css">
<style>
ytd-app,ytd-watch-flexy,ytd-comments,ytd-playlist-panel-renderer,ytd-live-chat-frame,
ytd-browse,ytd-rich-item-renderer,ytd-post-renderer,ytd-rich-grid-media { display:block; }
#columns { display:flex; gap:20px; } #primary { width:65%; } #secondary { width:35%; }
#player { height:300px; background:#222; } #comments,#playlist,#related { min-height:80px; }
#metadata { min-height: 100px; } #description { min-height: 60px; }
#playlist { position: absolute; height: 0; min-height: 0; max-height: 0; }
ytd-playlist-panel-renderer { position: absolute; top: 0; height: 0; max-height: 0; }
ytd-playlist-panel-renderer #container { position: absolute; top: 0; height: 0; }
ytd-playlist-panel-renderer #items { position: absolute; top: 36px; height: 520px; }
ytd-playlist-panel-renderer #header { height: 36px; }
ytd-playlist-panel-renderer #items > div { height: 520px; }
[hidden] { display:none !important; }
</style>
<script defer src="/core/settings.js"></script><script defer src="/content/engine.js"></script>
</head><body><ytd-app><ytd-watch-flexy video-id="abcdefghijk"><div id="columns">
<div id="primary"><div id="primary-inner"><div id="player"><div class="ytp-watermark">logo</div>
<div class="ytp-cards-button">card</div><div id="cinematics">ambient</div></div>
<div id="metadata">Metadata<div id="description">Description</div></div><ytd-comments id="comments">Comments</ytd-comments></div></div>
<div id="secondary"><div id="secondary-inner"><div id="playlist"><ytd-playlist-panel-renderer><div id="container" class="ytd-playlist-panel-renderer"><div id="header">Playlist</div><div id="items" class="ytd-playlist-panel-renderer"><div>Video</div></div></div></ytd-playlist-panel-renderer></div>
<ytd-live-chat-frame>Chat</ytd-live-chat-frame><div id="related">Suggerimenti</div></div></div>
</div></ytd-watch-flexy><ytd-browse page-subtype="home" hidden><ytd-rich-item-renderer id="post"><ytd-post-renderer>Post</ytd-post-renderer></ytd-rich-item-renderer><ytd-rich-grid-media><div id="avatar-link">Avatar</div></ytd-rich-grid-media></ytd-browse></ytd-app></body></html>'''


def mount(frame, html, css, scripts, watch=False):
    html = re.sub(r'<link[^>]+>', '', html)
    html = re.sub(r'<script[^>]*>.*?</script>', '', html, flags=re.S)
    logo = base64.b64encode((ROOT / 'assets/icons/bt_logo.png').read_bytes()).decode()
    html = html.replace('../assets/icons/bt_logo.png', 'data:image/png;base64,' + logo)
    frame.set_content(html)
    frame.evaluate(MOCK)
    for file in css:
        frame.add_style_tag(content=(ROOT / file).read_text())
    for file in scripts:
        code = (ROOT / file).read_text()
        if watch and file == 'content/engine.js':
            frame.evaluate("url => window.__btTestLocation = new URL(url)", ORIGIN + VIDEO)
            frame.evaluate("code => new Function('location', code)(window.__btTestLocation)", code)
        else:
            frame.add_script_tag(content=code)


def add_frame(page, name, width, height):
    page.evaluate("""([name, width, height]) => {
        const frame = document.createElement('iframe');
        frame.id = name; frame.style.cssText = `width:${width}px;height:${height}px;border:0;display:block`;
        document.body.append(frame);
    }""", [name, width, height])
    return page.locator('#' + name).element_handle().content_frame()


def navigate(page, path, video_id=None):
    page.evaluate('''([path, id]) => {
        document.dispatchEvent(new Event('yt-navigate-start'));
        window.__btTestLocation.href = new URL(path, window.__btTestLocation.href).href;
        const watch = document.querySelector('ytd-watch-flexy');
        watch.hidden = !id;
        document.querySelector('ytd-browse').hidden = !!id;
        if (id) watch.setAttribute('video-id', id);
        document.dispatchEvent(new Event('yt-navigate-finish'));
    }''', [path, video_id])


def assert_playlist_flow(page):
    boxes = page.evaluate('''() => {
        const rect = selector => {
            const el = document.querySelector(selector);
            const r = el.getBoundingClientRect();
            return {top: r.top, bottom: r.bottom, height: r.height};
        };
        return {
            player: rect('#player'),
            playlist: rect('#primary-inner > [data-bt-relocated="playlist"], #primary-inner > #playlist, #primary-inner > ytd-playlist-panel-renderer'),
            panel: rect('ytd-playlist-panel-renderer'),
            container: rect('ytd-playlist-panel-renderer #container'),
            items: rect('ytd-playlist-panel-renderer #items'),
            metadata: rect('#metadata'),
            description: rect('#description'),
            comments: rect('#comments')
        };
    }''')
    assert boxes['playlist']['top'] >= boxes['player']['bottom'] - 1, boxes
    assert boxes['playlist']['height'] > 0, boxes
    assert boxes['items']['height'] > 0, boxes
    bottom = max(boxes[key]['bottom'] for key in ('playlist', 'panel', 'container', 'items'))
    for key in ('metadata', 'description', 'comments'):
        assert boxes[key]['top'] >= bottom - 1, boxes


def run():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.getenv('CHROMIUM', '/usr/bin/chromium'),
            headless=True,
            args=['--no-sandbox'],
        )
        context = browser.new_context(viewport={'width': 1440, 'height': 950})
        errors = []
        host = context.new_page()
        host.on('pageerror', lambda error: errors.append(str(error)))
        host.set_content('<html><body style="margin:0"></body></html>')
        page = add_frame(host, 'watch-frame', 1440, 950)
        mount(page, FIXTURE, ['content/youtube.css'], ['core/settings.js', 'content/engine.js'], watch=True)
        popup = add_frame(host, 'popup-frame', 410, 600)
        popup_html = (ROOT / 'popup/popup.html').read_text()
        mount(popup, popup_html, ['core/ui.css', 'popup/popup.css'], ['core/settings.js', 'core/ui.js', 'popup/popup.js'])
        expect(popup.locator('#style1')).to_have_count(1)

        # All events occur in the same JavaScript turn.
        popup.evaluate('''() => ['style1','hideWatermark','hideChat','hidePosts','hideAvatars','hideAmbient','hidePlayerCards'].forEach(id => {
            const el = document.getElementById(id); el.checked = true; el.dispatchEvent(new Event('change'));
        })''')
        expect(page.locator('ytd-watch-flexy')).to_have_attribute('data-bt-layout', 'style1')
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)
        expect(page.locator('#secondary > #comments')).to_have_count(1)
        assert_playlist_flow(page)
        # A dynamically expanded description and a resized playlist must not overlap.
        page.locator('#description').evaluate("el => el.style.minHeight = '280px'")
        page.locator('ytd-playlist-panel-renderer #items > div').evaluate("el => el.style.height = '840px'")
        assert_playlist_flow(page)
        # YouTube may insert a new sibling between the player and the relocated panel.
        page.evaluate("document.querySelector('#player').after(document.querySelector('#metadata'))")
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)
        assert_playlist_flow(page)
        # Closing and reopening the playlist list must update the reserved height.
        page.locator('ytd-playlist-panel-renderer #items').evaluate('el => el.hidden = true')
        expect(page.locator('ytd-playlist-panel-renderer #items')).to_be_hidden()
        page.locator('ytd-playlist-panel-renderer #items').evaluate('el => el.hidden = false')
        assert_playlist_flow(page)
        for selector in ('.ytp-watermark', '.ytp-cards-button', 'ytd-live-chat-frame'):
            expect(page.locator(selector)).to_be_hidden()
        assert page.locator('#cinematics').evaluate('(el) => getComputedStyle(el).visibility') == 'hidden'
        # A newly opened popup reads the persisted settings.
        popup = add_frame(host, 'popup-reopened', 410, 600)
        mount(popup, popup_html, ['core/ui.css', 'popup/popup.css'], ['core/settings.js', 'core/ui.js', 'popup/popup.js'])
        for item in ('style1', 'hideWatermark', 'hideChat', 'hidePosts', 'hideAvatars', 'hideAmbient', 'hidePlayerCards'):
            expect(popup.locator('#' + item)).to_be_checked()

        # Playlist and comments return to the native positions in theater mode.
        page.locator('ytd-watch-flexy').evaluate("el => el.setAttribute('theater', '')")
        expect(page.locator('#secondary-inner > #playlist')).to_have_count(1)
        expect(page.locator('#primary-inner > #comments')).to_have_count(1)
        assert page.locator('#playlist').evaluate('el => getComputedStyle(el).position') == 'absolute'
        page.locator('ytd-watch-flexy').evaluate("el => el.removeAttribute('theater')")
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)

        # Focus does not hide the playlist; the grid also supports hidden comments.
        popup.evaluate("document.getElementById('focus').click()")
        expect(page.locator('#playlist')).to_be_visible()
        expect(page.locator('#primary-inner > #comments')).to_have_count(1)
        popup.evaluate("document.getElementById('focus').click(); document.getElementById('hideComments').click()")
        expect(page.locator('#comments')).to_be_hidden()
        expect(page.locator('#playlist')).to_be_visible()
        popup.evaluate("document.getElementById('hideComments').click()")
        expect(page.locator('#secondary > #comments')).to_have_count(1)

        navigate(page, '/', None)
        expect(page.locator('#secondary-inner > #playlist')).to_have_count(1)
        expect(page.locator('#primary-inner > #comments')).to_have_count(1)
        expect(page.locator('#post')).to_be_hidden()
        expect(page.locator('#avatar-link')).to_be_hidden()
        navigate(page, VIDEO, 'abcdefghijk')
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)
        popup.evaluate("document.getElementById('style3').click()")
        expect(page.locator('#secondary-inner > #playlist')).to_have_count(1)
        expect(page.locator('#secondary-inner > #comments')).to_have_count(1)
        popup.evaluate("document.getElementById('style1').click()")
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)
        popup.evaluate("document.getElementById('enabled').click()")
        expect(page.locator('#secondary-inner > #playlist')).to_have_count(1)
        expect(page.locator('#primary-inner > #comments')).to_have_count(1)
        popup.evaluate("document.getElementById('enabled').click()")
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)

        # Replacing a playlist wrapper while centered must not leave the old one in the primary.
        page.evaluate('''() => {
            document.querySelector('#secondary-inner').replaceChildren();
            const wrapper = document.createElement('div'); wrapper.id = 'playlist';
            wrapper.innerHTML = '<ytd-playlist-panel-renderer>New playlist</ytd-playlist-panel-renderer>';
            document.querySelector('#secondary-inner').append(wrapper);
        }''')
        expect(page.locator('#primary-inner > #playlist')).to_have_text('New playlist')
        expect(page.locator('#playlist')).to_have_count(1)

        host.locator('#watch-frame').evaluate("el => el.style.width = '900px'")
        expect(page.locator('#secondary-inner > #playlist')).to_have_count(1)
        host.locator('#watch-frame').evaluate("el => el.style.width = '1440px'")
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)
        navigate(page, '/watch?v=abcdefghijk', 'abcdefghijk')
        # A visible queue can exist even without a list parameter.
        expect(page.locator('#primary-inner > #player + #playlist')).to_have_count(1)
        page.locator('#playlist').evaluate('el => el.remove()')
        expect(page.locator('#playlist')).to_have_count(0)
        page.evaluate('''document.querySelector('#secondary-inner').insertAdjacentHTML('afterbegin', '<ytd-playlist-panel-renderer><div id="container" class="ytd-playlist-panel-renderer"><div id="header">Queue</div><div id="items" class="ytd-playlist-panel-renderer"><div>Video</div></div></div></ytd-playlist-panel-renderer>')''')
        expect(page.locator('#primary-inner > #player + ytd-playlist-panel-renderer')).to_have_count(1)
        assert_playlist_flow(page)

        popup.locator('#active-only').check()
        expect(popup.locator('#style2')).to_have_count(0)
        expect(popup.locator('#style1')).to_have_count(1)
        popup.locator('#active-only').uncheck()
        popup.locator('#theme').select_option('paper')
        popup.locator('#ui').select_option('theme')
        studio = add_frame(host, 'studio-frame', 1440, 950)
        mount(studio, (ROOT / 'studio/index.html').read_text(), ['core/ui.css', 'studio/studio.css'], ['core/settings.js', 'core/ui.js', 'studio/studio.js'])
        expect(studio.locator('#ui')).to_have_value('theme')
        expect(studio.locator('html')).to_have_attribute('data-ui', 'light')
        assert popup.locator('html').evaluate("el => getComputedStyle(el).getPropertyValue('--bg').trim()") == '#f7f5ef'
        assert studio.locator('html').evaluate("el => getComputedStyle(el).getPropertyValue('--bg').trim()") == '#f7f5ef'
        studio.locator('#ui').select_option('dark')
        expect(popup.locator('#ui')).to_have_value('dark')
        studio.locator('#duplicate').click()
        studio.locator('#name').fill('Test palette')
        studio.locator('#accent-hex').fill('#123456')
        studio.locator('#apply').click()
        expect(studio.locator('#active-name')).to_have_text('Test palette')
        expect(page.locator('html')).to_have_attribute('data-bt-theme', re.compile('custom-'))
        studio.locator('#name').fill('Temporary edit')
        host.once('dialog', lambda dialog: dialog.accept())
        studio.locator('#revert').click()
        expect(studio.locator('#name')).to_have_value('Test palette')
        studio.evaluate("""() => {
            const original = URL.createObjectURL.bind(URL);
            URL.createObjectURL = blob => { window.__export = blob; return original(blob); };
            HTMLAnchorElement.prototype.click = () => {};
        }""")
        studio.locator('#export').click()
        data = json.loads(studio.evaluate('() => window.__export.text()'))
        assert data['theme']['accent'] == '#123456'
        studio.locator('#file').set_input_files({'name':'test.betty.json','mimeType':'application/json','buffer':json.dumps(data).encode()})
        expect(studio.locator('#draft')).to_have_text('Unsaved')
        studio.locator('#save').click()
        expect(studio.locator('#custom .theme-card')).to_have_count(2)
        assert not errors, errors
        screenshot_dir = os.getenv('BETTY_SCREENSHOTS')
        if screenshot_dir:
            popup.locator('#theme').select_option('midnight')
            studio.locator('#presets button').first.click()
            expect(studio.locator('#active-name')).to_have_text('Midnight')
            host.locator('#studio-frame').evaluate("el => el.style.height = '1100px'")
            studio.evaluate('window.scrollTo(0, 0)')
            popup.evaluate("document.querySelector('main').scrollTop = 0")
            folder = Path(screenshot_dir)
            folder.mkdir(parents=True, exist_ok=True)
            host.locator('#popup-reopened').screenshot(path=folder / 'popup.png')
            host.locator('#studio-frame').screenshot(path=folder / 'studio.png')
        browser.close()
        print('Chromium: OK (simulated DOM and APIs)')


if __name__ == '__main__':
    run()
