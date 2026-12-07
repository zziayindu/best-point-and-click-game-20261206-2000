// TIDELAMP — playtest driver. One job: play the game in headless Chrome
// over CDP and check the story-order puzzle chain end to end.
// Run with the game served first:  node serve.mjs &  node playtest.mjs
import { spawn } from 'node:child_process';

const PORT = process.env.SHOT_PORT ?? '8080';
const BASE = `http://127.0.0.1:${PORT}/`;
const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch { /* Chrome still starting. */ }
    await sleep(250);
  }
  throw new Error('no response from ' + url);
}

const chrome = spawn(CHROME, [
  '--headless=new',
  '--no-sandbox',
  '--disable-gpu',
  '--hide-scrollbars',
  '--window-size=1280,720',
  '--remote-debugging-port=9227',
  '--user-data-dir=/tmp/tidelamp-playtest-profile',
  'about:blank',
], { stdio: 'ignore' });

const failures = [];
function check(name, cond, detail) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${detail ? ' — ' + detail : ''}`);
  if (!cond) failures.push(name);
}

try {
  const targets = await getJson('http://127.0.0.1:9227/json/list');
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let nextId = 1;
  const pending = new Map();
  const pageErrors = [];
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      pageErrors.push(JSON.stringify(msg.params.exceptionDetails).slice(0, 400));
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  const evalJs = async (expr) => {
    const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true });
    if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
    return r.result.value;
  };
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 720, deviceScaleFactor: 1, mobile: false,
  });
  await send('Page.navigate', { url: BASE });
  await sleep(1500);

  // Title screen shows.
  let st = await evalJs('window.__tidelamp.state()');
  check('title screen', st.screen === 'title', JSON.stringify(st));

  // Begin the night.
  await evalJs(`document.getElementById('game').dispatchEvent(new MouseEvent('click', {clientX: 640, clientY: 360, bubbles: true}))`);
  await sleep(300);
  st = await evalJs('window.__tidelamp.state()');
  check('click begins the night', st.screen === 'lamp', JSON.stringify(st));
  check('opening dialogue is Bram', st.dialogue.includes('Bram'), st.dialogue);

  // Wrong order: winding before oiling must refuse.
  await evalJs(`window.__tidelamp.clickHotspot('brasskey')`);
  await evalJs(`window.__tidelamp.clickHotspot('clockwork')`);
  st = await evalJs('window.__tidelamp.state()');
  check('clockwork refuses before oil', st.stepsDone === 0, JSON.stringify(st));

  // Story order: oil can -> lamp -> key -> clockwork -> align -> light.
  await evalJs(`window.__tidelamp.clickHotspot('oilcan')`);
  await evalJs(`window.__tidelamp.clickHotspot('lamp')`);
  st = await evalJs('window.__tidelamp.state()');
  check('lamp oiled (step 1)', st.stepsDone === 1, JSON.stringify(st));
  // Select the brass key in the inventory, then wind.
  await evalJs(`window.__tidelamp.select('brasskey')`);
  await evalJs(`window.__tidelamp.clickHotspot('clockwork')`);
  st = await evalJs('window.__tidelamp.state()');
  check('clockwork wound (step 2)', st.stepsDone === 2, JSON.stringify(st));
  check('Bram remembers the oiling', st.dialogue.includes('tick') || st.dialogue.includes('align'), st.dialogue);
  await evalJs(`window.__tidelamp.clickHotspot('lamp')`);
  st = await evalJs('window.__tidelamp.state()');
  check('lens aligned (step 3)', st.stepsDone === 3, JSON.stringify(st));
  await evalJs(`window.__tidelamp.clickHotspot('lamp')`);
  await sleep(300);
  st = await evalJs('window.__tidelamp.state()');
  check('lamp lit, settlement screen', st.screen === 'settle' && st.stepsDone === 4, JSON.stringify(st));
  check('score is positive', st.score > 0, 'score=' + st.score);
  check('night left after win', st.hoursLeft > 0, 'hoursLeft=' + st.hoursLeft);

  // Restart from settlement, then fail by burning the night looking at the sea.
  await evalJs(`document.getElementById('game').dispatchEvent(new MouseEvent('click', {clientX: 640, clientY: 360, bubbles: true}))`);
  await sleep(300);
  st = await evalJs('window.__tidelamp.state()');
  check('restart returns to the lamp room', st.screen === 'lamp' && st.stepsDone === 0, JSON.stringify(st));
  check('night meter starts at 12', st.hoursLeft === 12, 'hoursLeft=' + st.hoursLeft);
  await evalJs(`window.__tidelamp.clickHotspot('oilcan')`);
  st = await evalJs('window.__tidelamp.state()');
  check('one job costs one hour', st.hoursLeft === 11, 'hoursLeft=' + st.hoursLeft);
  // Burn the rest of the night staring at the sea: 11 more hours.
  for (let i = 0; i < 11; i++) {
    await evalJs(`window.__tidelamp.clickHotspot('window')`);
  }
  await sleep(300);
  st = await evalJs('window.__tidelamp.state()');
  check('dawn arrives with the lamp unlit', st.screen === 'settle', JSON.stringify(st));
  check('fail screen reached (not a win)', st.stepsDone < 4, JSON.stringify(st));

  check('no page errors', pageErrors.length === 0, pageErrors.join(' | '));
} finally {
  chrome.kill();
}

if (failures.length > 0) {
  console.error(`PLAYTEST FAILED: ${failures.join(', ')}`);
  process.exitCode = 1;
} else {
  console.log('PLAYTEST ALL PASS');
}
