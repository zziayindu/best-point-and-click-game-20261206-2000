// TIDELAMP — screenshot driver. One job: drive local headless Chrome over
// CDP, open each scene in shots.json, wait until the game raises
// window.__shotReady, and save a real render as a JPEG.
// Run with the game served first:  node serve.mjs &  node shoot.mjs
import { spawn } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const REPO = new URL('./', import.meta.url).pathname;
const SHOTS = JSON.parse(readFileSync(REPO + 'shots.json', 'utf8'));
const PORT = process.env.SHOT_PORT ?? '8080';
const BASE = `http://127.0.0.1:${PORT}/`;
const CHROME = process.env.HOME + '/.cache/ms-playwright/chromium-1255/chrome-linux64/chrome';
const DEBUG_PORT = '9226';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function getJson(url) {
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch {
      // Chrome still starting.
    }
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
  `--remote-debugging-port=${DEBUG_PORT}`,
  '--user-data-dir=/tmp/tidelamp-chrome-profile',
  'about:blank',
], { stdio: 'ignore' });

const errors = [];
try {
  const targets = await getJson(`http://127.0.0.1:${DEBUG_PORT}/json/list`);
  const page = targets.find((t) => t.type === 'page');
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  let nextId = 1;
  const pending = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    }
    if (msg.method === 'Runtime.exceptionThrown') {
      errors.push(JSON.stringify(msg.params.exceptionDetails).slice(0, 500));
    }
    if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      errors.push(JSON.stringify(msg.params.args).slice(0, 500));
    }
  };
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
  await send('Runtime.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 720, deviceScaleFactor: 1, mobile: false,
  });

  for (const shot of SHOTS) {
    await send('Page.navigate', { url: BASE + shot.query });
    // Wait for the game to raise its ready flag.
    let ready = false;
    for (let i = 0; i < 40; i++) {
      await sleep(250);
      const r = await send('Runtime.evaluate', {
        expression: 'window.__shotReady === true',
        returnByValue: true,
      });
      if (r.result && r.result.value === true) { ready = true; break; }
    }
    if (!ready) throw new Error('shot never became ready: ' + shot.name);
    await sleep(600);
    const snap = await send('Page.captureScreenshot', {
      format: 'jpeg', quality: 82,
    });
    const bytes = Buffer.from(snap.data, 'base64');
    writeFileSync(REPO + 'screenshots/' + shot.name, bytes);
    console.log(`${shot.name}: ${bytes.length} bytes`);
    if (bytes.length > 262144) {
      console.error(`WARNING ${shot.name} is over the 256 KiB cap`);
    }
  }
  if (errors.length > 0) {
    console.error('PAGE ERRORS:\n' + errors.join('\n'));
    process.exitCode = 1;
  } else {
    console.log('no page errors');
  }
} finally {
  chrome.kill();
}
