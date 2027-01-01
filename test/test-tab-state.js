// Run with node test/test-tab-state.js. Only the Chrome calls used by these scripts are mocked.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { analyzeText } = require('../src/analyzer');

const run = (file, context) => vm.runInNewContext(fs.readFileSync(require.resolve(file), 'utf8'), context);
let receive, navigate, request, mutate, badge, stored;
const location = { href: 'https://example.org/article' };
const chrome = {
  tabs: {
    onUpdated: { addListener(fn) { navigate = fn; } },
    onRemoved: { addListener() {} },
    async sendMessage(id, message) { request(message, {}, () => {}); }
  },
  storage: { session: {
    async set(values) { stored = values.tab_1; },
    async remove() { stored = undefined; }
  } },
  action: {
    async setBadgeText({ text }) { badge = text; },
    async setBadgeBackgroundColor() {},
    async setBadgeTextColor() {}
  },
  runtime: { onMessage: { addListener(fn) { receive = fn; } } }
};
run('../background/background.js', { chrome });
let text = 'word '.repeat(20);
run('../content/content.js', {
  analyzeText, location, window: { addEventListener() {} }, document: { readyState: 'complete', body: {} },
  extractPageContent: () => ({ text }),
  MutationObserver: class { constructor(fn) { mutate = fn; } observe() {} },
  setTimeout() {}, clearTimeout() {},
  chrome: { runtime: {
    onMessage: { addListener(fn) { request = fn; } },
    async sendMessage(message) { receive(message, { tab: { id: 1 } }, () => {}); }
  } }
});

const flush = () => new Promise(setImmediate);
function scan() {
  let result;
  request({ type: 'GET_PAGE_ANALYSIS' }, {}, response => { result = response.result; });
  return result;
}

async function verify() {
  const valid = scan();
  await flush();
  assert.equal(badge, String(valid.score));
  assert.equal(stored.wordCount, 20);
  for (const short of ['', 'word '.repeat(19)]) {
    text = 'word '.repeat(20);
    mutate();
    scan(); // Queue a valid update just before the page loses its content.
    text = short;
    mutate();
    assert.ok(scan().wordCount < 20);
    await flush();
    assert.equal(badge, '');
    assert.equal(stored, undefined);
  }
  text = 'word '.repeat(50);
  location.href += '/next';
  navigate(1, { url: location.href });
  await flush();
  assert.equal(stored.wordCount, 50);
  navigate(1, { status: 'loading' });
  await flush();
  assert.equal(badge, '');
  assert.equal(stored, undefined);
  // Popup fallback replies can arrive after navigation or a newer scan.
  const popup = message => new Promise(resolve => receive({ tabId: 1, ...message }, {}, resolve));
  const begin = scanId => popup({ type: 'BEGIN_FALLBACK', scanId });
  const finish = scanId => popup({ type: 'PAGE_ANALYZED', scanId, result: valid });
  await begin('old');
  navigate(1, { status: 'loading' }); // same URL
  assert.equal((await finish('old')).success, false);
  await flush();
  assert.equal(badge, '');
  assert.equal(stored, undefined);
  await begin('first');
  await begin('second');
  assert.equal((await finish('first')).success, false);
  assert.equal((await finish('second')).success, true);
  assert.equal(stored.wordCount, 20);
  assert.equal((await finish('second')).success, false);
  await begin('superseded');
  request({ type: 'RESCAN_PAGE' }, {}, () => {});
  assert.equal((await finish('superseded')).success, false);
  await flush();
  assert.equal(stored.wordCount, 50);
  console.log('PASS: fallback invalidation, supersession and one-time delivery');
  console.log('PASS: short content, queued updates and navigation clear stale results');
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
