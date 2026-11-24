/**
 * The script that runs inside the sandbox iframe before the user's code: it
 * mirrors console.* and uncaught errors to the app with postMessage, and
 * repaints on theme messages. Plain string (no imports), so a test can run it.
 *
 * Rate limit: code that logs in a loop would send hundreds of thousands of
 * messages per second, and the app freezes just receiving them. At most
 * LIMIT messages go out per WINDOW ms; the rest are counted, and once the
 * burst ends the app gets a summary plus the last few omitted messages.
 */
export const consoleBridge = `(() => {
  const seen = new WeakSet();
  const fmt = (v) => {
    if (typeof v === 'string') return v;
    if (v instanceof Error) return v.stack || v.message;
    if (typeof v === 'function') return 'ƒ ' + (v.name || 'anonymous') + '()';
    if (v instanceof Element) return '<' + v.tagName.toLowerCase() + '>';
    try {
      return JSON.stringify(v, (k, x) => {
        if (typeof x === 'object' && x !== null) { if (seen.has(x)) return '[Circular]'; seen.add(x); }
        if (typeof x === 'bigint') return x.toString() + 'n';
        return x;
      }, 2) ?? String(v);
    } catch { return String(v); }
  };
  const post = (level, text) => { try { parent.postMessage({ __thoth: true, level, text }, '*'); } catch {} };
  const LIMIT = 200, WINDOW = 250, TAIL = 5;
  let windowStart = 0, sent = 0, omitted = 0, tail = [], timer = 0;
  const flushOmitted = () => {
    timer = 0;
    if (!omitted) return;
    post('system', omitted + ' mensagens foram omitidas: o código imprimiu rápido demais. As últimas:');
    for (const [level, args] of tail) post(level, args.map(fmt).join(' '));
    omitted = 0; tail = [];
  };
  const send = (level, args) => {
    const now = Date.now();
    if (now - windowStart >= WINDOW) { windowStart = now; sent = 0; }
    if (++sent > LIMIT) {
      omitted++;
      tail.push([level, args]);
      if (tail.length > TAIL) tail.shift();
      if (!timer) timer = setTimeout(flushOmitted, WINDOW + 50);
      return false;
    }
    post(level, args.map(fmt).join(' '));
    return true;
  };
  // Omitted messages are not passed to the browser console either: hundreds of
  // thousands of them per second stall the whole browser, not only this page.
  for (const level of ['log', 'info', 'warn', 'error', 'debug']) {
    const original = console[level].bind(console);
    console[level] = (...args) => { if (send(level, args)) original(...args); };
  }
  window.__thothSend = send;
  // Theme switches arrive as messages (no reload): repaint, then confirm on the next frame.
  addEventListener('message', (e) => {
    const t = e.source === parent && e.data && e.data.__thothTheme;
    if (t !== 'dark' && t !== 'light') return;
    document.documentElement.dataset.theme = t;
    document.documentElement.style.colorScheme = t;
    requestAnimationFrame(() => parent.postMessage({ __thothThemeAck: t }, '*'));
  });
  addEventListener('error', (e) => send('error', [e.message + (e.lineno ? ' (linha ' + e.lineno + ')' : '')]));
  addEventListener('unhandledrejection', (e) => send('error', ['Promessa rejeitada sem tratamento: ' + fmt(e.reason)]));
})();`
