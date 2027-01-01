const SAMPLE_TEXTS = {
  human: `Hey everyone! So yesterday I was debugging this weird memory leak in our WebSocket service and honestly, it took me like 4 hours to realize I had simply forgotten to unsubscribe from the heartbeat listener. Classic rookie mistake, right? Anyway, after drinking two cups of cold coffee and swearing at my terminal, everything clicked into place. The fix was literally two lines of code in the cleanup hook. I'm writing this quick post so nobody else loses their entire afternoon over something this silly! Don't repeat my mistakes.`,

  mixed: `When we redesigned our core dashboard last quarter, our biggest headache was keeping complex state synchronized across tabs. I've spent the better part of three weeks profiling re-renders, and honestly, raw Redux wasn't cutting it anymore. We decided to try hierarchical statecharts instead.

First and foremost, let us delve into the architectural foundations of statecharts. It is important to note that state synchronization plays a pivotal role in ensuring deterministic user flows. By eliminating impossible states, developers can harness the power of explicit transitions.

Furthermore, integrating state machines with reactive streams offers a structured mechanism for handling asynchronous side effects. The approach allows engineering teams to unlock new possibilities when orchestrating multi-step authentication workflows.

So if your app is drowning in boolean flags like isLoading and isError, give statecharts a shot. It took us a few days to get used to the syntax, but it completely eliminated our stale UI bugs.`,

  robot: `In today's fast-paced digital landscape, artificial intelligence plays a pivotal role in reshaping traditional enterprise workflows. It is important to note that machine learning stands as a testament to technological innovation, offering a plethora of multifaceted solutions across diverse sectors.
Furthermore, forward-thinking organizations must delve into cutting-edge paradigms to foster sustainable innovation and operational excellence. Harnessing the power of automated intelligence unlocks unprecedented opportunities — creating a rich tapestry of data-driven capabilities.
Additionally, modern enterprises are poised to revolutionize customer engagement by adopting holistic generative frameworks. Firstly, accelerating deployment cycles through automated pipelines; secondly, enhancing predictive telemetry; thirdly, fostering cross-functional synergy.
In conclusion, navigating the complexities of the modern technological era requires an unwavering commitment to continuous advancement. Embracing this revolutionary journey is of paramount importance for long-term strategic success.`,
};

let liveTabId = null;
let requestId = 0;
const $ = (id) => document.getElementById(id);
let manual = false;
const labels = { human: 'Journal', mixed: 'Blog', robot: 'Report' };
function renderAnalysis(data, state = 'error') {
  const good = data?.wordCount >= 20;
  $('returnText')?.remove();
  $('signals').replaceChildren();
  $('signals').scrollTop = 0;
  $('source').textContent = $('source').title = data?.domain || 'Current page';
  $('words').textContent = data
    ? data.wordCount.toLocaleString() + ' words'
    : '';
  $('again').hidden =
    manual ||
    (!data && state === 'error') ||
    state === 'blocked' ||
    state === 'loading';
  if (!good) {
    const [title, info] = data
      ? [
          'Too little text',
          'This check needs at least 20 words. Try a longer page or paste a passage.',
        ]
      : state === 'blocked'
        ? [
            'Restricted page',
            'Chrome restricts access to this page. Paste a passage to check it here.',
          ]
        : state === 'loading'
          ? ['Reading page…', 'Checking six writing patterns locally.']
          : [
              'Couldn’t read this page',
              'Try scanning again or paste a passage.',
            ];
    $('result').innerHTML =
      '<div class="empty"><h1>' + title + '</h1><p>' + info + '</p></div>';
    if (state === 'error' && !data) {
      const retry = document.createElement('button');
      retry.textContent = 'Try again';
      retry.onclick = () => loadActiveTabAnalysis(true);
      $('result').append(retry);
    }
    return;
  }
  const s = Math.min(100, Math.max(0, Number(data.score) || 0));
  const arr = data.details?.lengths?.length ? data.details.lengths : [1];
  const peak = arr.reduce((a, b) => Math.max(a, b), 1);
  const level =
    s <= 35
      ? 'Few AI patterns'
      : s <= 65
        ? 'Mixed patterns'
        : 'Many AI patterns';
  $('result').innerHTML =
    '<div class="hero"><div class="score">' +
    s +
    '<small>/ 100</small></div><div><div class="eyebrow">AI writing score</div><h1>' +
    level +
    '</h1></div></div><div class="ruler" role="img" aria-label="Bar height reflects sentence length. Color shows the score." title="Height shows sentence length. Color shows the score.">' +
    Array.from({ length: 75 }, (_, i) => {
      const t = ((i + 0.5) / 75) * arr.length;
      const length = arr[Math.floor(t)] || 0;
      const h = 6 + 54 * (length / peak) * Math.sin(Math.PI * (t % 1));
      const x = ((i + 0.5) / 75) * 100;
      return (
        '<i style="height:' +
        h +
        'px" class="' +
        (x > s ? '' : x < 35 ? 'lit' : x < 65 ? 'warm' : 'hot') +
        '"></i>'
      );
    }).join('') +
    '<b style="left:' +
    s +
    '%"></b></div><div class="scale" aria-hidden="true"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div><p>Writing patterns alone can’t prove authorship.</p>';
  const d = data.details || {};
  const phrases = (d.topCliches || [])
    .map((m) => '“' + m.phrase + '”')
    .join(', ');
  const rows = [
    [
      'cliches',
      'Stock phrases',
      36,
      'Frequent clichés and buzzwords raise the score.' +
        (phrases ? ' Matches include ' + phrases + '.' : ''),
    ],
    [
      'burstiness',
      'Sentence uniformity',
      26,
      'Sentences of similar length score higher. Fewer than three sentences get a default of 35%.',
    ],
    [
      'formality',
      'Formality',
      12,
      'Fewer contractions and conversational markers raise this signal.',
    ],
    [
      'lexical',
      'Repeated words',
      10,
      'A smaller share of unique words in nearby sentences raises this signal.',
    ],
    [
      'openers',
      'Paragraph openings',
      10,
      'More paragraphs starting with transitions such as “Furthermore” raise this signal.',
    ],
    [
      'structure',
      'List and dash use',
      6,
      'Dashes, bullets and ordered phrases like “firstly” raise this signal. Below 30 words the default is 15%.',
    ],
  ];
  $('signals').innerHTML =
    '<div class="heading"><span>Writing signals</span><span>Strength</span></div>';
  for (const [key, name, w, desc] of rows) {
    const v = data.breakdown[key],
      row = document.createElement('details');
    row.name = 'signal';
    row.innerHTML =
      '<summary>' +
      name +
      '<span class="bar"><i style="width:' +
      v +
      '%"></i></span><em>' +
      v +
      '%</em></summary><p></p>';
    row.querySelector('p').textContent =
      desc +
      ' Weight ' +
      w +
      '% · About ' +
      ((v * w) / 100).toFixed(1) +
      ' points out of 100.';
    row.ontoggle = () => {
      if (row.open) row.scrollIntoView({ block: 'nearest' });
    };
    $('signals').append(row);
  }
}
function edit() {
  ++requestId;
  liveTabId = null;
  manual = true;
  $('editor').hidden = false;
  $('reading').hidden = true;
  $('mode').textContent = 'Back to page';
  update();
  $('draft').focus();
}
function update() {
  const n = tokenize($('draft').value).words.length;
  $('count').textContent = n + ' words' + (n < 20 ? ' · 20 minimum' : '');
  $('check').disabled = n < 20;
}
$('draft').oninput = update;
$('mode').onclick = () => (manual ? loadActiveTabAnalysis() : edit());
$('again').onclick = () => loadActiveTabAnalysis(true);
function showText(text, label, sample = false) {
  $('editor').hidden = true;
  $('reading').hidden = false;
  renderAnalysis(analyzeText(text, label));
  const btn = document.createElement('button');
  btn.textContent = sample ? 'Return to my text' : 'Edit text';
  btn.onclick = edit;
  $('again').after(btn);
  btn.id = 'returnText';
  $('mode').focus();
}

$('check').onclick = () => showText($('draft').value, 'Pasted text');
// Keep the textarea and its undo history intact while inspecting examples.
for (const btn of document.querySelectorAll('[data-key]')) {
  const key = btn.dataset.key;
  btn.onclick = () =>
    showText(SAMPLE_TEXTS[key], labels[key] + ' example', true);
}
async function loadActiveTabAnalysis(force = false) {
  const id = ++requestId;
  liveTabId = null;
  manual = false;
  $('editor').hidden = true;
  $('reading').hidden = false;
  $('mode').textContent = 'Paste text';
  renderAnalysis(null, 'loading');
  try {
    if (!globalThis.chrome?.tabs) {
      if (force) await new Promise((resolve) => setTimeout(resolve, 400));
      if (id === requestId)
        renderAnalysis(analyzeText(SAMPLE_TEXTS.mixed, 'Blog example'));
      return;
    }
    const [tab] = await chrome.tabs.query({
      active: true,
      currentWindow: true,
    });
    if (id !== requestId) return;
    if (!tab || !tab.id) {
      renderAnalysis(null);
      return;
    }

    let urlDomain = '';
    try {
      if (tab.url) {
        const u = new URL(tab.url);
        urlDomain = u.hostname;
      }
    } catch (e) {
      urlDomain = 'tab';
    }

    // Check if this is a chrome:// or edge:// internal page
    if (
      tab.url &&
      (tab.url.startsWith('chrome://') ||
        tab.url.startsWith('edge://') ||
        tab.url.startsWith('chrome-extension://'))
    ) {
      renderAnalysis(null, 'blocked');
      return;
    }

    liveTabId = tab.id;
    // Try messaging the content script
    try {
      const response = await chrome.tabs.sendMessage(tab.id, {
        type: force ? 'RESCAN_PAGE' : 'GET_PAGE_ANALYSIS',
      });
      if (id !== requestId) return;
      if (response) {
        renderAnalysis(response.result);
        return;
      }
    } catch (msgErr) {
      // Content script may not be injected yet, attempt programmatic evaluation
    }

    if (id !== requestId) return;
    // Without a content script the popup must also update or clear the badge.
    const scanId = crypto.randomUUID();
    await chrome.runtime.sendMessage({
      type: 'BEGIN_FALLBACK',
      tabId: tab.id,
      scanId,
    });
    if (id !== requestId) return;
    let analysis = null;
    // Programmatic script injection fallback
    try {
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => {
          const ignore = 'script, style, noscript, nav, footer, header, svg';
          const clone = document.body ? document.body.cloneNode(true) : null;
          if (!clone) return '';
          clone.querySelectorAll(ignore).forEach((el) => el.remove());
          return clone.innerText || '';
        },
      });

      if (id !== requestId) return;
      if (typeof results?.[0]?.result === 'string') {
        const pageText = results[0].result;
        analysis = analyzeText(pageText, urlDomain);
      }
    } catch (scriptErr) {
      console.warn('Script injection failed:', scriptErr);
    }

    if (id !== requestId) return;
    const reply = await chrome.runtime.sendMessage({
      type: 'PAGE_ANALYZED',
      tabId: tab.id,
      scanId,
      result: analysis,
    });
    if (id === requestId) renderAnalysis(reply?.success ? analysis : null);
  } catch (err) {
    console.error('Error in loadActiveTabAnalysis:', err);
    if (id === requestId) renderAnalysis(null);
  }
}

// Keep an open popup in sync without overwriting explicit manual results.
if (typeof chrome !== 'undefined' && chrome.runtime?.onMessage) {
  chrome.tabs?.onUpdated?.addListener((tabId, change) => {
    if (tabId !== liveTabId || (change.status !== 'loading' && !change.url))
      return;
    ++requestId;
    renderAnalysis(null, 'loading');
  });

  chrome.runtime.onMessage.addListener((message, sender) => {
    if (
      liveTabId === null ||
      sender.tab?.id !== liveTabId ||
      message.type !== 'PAGE_ANALYZED'
    )
      return;
    if (sender.documentLifecycle && sender.documentLifecycle !== 'active')
      return;
    if (sender.url && sender.tab.url && sender.url !== sender.tab.url) return;
    ++requestId;
    renderAnalysis(message.result);
  });
}

window.addEventListener('DOMContentLoaded', () => loadActiveTabAnalysis());
