# Jack Gao — A collection in orbit

An interactive solar-system portfolio, published at **https://jackgao1540.github.io/**. Contents highlights **Sun / About me**, **Saturn / Work experience**, **Jupiter / Projects**, **Mercury / Reads & resources**, and **Mars / Posts**, in that order. These five bodies hold all page content. Other bodies remain selectable in the scene with name-only cues, without facts or destination links.

## Edit the atlas

- **Destination names and routes:** edit `planets` and `pages` in `app.js`. `contentsBodies` controls the five-item directory and next-page sequence. Sun, Mercury and Mars page content lives in `editorial-content.js`; Saturn's resume-style employment history lives in `work-history.js`. Existing `#/posts`, `#/work` and `#/favourites` links retain their URLs, while Sun uses `#/about-me`. Legacy `#/diep-genie` and `#/pictures` links redirect to Projects and About me; old `#/about/<body>` facts links become scene selections. Hash routes work on static hosting and refresh safely.
- **Sun photographs:** `sun-gallery.js` defines the nine supplied photos, their order, alt text and responsive variants in `assets/gallery/`. The About me gallery preserves the full image frames and opens full-resolution copies.
- **Moon catalogue:** edit `moons.js` for selected satellite measurements and source links; `moon-renderer.js` controls their display layout, materials, frame transforms and clock. The atlas keeps a representative major-moon roster in the shared world, not every known satellite. See the moon section in `ASSET-CREDITS.md` for reference planes, presentation scales, and date limitations.
- **Bodies, orbit placement, camera motion, and materials:** edit `PLANETS` and the scene functions in `scene.js`. The scene uses Three.js, with a 2D fallback when WebGL is unavailable. Sizes and distances are compressed for exploration.
- **Contents sidebar:** use the top-right Contents button on any page to open the destination list. It remains hidden until requested and supports keyboard navigation and native scrolling.
- **Layout, navigation, and fonts:** edit `index.html` and `style.css`. Fonts, Three.js, and visual assets are served locally.

## Explore

The home page opens in a dark introduction: “Jack Gao” and “A collection of myself displayed in orbit.” type into view. Scroll down, swipe upward, press a down-navigation key, or activate the chevron to unfold the light animation and pull back from the Sun into the atlas. Reduced-motion visitors see the complete introduction and enter the overview without the burst or camera movement. Direct links to planets and articles bypass the introduction. `intro.js` controls this entrance; the Sun-to-overview camera path lives in `scene.js`.

Click a body or scroll inward over it to approach continuously in the shared solar system. Its small popup names the planet. Content bodies also link to their associated page; only activating that link opens the topic. Drag with a mouse, pen, or one finger to orbit; two fingers pinch around a planet to approach and keep zooming. A single wheel or pinch stream continues into near-surface optical magnification without a separate isolated scene. Scroll outward to back away smoothly into the overview. The other planets and the selected major moons remain in the world, with ordinary occlusion and viewport visibility. Hover or tap a moon for a short name cue. Click **Jack Gao** to reset the overview. Contents and articles scroll normally, and the browser tab title stays **jackgao1540** on every route.

With a fine primary pointer (including a narrow desktop window or touch laptop), outward zoom automatically clears the selection once the globe’s projected width falls below 10% of the viewport width. On touch-first mobile devices in portrait, outward zoom or pinch clears it once the globe’s projected height falls below 15% of the visible scene height. Landscape uses the same 10% projected-width rule as desktop. Rotating the device alone does not clear a selection. Rings do not count toward either measurement. The camera keeps its current aim and remaining zoom instead of swinging back to the Sun; simply selecting or zooming inward never triggers this rule.

The supplied FTL theme requests looping playback at page load and continues across in-page routes. If the browser blocks audible autoplay, playback retries after interaction or through the **Sound** button. Turning sound off is remembered across navigation and reloads.

The galaxy sky, solar system, and opening light burst render on a small pixel grid and scale with nearest-neighbor sampling. All text uses locally hosted pixel fonts while remaining selectable HTML: Pixelify Sans for lettering and Orbit Pixel Symbols for the planetary and navigation glyphs. `pixel-renderer.js` controls the grid, stepped sky colors and texture-edge blending; `controls.js` shares captured-pointer drag and pinch behavior between WebGL and the 2D fallback. Near-surface camera limits scale with each planet’s radius, and its moving center is tracked directly to keep the camera outside the surface.

## Preview

Serve this folder with any static HTTP server; opening `index.html` as a `file:` URL will not load ES modules correctly. For example, with Python installed:

```sh
python -m http.server 8000
```

Then open `http://localhost:8000/`. No build step or package installation is required. GitHub Pages publishes the `main` branch at the repository root.

## Visitor analytics

`analytics-config.js` contains the owner-supplied public GoatCounter site code `jackgao1540`, routing counts to `https://jackgao1540.goatcounter.com/count`. No API key belongs in the site. Set the code to an empty string to disable all analytics requests. Add `jackgao1540.github.io` to the GoatCounter site's allowed domains and keep its dashboard private. Open the owner's GoatCounter dashboard to see referring sources, content/planet paths and events.

`analytics.js` uses GoatCounter's documented [stable browser count endpoint](https://www.goatcounter.com/help/pixel), with nonblocking requests and no SDK. This avoids sending raw query parameters (the standard SDK includes them), browser credentials, cookies, or analytics identifiers in storage. The existing soundtrack preference is unrelated. DNT and Global Privacy Control disable reporting; localhost previews, embedded copies and prerenders do not report. A blocked collector never prevents navigation. Requests expose the portfolio origin as HTTP Referer for allowed-domain checks; the `r` field contains only the original external referring origin, with its path/query/fragment removed. Known `utm_source` values `resume`, `linkedin`, `github`, `twitter`, or `instagram` may replace that field; arbitrary source/campaign values are discarded. For example, share `https://jackgao1540.github.io/?utm_source=resume#/projects` from a résumé.

Overview, each planet view and each content page have finite path labels. Repeated route callbacks, scene frames and duplicate hash/history events do not create extra hits. A `planet-select:<planet>` event records transitions to a different associated planet, including direct content/Contents entry; opening its content from the selected planet adds a page hit without a second planet event. Returning through overview permits a fresh selection. `link:<source-route>:<destination>` events record primary/keyboard and middle-click activations of known navigation, social/project/resource links, the same-origin Diep-Genie showcase, and nine full-size gallery photos. Unknown URLs, link text, arbitrary queries and fragments are never sent. Add new outbound destinations to the finite allowlist when editing content.

GoatCounter normally displays visits per page rather than every repeated pageview; see [sessions and visitors](https://www.goatcounter.com/help/sessions). Events use `no_session` (`ns`) so repeated intentional activations count, while page paths retain normal visitor aggregation. Empty/direct referrers and privacy restrictions can limit attribution; analytics is an aggregate picture, not a record of every visitor.

Run the transport/routing privacy checks with `node --test tests/analytics.test.js`. Browser QA should intercept the collector, use a test-only code in the served config, and exercise both UI and direct routes without sending test traffic to the production collector.

## Credits

See [ASSET-CREDITS.md](ASSET-CREDITS.md) for image provenance, source links, and rendering notes; [Three.js MIT license](assets/vendor/THREE-LICENSE.txt), [DM Mono OFL](assets/fonts/DMMono-OFL.txt), and [Instrument Serif OFL](assets/fonts/InstrumentSerif-OFL.txt) are included with their assets.
