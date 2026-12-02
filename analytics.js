// GoatCounter's stable browser /count protocol: https://www.goatcounter.com/help/pixel
// Kept local so no raw URL queries, cookies, storage, or third-party SDK are used.
const planetIds = ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto'];
const contentPlanets = { 'about-me': 'sun', favourites: 'mercury', posts: 'mars', projects: 'jupiter', work: 'saturn' };
const externalLinks = new Map([
  ['github.com/jackgao1540', 'github-profile'],
  ['github.com/jackgao1540/Diep-Genie', 'diep-genie-repository'],
  ['github.com/jackgao1540/Google-GENIE-MiniGrid-Video-Tokenizer-and-Dynamics-Model', 'minigrid-repository'],
  ['github.com/jackgao1540/FABRIK_SFML', 'fabrik-repository'],
  ['github.com/jackgao1540/mandelbrot', 'mandelbrot-repository'],
  ['github.com/jackgao1540/dmoj-solutions', 'dmoj-repository'],
  ['www.linkedin.com/in/jackgao1540', 'linkedin'],
  ['x.com/jackgao1540', 'twitter'],
  ['www.instagram.com/jackgao1540', 'instagram'],
  ['diep.io', 'diep-game'],
  ['www.google.com/search', 'how-to-change-your-mind'],
  ['michaelpollan.com/books/how-to-change-your-mind', 'michael-pollan'],
  ['standardebooks.org/ebooks/fyodor-dostoevsky/crime-and-punishment/constance-garnett', 'crime-and-punishment'],
  ['arxiv.org/html/2611.09385v1', 'against-all-likelihood']
]);

function destination(path) {
  if (path === '') return { path: '/', label: 'overview', planet: null };
  if (Object.hasOwn(contentPlanets, path)) return { path: '/' + path, label: path, planet: contentPlanets[path] };
  const id = path.startsWith('planet/') ? path.slice(7) : '';
  if (planetIds.includes(id)) return { path: '/planet/' + id, label: 'planet-' + id, planet: id };
  return null;
}

function externalSource(referrer, origin) {
  try {
    const url = new URL(referrer);
    return /^https?:$/.test(url.protocol) && url.origin !== origin ? url.origin : '';
  } catch { return ''; }
}

export function createAnalytics(config = {}, win = window, doc = document) {
  // A code is public routing information, never an API key. No guessed default.
  const siteCode = config.siteCode || '';
  const endpoint = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(siteCode)
    ? 'https://' + siteCode + '.goatcounter.com/count' : null;
  // Only known public sharing labels may replace the referring origin.
  const source = new URLSearchParams(win.location.search).get('utm_source');
  const referrer = ['resume', 'linkedin', 'github', 'twitter', 'instagram'].includes(source)
    ? source : externalSource(doc.referrer, win.location.origin);
  let current = null;
  let selectedPlanet = null;
  const optedOut = () => win.navigator.doNotTrack === '1' || win.navigator.doNotTrack === 'yes'
    || win.doNotTrack === '1' || win.navigator.globalPrivacyControl === true;
  const send = (path, title, event = false) => {
    if (!endpoint || optedOut() || doc.visibilityState === 'prerender') return;
    // Local previews and embedded copies never report to the owner's production site.
    if (win.location.hostname !== 'jackgao1540.github.io' || win.self !== win.top) return;
    const params = new URLSearchParams({ p: path, t: title, r: referrer, rnd: Math.random().toString(36).slice(2, 10) });
    if (event) { params.set('e', 'true'); params.set('ns', 'true'); }
    if (win.navigator.webdriver) params.set('b', '153');
    try {
      // Opaque GET response is intentional; omit browser credentials and send only
      // our origin as HTTP Referer (compatible with GoatCounter domain allowlists).
      // keepalive lets same-tab outbound clicks complete without delaying navigation.
      win.fetch(endpoint + '?' + params, {
        method: 'GET', mode: 'no-cors', credentials: 'omit', referrerPolicy: 'origin',
        cache: 'no-store', keepalive: true
      }).catch(() => {});
    } catch { /* Analytics never interrupts the portfolio. */ }
  };

  function navigate(path) {
    const next = destination(path);
    if (!next || next.path === current?.path) return;
    current = next;
    send(next.path, next.label);
    // Content opened directly/via Contents selects its associated planet once;
    // opening content from that same planet is a pageview, not another selection.
    if (next.planet && next.planet !== selectedPlanet) send('planet-select:' + next.planet, 'Select ' + next.planet, true);
    selectedPlanet = next.planet;
  }

  function linkLabel(anchor) {
    let url;
    try { url = new URL(anchor.href, win.location.href); } catch { return null; }
    if (!/^https?:$/.test(url.protocol)) return null;
    if (url.origin === win.location.origin) {
      if (url.pathname === win.location.pathname && url.search === win.location.search) {
        if (url.hash === '#destinations') return 'contents';
        const path = url.hash.replace(/^#\/?/, '');
        const next = destination(path);
        return next ? 'navigate-' + next.label : null;
      }
      if (url.pathname === '/Diep-Genie/' || url.pathname === '/Diep-Genie') return 'diep-genie-showcase';
      const photo = url.pathname.match(/^\/assets\/gallery\/sun-(0[1-9])\.webp$/);
      return photo ? 'photo-' + photo[1] : null;
    }
    return externalLinks.get(url.hostname + url.pathname.replace(/\/$/, '')) || null;
  }

  function onLink(event) {
    if ((event.type === 'click' && event.button !== 0) || (event.type === 'auxclick' && event.button !== 1)) return;
    const anchor = event.target.closest?.('a[href]');
    if (!anchor) return;
    const label = linkLabel(anchor);
    if (label) send('link:' + (current?.label || 'overview') + ':' + label, label, true);
  }
  doc.addEventListener('click', onLink, true);
  doc.addEventListener('auxclick', onLink, true);
  return { navigate };
}
