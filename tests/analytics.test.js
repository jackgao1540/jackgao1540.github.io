import test from 'node:test';
import assert from 'node:assert/strict';
import { createAnalytics } from '../analytics.js';

function fixture(config = { siteCode: 'owner-test' }, options = {}) {
  const requests = [], listeners = {};
  const win = {
    location: new URL(options.url || 'https://jackgao1540.github.io/?private=do-not-send'),
    navigator: options.navigator || {},
    fetch(url, init) { requests.push({ url: new URL(url), init }); return Promise.resolve(); }
  };
  win.self = win.top = win;
  const doc = {
    referrer: options.referrer || 'https://example.com/private?email=secret#fragment',
    visibilityState: 'visible',
    addEventListener(type, callback) { listeners[type] = callback; }
  };
  for (const target of [win, doc]) {
    for (const key of ['localStorage', 'sessionStorage', 'cookie']) {
      Object.defineProperty(target, key, { get() { throw new Error('Persistent state read: ' + key); } });
    }
  }
  const analytics = createAnalytics(config, win, doc);
  const click = (href, type = 'click', button = 0) => listeners[type]({ type, button, target: { closest() { return { href }; } } });
  return { analytics, win, doc, requests, click, paths: () => requests.map(r => r.url.searchParams.get('p')) };
}

test('disabled configuration, local preview, DNT and GPC send nothing', () => {
  for (const f of [fixture({}), fixture({ siteCode: 'invalid/site' }),
    fixture(undefined, { url: 'http://localhost:8000/' }),
    fixture(undefined, { navigator: { doNotTrack: '1' } }),
    fixture(undefined, { navigator: { globalPrivacyControl: true } })]) {
    f.analytics.navigate(''); f.analytics.navigate('projects');
    f.click('https://github.com/jackgao1540');
    assert.equal(f.requests.length, 0);
  }
});

test('navigation dedupes repeated route callbacks and separates planet/content', () => {
  const f = fixture();
  for (const path of ['', '', 'planet/sun', 'planet/sun', 'about-me', 'about-me', 'planet/sun', '', 'projects', 'projects', 'planet/jupiter']) f.analytics.navigate(path);
  assert.deepEqual(f.paths(), ['/', '/planet/sun', 'planet-select:sun', '/about-me', '/planet/sun', '/', '/projects', 'planet-select:jupiter', '/planet/jupiter']);
  for (const request of f.requests) {
    assert.equal(request.url.searchParams.get('r'), 'https://example.com');
    assert.equal(request.url.searchParams.has('q'), false);
    assert.equal(request.url.href.includes('secret'), false);
    assert.equal(request.init.credentials, 'omit');
    assert.equal(request.init.referrerPolicy, 'origin');
    assert.equal(request.init.keepalive, true);
  }
});

test('direct content, finite labels, same-origin gallery/showcase and mouse/keyboard link clicks', () => {
  const f = fixture(); f.analytics.navigate('projects');
  f.click('https://github.com/jackgao1540/Diep-Genie?secret=private');
  f.click('https://jackgao1540.github.io/Diep-Genie/');
  f.click('https://jackgao1540.github.io/assets/gallery/sun-09.webp', 'auxclick', 1);
  f.click('https://jackgao1540.github.io/?private=do-not-send#/about-me');
  f.click('https://unknown.example/private?secret=value');
  f.click('https://github.com/jackgao1540', 'auxclick', 2);
  f.analytics.navigate('__proto__');
  assert.deepEqual(f.paths(), ['/projects', 'planet-select:jupiter', 'link:projects:diep-genie-repository', 'link:projects:diep-genie-showcase', 'link:projects:photo-09', 'link:projects:navigate-about-me']);
  assert.ok(f.requests.slice(1).every(r => r.url.searchParams.get('e') === 'true'));
});

test('only known UTM sources accepted; referrer URL details discarded', () => {
  for (const [source, expected] of [['resume', 'resume'], ['email@example.com', 'https://example.com']]) {
    const f = fixture(undefined, { url: 'https://jackgao1540.github.io/?utm_source=' + encodeURIComponent(source) });
    f.analytics.navigate('');
    assert.equal(f.requests[0].url.searchParams.get('r'), expected);
  }
  const f = fixture(undefined, { referrer: 'https://jackgao1540.github.io/other?secret=private' });
  f.analytics.navigate('');
  assert.equal(f.requests[0].url.searchParams.get('r'), '');
});

test('all planet routes tracked; unavailable network never breaks navigation', async () => {
  const f = fixture();
  f.win.fetch = () => { throw new Error('offline'); };
  assert.doesNotThrow(() => f.analytics.navigate('planet/sun'));
  f.win.fetch = () => Promise.reject(new Error('blocked'));
  assert.doesNotThrow(() => f.analytics.navigate('work'));
  await new Promise(resolve => setTimeout(resolve, 0));
  const g = fixture();
  for (const id of ['sun', 'mercury', 'venus', 'earth', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune', 'pluto']) g.analytics.navigate('planet/' + id);
  assert.equal(g.requests.length, 20);
  g.win.navigator.doNotTrack = '1';
  g.analytics.navigate('');
  assert.equal(g.requests.length, 20);
});
