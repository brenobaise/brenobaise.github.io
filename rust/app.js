(() => {
'use strict';
const { TOPICS, PARTS, QUESTIONS, DRILLS, cleanCode, buildProgram, BOOK } = QUIZ;
const KEY = 'rust-check-v1', app = document.getElementById('app'), top_ = document.getElementById('top'), live = document.getElementById('live');
const PLAY = 'https://play.rust-lang.org/';
let S = load();

function fresh() { return { v: 1, i: -1, a: {}, only: null }; }
function load() { try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1 && s.a) return s; } catch (e) {} return fresh(); }
function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
const list = () => S.only ? QUESTIONS.filter(q => q.part === S.only) : QUESTIONS;
const A = id => (S.a[id] = S.a[id] || {});

function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'class') e.className = v; else if (k === 'text') e.textContent = v;
    else if (k === 'width') e.style.width = v; else if (k === 'flex') e.style.flex = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x != null && x !== false)); return e;
}
const p = (t, c) => h('p', { class: c, text: t });
const btn = (t, on, c) => h('button', { type: 'button', class: 'btn ' + (c || ''), onclick: on, text: t });
const link = (t, u) => h('a', { href: u, target: '_blank', rel: 'noopener', text: t });

/* ---- code view ---- */
const TOK = /(\/\/[^\n]*)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])')|\b(fn|let|mut|if|else|for|in|while|match|return|struct|enum|impl|break|use|self|true|false|as|pub)\b|\b([A-Z]\w*|i32|u32|f64|usize|str|bool|char)\b|\b(\d[\d_.]*\d|\d)\b/g;
function hl(line) {
  const out = []; let at = 0, m; TOK.lastIndex = 0;
  while ((m = TOK.exec(line))) { out.push(line.slice(at, m.index)); out.push(h('span', { class: m[1] ? 'c' : m[2] ? 's' : m[3] ? 'k' : m[4] ? 't' : 'd', text: m[0] })); at = m.index + m[0].length; }
  out.push(line.slice(at)); return out;
}
const code = (src, nums = true) => h('pre', { class: 'code', tabindex: 0 }, src.split('\n').map((l, i) => h('span', { class: 'l' }, nums && h('span', { class: 'n', 'aria-hidden': 'true', text: String(i + 1) }), nums ? '' : '  ', hl(l), '\n')));

/* ---- moving around ---- */
function go(i) { S.i = i; save(); render(true); }
function render(move) {
  const L = list(); top_.hidden = S.i < 0 || S.i >= L.length;
  if (S.i < 0) intro(); else if (S.i >= L.length) result(); else { header(L); question(L[S.i], L); }
  if (move) { window.scrollTo(0, 0); app.focus({ preventScroll: true }); }
}
function header(L) {
  const q = L[S.i], part = PARTS.find(x => x.id === q.part);
  top_.replaceChildren(h('div', { class: 'loc' }, h('span', {}, h('b', { text: '--> ' }), part.name), h('span', { text: `${S.i + 1} of ${L.length}` })),
    h('div', { class: 'rail', 'aria-hidden': 'true' }, PARTS.filter(x => L.some(k => k.part === x.id)).map(x => { const idx = L.map((k, i) => k.part === x.id ? i : -1).filter(i => i >= 0); const done = idx.filter(i => i < S.i).length; return h('span', { flex: String(idx.length) }, h('i', { width: 100 * done / idx.length + '%' })); })));
}
function intro() {
  const begun = Object.keys(S.a).length > 0;
  app.replaceChildren(h('div', { class: 'stack' }, h('div', { style: null }, '\u00a0'),
    h('h1', { text: 'Where am I with Rust?' }),
    p('Find the topic you are stuck on, and a small daily plan to get past it.', 'lead'),
    h('ul', {}, h('li', { text: `${QUESTIONS.length} questions in four parts: how you study, then reading, fixing and writing Rust. Allow about 40 minutes.` }),
      h('li', { text: 'You can stop at any point. Your answers stay on this device, in this browser.' }),
      h('li', { text: 'Don’t use AI or search. “I don’t know” is a useful answer here, because a lucky guess hides what you need.' }),
      h('li', { text: 'When you write code, the page sends that code to the official Rust Playground, which compiles and tests it. Nothing else is sent.' })),
    h('div', { class: 'row' }, btn(begun ? 'Carry on' : 'Start', () => go(begun ? Math.max(0, S.last || 0) : 0), 'main'), begun && restart())));
}
function restart() {
  const b = btn('Start again from zero', () => { if (b.dataset.sure) { S = fresh(); save(); go(0); } else { b.dataset.sure = 1; b.textContent = 'Tap again to erase my answers'; } }, 'link'); return b;
}
const answered = q => { const a = S.a[q.id]; if (!a) return false; if (a.dk) return true;
  if (q.type === 'single') return a.v != null; if (q.type === 'multi') return !!(a.v && a.v.length); if (q.type === 'typed') return !!(a.v || '').trim();
  if (q.type === 'rate') return q.rows.every(r => a.v && a.v[r[0]] != null); if (q.type === 'explain') return !!a.seen; if (q.type === 'order') return (a.v || []).length === q.pieces.length;
  return !!(a.solved || a.shown || a.self != null); };

function question(q, L) {
  S.last = S.i;
  const body = h('div', { class: 'stack' }), next = btn('Next', () => go(S.i + 1), 'main');
  const upd = () => { const ok = answered(q); if (q.type === 'code') { next.textContent = ok ? 'Next' : 'Skip this one'; next.className = 'btn ' + (ok ? 'main' : ''); } else next.disabled = !ok;
    if (S.i === L.length - 1 && (ok || q.type !== 'code')) next.textContent = 'See my result'; save(); };
  const first = S.i === 0 || L[S.i - 1].part !== q.part;
  if (first && q.part === 'fix') body.append(p('Each one has a real compiler error. Change the code, then run it.', 'mut'));
  if (first && q.part === 'write') body.append(p('Now the part that matters most: you start from an empty file. Try each one before you ask for the plan.', 'mut'));
  if (q.part === 'write') { const prev = L.slice(0, S.i).filter(x => x.part === 'write').slice(-2); if (prev.length === 2 && prev.every(x => !S.a[x.id]?.solved && !(S.a[x.id]?.self === 1))) body.append(h('div', { class: 'res' }, p('The last two didn’t work out, and that already shows where to start. You can stop here if you like.'), h('div', { class: 'row' }, btn('See my result now', () => go(L.length))))); }
  body.append(h('h1', { text: q.title }));
  if (q.note) body.append(p(q.note, 'mut'));
  ({ single, multi, typed, rate, explain, order, code: codeQ })[q.type](q, body, upd);
  body.append(h('div', { class: 'row nav' }, S.i > 0 ? btn('Back', () => go(S.i - 1)) : h('span'), next));
  app.replaceChildren(body); upd();
}
function choice(q, multi_, onpick) {
  const a = A(q.id), box = h('div', { class: 'opts', role: multi_ ? 'group' : 'radiogroup', 'aria-label': q.title });
  const opts = q.options.map((t, i) => ({ t, i })); if (q.part === 'read') opts.push({ t: 'I don’t know', i: -1 });
  const paint = () => [...box.children].forEach((b, k) => { const i = opts[k].i; b.setAttribute('aria-checked', String(i === -1 ? !!a.dk : multi_ ? (a.v || []).includes(i) : a.v === i)); });
  box.append(...opts.map(o => h('button', { type: 'button', class: 'opt' + (o.i === -1 ? ' dk' : q.mono ? ' mono' : ''), role: multi_ ? 'checkbox' : 'radio', onclick: () => {
    if (o.i === -1) { a.dk = true; delete a.v; }
    else if (multi_) { let v = a.v || []; v = v.includes(o.i) ? v.filter(x => x !== o.i) : o.i === q.none ? [o.i] : [...v.filter(x => x !== q.none), o.i]; a.v = v; }
    else { a.v = o.i; delete a.dk; } paint(); onpick(); } }, h('span', { text: o.t }))));
  paint(); return box;
}
function single(q, b, u) { if (q.code) b.append(code(q.code)); b.append(choice(q, false, u)); }
function multi(q, b, u) { b.append(choice(q, true, u)); }
function rate(q, b, u) {
  const a = A(q.id); a.v = a.v || {};
  b.append(h('div', {}, q.rows.map(([id, t]) => { const seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': t });
    const paint = () => [...seg.children].forEach((x, i) => x.setAttribute('aria-checked', String(a.v[id] === i)));
    seg.append(...q.options.map((o, i) => h('button', { type: 'button', role: 'radio', text: o, onclick: () => { a.v[id] = i; paint(); u(); } }))); paint();
    return h('div', { class: 'rate' }, h('span', { text: t }), seg); })));
}
function dkBtn(a, u, after) { const b = h('button', { type: 'button', class: 'opt dk', role: 'checkbox', onclick: () => { a.dk = !a.dk; if (a.dk) delete a.v; if (!a.dk) delete a.dk; paint(); after(); u(); } }, h('span', { text: 'I don’t know' })); const paint = () => b.setAttribute('aria-checked', String(!!a.dk)); paint(); b.paint = paint; return b; }
function typed(q, b, u) {
  const a = A(q.id), inp = h('input', { class: 'txt', type: 'text', id: 'ans', autocomplete: 'off', autocapitalize: 'off', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', placeholder: q.placeholder || 'a number' });
  inp.value = a.v || ''; const dk = dkBtn(a, u, () => { if (a.dk) inp.value = ''; });
  inp.addEventListener('input', () => { a.v = inp.value; delete a.dk; dk.paint(); u(); }); inp.addEventListener('keydown', e => { if (e.key === 'Enter' && answered(q)) go(S.i + 1); });
  b.append(code(q.code), h('label', { for: 'ans' }, 'It prints'), inp, dk);
}
function explain(q, b, u) {
  const a = A(q.id), ta = h('textarea', { class: 'txt', 'aria-label': 'Your explanation' }); ta.value = a.v || '';
  const box = h('div', { class: 'stack tight' });
  const paint = () => { ta.readOnly = !!a.seen; box.replaceChildren(); if (!a.seen) { const cmp = btn('Compare with the answer', () => { a.seen = true; a.pts = a.pts || []; paint(); u(); }); cmp.disabled = !(a.v || '').trim(); box.append(h('div', { class: 'row' }, cmp, btn('I don’t know', () => { a.dk = true; a.seen = true; a.pts = []; paint(); u(); }, 'link'))); box.cmp = cmp; }
    else { box.append(h('div', { class: 'res' }, h('h3', { text: 'The answer' }), p(q.model))); if (!a.dk) { box.append(p('Tick what you said. Be strict: only what you wrote counts.')); q.points.forEach((t, i) => { const o = h('button', { type: 'button', class: 'opt', role: 'checkbox', 'aria-checked': String(a.pts.includes(i)), onclick: () => { a.pts = a.pts.includes(i) ? a.pts.filter(x => x !== i) : [...a.pts, i]; paint(); u(); } }, h('span', { text: t })); box.append(o); }); } } };
  ta.addEventListener('input', () => { a.v = ta.value; if (box.cmp) box.cmp.disabled = !a.v.trim(); save(); });
  paint(); b.append(code(q.code), ta, box);
}
function order(q, b, u) {
  const a = A(q.id); a.v = a.v || []; const box = h('div', { class: 'stack' });
  const paint = () => { const left = q.pieces.map((x, i) => i).filter(i => !a.v.includes(i));
    box.replaceChildren(h('div', { class: 'pick', 'aria-label': 'Your order' }, h('code', { text: q.head }), a.v.map(i => h('button', { type: 'button', 'aria-label': 'Take out: ' + q.pieces[i].t, onclick: () => { a.v = a.v.filter(x => x !== i); paint(); u(); } }, hl('  '.repeat(q.pieces[i].d) + (q.pieces[i].label || q.pieces[i].t)))), left.length && !a.dk ? h('div', { class: 'slot', text: 'Tap the next line below' }) : null, h('code', { text: q.foot })),
      left.length ? h('div', { class: 'pick' }, h('b', { text: 'Lines to place' }), left.map(i => h('button', { type: 'button', onclick: () => { delete a.dk; dk.paint(); a.v = [...a.v, i]; paint(); u(); } }, hl(q.pieces[i].label || q.pieces[i].t)))) : p('Tap a line above to take it out again.', 'mut')); };
  const dk = dkBtn(a, u, () => { a.v = []; paint(); }); paint(); b.append(box, dk);
}

/* ---- the code editor ---- */
function editor(a, init, onrun) {
  const ta = h('textarea', { 'aria-label': 'Your code', rows: 8, spellcheck: 'false', autocapitalize: 'off', autocomplete: 'off', autocorrect: 'off', wrap: 'off', 'data-gramm': 'false' }), gut = h('pre', { class: 'gut', 'aria-hidden': 'true' });
  ta.value = a.code != null ? a.code : init;
  const size = () => { const n = Math.max(8, ta.value.split('\n').length); ta.rows = n + 1; ta.scrollTop = 0; gut.textContent = Array.from({ length: n }, (_, i) => i + 1).join('\n'); };
  let mine = false;
  const changed = () => { const c = cleanCode(ta.value); if (c !== ta.value) { const at = cleanCode(ta.value.slice(0, ta.selectionStart)).length; ta.value = c; ta.setSelectionRange(at, at); } a.code = ta.value; size(); save(); };
  const ins = (t, back = 0) => { ta.focus(); let ok = false; mine = true; try { ok = document.execCommand('insertText', false, t); } catch (e) {} mine = false; if (!ok) ta.setRangeText(t, ta.selectionStart, ta.selectionEnd, 'end'); if (back) { const x = ta.selectionStart - back; ta.setSelectionRange(x, x); } changed(); };
  const newline = () => { const b = ta.value.slice(0, ta.selectionStart), line = b.slice(b.lastIndexOf('\n') + 1), ind = line.match(/^\s*/)[0], open = /\{\s*$/.test(line); if (open && ta.value[ta.selectionStart] === '}') { ins('\n' + ind + '    \n' + ind, ind.length + 1); } else ins('\n' + ind + (open ? '    ' : '')); };
  const closing = () => { const b = ta.value.slice(0, ta.selectionStart), line = b.slice(b.lastIndexOf('\n') + 1); if (/^\s{4,}$/.test(line) && ta.selectionStart === ta.selectionEnd) { ta.setSelectionRange(ta.selectionStart - 4, ta.selectionStart); } ins('}'); };
  ta.addEventListener('input', changed);
  ta.addEventListener('beforeinput', e => { if (!mine && e.inputType === 'insertLineBreak' && e.cancelable) { e.preventDefault(); newline(); } });
  let esc = false;
  ta.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); onrun(); } else if (e.key === 'Tab' && !e.shiftKey && !esc) { e.preventDefault(); ins('    '); } else if (e.key === '}' && !e.ctrlKey && !e.metaKey) { e.preventDefault(); closing(); } esc = e.key === 'Escape'; });
  const K = [['tab', '    '], ['{', '{'], ['}', null], ['(', '('], [')', ')'], ['&'], ['mut', 'mut '], [';'], [':'], ['->', '-> '], ['=>', '=> '], ['::'], ['"'], ['='], ['<'], ['>'], ['['], [']'], ['*'], ['_'], ['!'], ['%'], ['|'], ['+']];
  const keys = h('div', { class: 'keys', role: 'group', 'aria-label': 'Symbols' }, K.map(([t, v]) => h('button', { type: 'button', tabindex: -1, text: t, 'aria-label': 'Insert ' + t, onpointerdown: e => { if (e.pointerType === 'mouse') e.preventDefault(); }, onmousedown: e => e.preventDefault(), onclick: () => v === null ? closing() : ins(v || t) })));
  size(); return { el: h('div', { class: 'ed' }, keys, h('div', { class: 'edin' }, gut, ta)), get: () => ta.value, ta };
}

/* ---- the compiler ---- */
async function post(path, body) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 30000);
  try { const r = await fetch(PLAY + path, { method: 'POST', mode: 'cors', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: c.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(t); }
}
async function compile(program) {
  try { const r = await post('execute', { channel: 'stable', mode: 'debug', edition: '2021', crateType: 'bin', tests: false, code: program, backtrace: false }); if (typeof r.stdout === 'string') return r; } catch (e) {}
  const r = await post('evaluate.json', { version: 'stable', optimize: '0', code: program, edition: '2021' });
  if (typeof r.result !== 'string') throw new Error('no result');
  return { success: !r.error, stdout: r.error ? '' : r.result, stderr: r.error ? r.result : '' };
}
function readRun(q, r, userLines) {
  const got = {}; (r.stdout || '').split('\n').forEach(l => { const m = l.match(/^@@(\d+)\|(true|false)\|(.*)$/); if (m) got[m[1]] = { ok: m[2] === 'true', v: m[3] }; });
  if (Object.keys(got).length || (r.success && !(r.stderr || '').includes('error'))) { const t = q.tests.map((x, i) => ({ label: x[0], want: x[1], ...(got[i] || { ok: false, v: null }) })); return { kind: t.every(x => x.ok) ? 'pass' : 'fail', tests: t, crash: /panicked at/.test(r.stderr || '') ? (r.stderr.match(/panicked at[^\n]*\n([^\n]*)/) || [])[1] || 'it stopped early' : null }; }
  const err = r.stderr || '';
  if (/panicked at/.test(err)) return { kind: 'fail', tests: q.tests.map(x => ({ label: x[0], want: x[1], ok: false, v: null })), crash: (err.match(/panicked at[^\n]*\n([^\n]*)/) || [])[1] || 'it stopped early' };
  const blocks = err.replace(/^\s*(Compiling|Finished|Running)[^\n]*\n/gm, '').split(/\n\s*\n/).filter(x => /^error/.test(x.trim()) && !/could not compile|aborting due to/.test(x));
  if (!blocks.length) return { kind: 'slow' };
  const b = blocks[0].trim(), at = b.match(/-->\s*\S*?:(\d+):\d+/), line = at ? +at[1] : 0;
  return { kind: 'error', count: blocks.length, head: b.split('\n')[0], text: blocks.slice(0, 3).join('\n\n').replace(/-->\s*\S*?:(\d+):(\d+)/g, (m, l, c) => +l > userLines ? '--> in the page’s checks' : `--> line ${l}, column ${c}`), outside: line > userLines, line };
}
function codeQ(q, b, u) {
  const a = A(q.id); a.h = a.h || 0; a.tries = a.tries || 0;
  if (q.task) b.append(p(q.task, 'task')); if (q.sig) b.append(code(q.sig, false)); if (q.given) b.append(p('Already there for you:', 'mut'), code(q.given, false));
  const out = h('div', { class: 'stack tight', role: 'status' }), hints = h('div', { class: 'stack tight' });
  let busy = false;
  const ed = editor(a, q.starter || '', () => run_());
  const runB = btn('Run it', () => run_(), 'main');
  async function run_() {
    if (busy) return; if (!ed.get().trim()) { out.replaceChildren(p('Write something first. Even one line you’re unsure about is a start.')); return; }
    busy = true; runB.disabled = true; runB.textContent = 'Running…'; out.replaceChildren(p('The Rust compiler is checking your code…', 'mut'));
    const src = ed.get(), { program, userLines } = buildProgram(q, src); let res;
    try { res = readRun(q, await compile(program), userLines); } catch (e) { res = { kind: 'offline' }; }
    busy = false; runB.disabled = false; runB.textContent = 'Run it'; if (res.kind !== 'offline' && res.kind !== 'slow') { a.tries++; a.lastKind = res.kind; if (res.kind === 'error') { const m = res.head.match(/E\d{4}/); if (m) a.errs = [...new Set([...(a.errs || []), m[0]])]; } }
    if (res.kind === 'pass' && !a.shown && !a.solved) { a.solved = true; a.at = { h: a.h, tries: a.tries }; a.ok = src; delete a.self; }
    show(res); u();
  }
  function show(res) {
    if (res.kind === 'pass') out.replaceChildren(h('div', { class: 'res good' }, h('h3', { text: a.shown ? 'That works now' : 'It works' }), p(a.shown ? 'It counts as practice, because you had seen the answer.' : `It compiled and passed all ${q.tests.length} checks${a.tries > 1 ? ', after ' + a.tries + ' runs' : ' on the first run'}.`)));
    else if (res.kind === 'fail') out.replaceChildren(h('div', { class: 'res bad' }, h('h3', { text: res.crash ? 'It compiled, then crashed' : 'It compiled, but gave a wrong answer' }), res.crash && p(res.crash), h('ul', { class: 'tests' }, res.tests.map(t => h('li', { class: t.ok ? '' : 'no' }, h('span', {}, h('code', { text: t.label }), ' should be ', h('code', { text: t.want }), t.ok ? '' : t.v == null ? '. It didn’t get this far.' : ['. Yours gave ', h('code', { text: t.v })]))))));
    else if (res.kind === 'error') out.replaceChildren(h('div', { class: 'res bad' }, h('h3', { text: res.outside ? 'The checks couldn’t use your code' : res.line ? `The compiler stopped at line ${res.line}` : 'It didn’t compile' }), res.outside && p(`The checks look for ${q.name}, with the inputs described above. Is the name the same, and do the types match?`), p('Read the first line of the message, then the lines marked help.', 'mut'), h('pre', { tabindex: 0, text: res.text })));
    else if (res.kind === 'slow') out.replaceChildren(h('div', { class: 'res bad' }, h('h3', { text: 'It ran for too long' }), p('Is there a loop that never ends? If not, run it again: the Playground may be busy.')));
    else out.replaceChildren(h('div', { class: 'res' }, h('h3', { text: 'The Rust Playground didn’t answer' }), p('Your code is saved. Try again in a moment, or run it in RustRover. If you can’t, compare it with the answer and mark it yourself.'), h('div', { class: 'row' }, btn('Compare and mark it', selfMark))));
  }
  function selfMark() { out.replaceChildren(h('div', { class: 'res' }, h('h3', { text: 'One right answer' }), code(q.solution), p('Would yours compile and do the same?'), h('div', { class: 'row' }, btn('Yes', () => { a.self = 1; mark(); }), btn('No, or not sure', () => { a.self = 0; mark(); })))); function mark() { out.replaceChildren(p('Noted. The result will say that this one wasn’t checked by the compiler.')); u(); } }
  function paintHints() {
    hints.replaceChildren(); for (let i = 0; i < a.h; i++) hints.append(/\n?\w.*[{;]/.test(q.hints[i]) && i > 0 ? h('div', { class: 'stack tight' }, p('The Rust pieces you need, with other names:', 'mut'), code(q.hints[i], false)) : p(q.hints[i], 'hint'));
    if (a.shown) hints.append(p('One right answer:', 'mut'), code(q.solution));
    else if (!a.solved) hints.append(h('div', { class: 'row' }, btn(a.h < q.hints.length ? (q.part === 'fix' ? 'I’m stuck: give me a hint' : a.h ? 'Still stuck: show the Rust pieces' : 'I’m stuck: show me the plan') : 'Show the answer', () => { if (a.h < q.hints.length) a.h++; else a.shown = true; paintHints(); u(); }, 'link')));
  }
  paintHints(); if (a.solved) out.append(h('div', { class: 'res good' }, h('h3', { text: 'It works' })));
  const u0 = u; u = () => { u0(); if (a.solved && !a.shown) paintHints(); };
  b.append(ed.el, h('div', { class: 'row' }, runB, h('span', { class: 'mut', text: 'or Ctrl + Enter' })), out, hints);
  if (matchMedia('(pointer:coarse)').matches) b.querySelectorAll('.row span.mut').forEach(x => x.remove());
}

/* ---- the result ---- */
const norm = s => (s || '').trim().replace(/[\s,;]+/g, ' ');
function score(q) { const a = S.a[q.id] || {};
  if (q.type === 'typed') return norm(a.v) === q.answer ? 1 : 0; if (q.type === 'single') return a.v === q.correct ? 1 : 0;
  if (q.type === 'explain') return a.dk ? 0 : (a.pts || []).length / q.points.length; if (q.type === 'order') return (a.v || []).join() === q.correct.join() ? 1 : 0;
  if (a.solved) { const hn = (a.at || {}).h || 0; return q.part === 'fix' ? (hn ? .5 : 1) : [1, .75, .5][hn]; } if (a.self === 1) return [1, .75, .5][a.h || 0]; return 0; }
function assess() {
  const sum = part => { const qs = QUESTIONS.filter(q => q.part === part); return { got: qs.reduce((n, q) => n + score(q), 0), of: qs.length }; };
  const read = sum('read'), fix = sum('fix'), write = sum('write'), r = read.got / read.of, w = write.got / write.of;
  const topics = TOPICS.map(t => { const rq = QUESTIONS.filter(q => q.topic === t.id && q.part === 'read'), wq = QUESTIONS.filter(q => q.topic === t.id && q.part === 'write'), fq = QUESTIONS.filter(q => q.topic === t.id && q.part === 'fix'); const avg = x => x.length ? x.reduce((n, q) => n + score(q), 0) / x.length : null; const own = avg([...wq, ...fq]); return { ...t, r: avg(rq), w: own }; });
  const stuck = topics.find(t => t.w < .7 || t.r < .5) || topics.find(t => t.r < .7) || null;
  const level = w >= .7 ? 'projects' : w >= .4 ? 'small' : r >= .5 ? 'practise' : 'basics';
  const W = QUESTIONS.filter(q => q.part === 'write'), conf = (S.a.confidence || {}).v || {};
  const yes = W.filter(q => conf[q.id] === 2).length, done = W.filter(q => score(q) === 1).length, plan = W.filter(q => S.a[q.id]?.solved && S.a[q.id].at.h === 1).length, pieces = W.filter(q => S.a[q.id]?.solved && S.a[q.id].at.h === 2).length;
  const unchecked = QUESTIONS.filter(q => q.type === 'code' && S.a[q.id] && S.a[q.id].self != null && !S.a[q.id].solved);
  return { read, fix, write, r, w, topics, stuck, level, yes, done, plan, pieces, unchecked, under: W.filter(q => conf[q.id] != null && conf[q.id] < 2 && score(q) === 1).length, over: W.filter(q => conf[q.id] === 2 && score(q) < .75).length, order: score(QUESTIONS.find(q => q.id === 'o_longest')) };
}
const fmt = n => String(Math.round(n * 100) / 100);
const HEAD = { projects: 'Start with projects', small: 'Start with small projects', practise: 'Practise writing first', basics: 'Go over the basics, by writing them' };
function reason(x) {
  const s = x.stuck, where = s ? `The first topic that holds you up is ${s.name.toLowerCase()}.` : 'No topic up to collections held you back.';
  return { projects: `You can write basic Rust from an empty file, so projects will now teach you more than reading. ${where}`,
    small: `You can write some Rust on your own, but not all of the basics yet. A small program you finish will teach you more than a big one you copy. ${where}`,
    practise: `You understand Rust when you read it, but you can’t write it from an empty file yet. That is a normal stage, and more reading won’t change it. ${where}`,
    basics: `Reading Rust is still hard work, so a project would mostly mean copying. Short exercises will fix that faster than the book alone. ${where}` }[x.level];
}
function topicSay(t) { const R = t.r >= .7 ? 2 : t.r >= .5 ? 1 : 0, Wr = t.w >= .7 ? 2 : t.w >= .35 ? 1 : 0;
  if (R && Wr === 2) return ['y', 'solid', 'You can read it and write it.']; if (R && Wr === 1) return ['p', 'nearly', 'You can read it. Writing it needed help, or worked only partly.'];
  if (R) return ['n', 'can’t write it', 'You can read it, but not write it yet.']; if (Wr === 2) return ['p', 'nearly', 'You got it to work, but some of the reading questions went wrong.']; return ['n', 'not yet', 'Both reading and writing it are still hard.']; }
function gapLines(x) {
  const o = [], blank = (S.a.blank || {}).v, a = S.a;
  if (x.w < .7) { if (blank <= 1 && blank != null) o.push('You said you can write a small program in another language. So the gap is Rust itself, not programming.'); else if (blank >= 2) o.push('You said an empty file is hard in your best language too. So practise starting from nothing: that skill will help you in every language.');
    if (x.plan > x.pieces) o.push('The plan was enough to get you going. You know the Rust, and choosing the steps is the hard part. Write the steps as comments before any code.'); else if (x.pieces) o.push('You needed to see the Rust pieces, not only the plan. The words of the language aren’t in your memory yet, and writing them often fixes that.');
    else if (x.order && x.w < .4) o.push('You put the lines of a function in the right order, so you can follow the logic. Producing the lines yourself is what’s missing.'); }
  if (x.under) o.push(`You doubted ${x.under === 1 ? 'one task' : x.under + ' tasks'} that you then wrote with no help. You can do more than you think.`);
  if (x.over) o.push(`You felt sure about ${x.over === 1 ? 'one task' : x.over + ' tasks'} that didn’t work without help. Code often feels known when you’ve only read it.`);
  if ((a.recall || {}).v === 2 || (a.recall || {}).v === 3 || (a.bookuse || {}).v === 0) o.push('Reading the book without closing it and trying is the likely reason so little of it stays.');
  return o; }
function plan(x) {
  const m = QUESTIONS.find(q => q.id === 'minutes'), c = QUESTIONS.find(q => q.id === 'cue'), min = m.values[(S.a.minutes || {}).v ?? 1], cue = c.values[(S.a.cue || {}).v ?? 4], t = x.stuck || TOPICS[4];
  const warm = min <= 5 ? 0 : min <= 10 ? 3 : 5, stops = (S.a.stops || {}).v || [], tips = [];
  if (stops.includes(0)) tips.push('When you’re stuck for ten minutes, write down the exact error and your question, then ask for a hint, not for the code.');
  if (stops.includes(1)) tips.push('Keep every exercise in one folder. After a week, do the first one again and compare the time.');
  if (stops.includes(4)) tips.push('On a bad day, do only the first step. It keeps the habit going, and that matters more than the amount.');
  if (stops.includes(5)) tips.push('Finish these seven days before you start anything new, even if a better idea turns up.');
  return { min, cue, warm, t, tips };
}
function bookLine(x, t) { return x.level === 'projects' ? 'Use the book to look things up when your project needs them.' : 'Stop reading the book from front to back. Open it only when an exercise needs it.'; }
function after(x) { return { projects: 'After this week, build one small program that you would use yourself, such as a to-do list in the terminal that saves to a file. Add one feature a day, each as its own function.',
  small: 'After this week, write the guessing game from chapter 2 of the book: read it once, close it, and write it from an empty file. Then make a to-do list for the terminal.',
  practise: 'After this week, do the writing part of this page again. When you can write four of the five without hints, start your first project: the guessing game from chapter 2 of the book, from an empty file.',
  basics: 'After this week, do this page again. When most of the reading questions feel easy, move on to the next topic in the list.' }[x.level]; }
function summary(x) {
  const pl = plan(x), v = id => { const q = QUESTIONS.find(k => k.id === id), a = (S.a[id] || {}).v; return a == null ? '-' : Array.isArray(a) ? a.map(i => q.options[i]).join('; ') : q.options[a]; };
  const L = ['My Rust check', `Result: ${HEAD[x.level]}`, `Stuck at: ${x.stuck ? x.stuck.name : 'nothing up to collections'}`, `Read ${fmt(x.read.got)}/${x.read.of}, fix ${fmt(x.fix.got)}/${x.fix.of}, write ${fmt(x.write.got)}/${x.write.of}`, '', 'Topics:'];
  x.topics.forEach(t => L.push(`- ${t.name}: read ${Math.round(t.r * 100)}%, write or fix ${Math.round(t.w * 100)}%`));
  L.push('', 'How I study:', ...['langs', 'blank', 'bookuse', 'recall', 'days', 'stops', 'minutes', 'cue'].map(id => `- ${id}: ${v(id)}`), '', 'Reading answers that weren’t right:');
  QUESTIONS.filter(q => q.part === 'read' && score(q) < 1).forEach(q => { const a = S.a[q.id] || {}; L.push(`- ${q.id}: ${a.dk ? 'I don’t know' : q.type === 'single' && a.v != null ? q.options[a.v] : q.type === 'order' ? (a.v || []).map(i => q.pieces[i].t).join(' / ') || 'no answer' : a.v || 'no answer'}`); });
  L.push('', 'Code:'); QUESTIONS.filter(q => q.type === 'code').forEach(q => { const a = S.a[q.id] || {}; L.push(`- ${q.id}: ${a.solved ? 'worked' : a.self != null ? 'not checked by a compiler, I marked it ' + (a.self ? 'right' : 'wrong') : a.shown ? 'looked at the answer' : a.tries ? 'didn’t work' : 'skipped'}, ${a.tries || 0} runs, ${(a.at ? a.at.h : a.h) || 0} hints${a.errs ? ', errors ' + a.errs.join(' ') : ''}`); if (q.part === 'write' && (a.ok || a.code || '').trim()) L.push('```rust', (a.ok || a.code).trim(), '```'); });
  L.push('', `Plan: ${pl.min} minutes a day${pl.cue ? ' after ' + pl.cue : ''}, on ${pl.t.name.toLowerCase()}.`, 'Claude, check my code, tell me if you agree with the result, and help me keep to the plan.');
  return L.join('\n');
}
function result() {
  const x = assess(), pl = plan(x), t = pl.t, dr = DRILLS[t.id], sum = summary(x);
  const seen = QUESTIONS.filter(q => q.part !== 'about' && S.a[q.id] && answered(q)).length;
  const say = h('p', { role: 'status', class: 'mut' }), box = h('textarea', { class: 'txt', readonly: true, 'aria-label': 'Your result as text', rows: 8, hidden: true }); box.value = sum;
  const copy = btn('Copy my result', async () => { try { await navigator.clipboard.writeText(sum); say.textContent = 'Copied. Paste it into your chat with Claude.'; } catch (e) { box.hidden = false; box.focus(); box.select(); say.textContent = 'Select the text below and copy it.'; } }, 'main');
  const bar = (n, s) => h('div', { class: 'score' }, h('dt', { text: n }), h('dd', {}, h('div', { class: 'bar' }, h('i', { width: 100 * s.got / s.of + '%' }))), h('dd', { text: `${fmt(s.got)} of ${s.of}` }));
  const gaps = gapLines(x);
  app.replaceChildren(h('div', { class: 'stack' }, h('span', { text: '\u00a0' }),
    h('section', { class: 'stack verdict' }, h('p', { class: 'lead' }, x.stuck ? ['You are stuck at ', h('b', { text: x.stuck.name.toLowerCase() })] : 'You have the basics'), h('h1', { text: HEAD[x.level] }), p(reason(x)), seen < 17 && p('You skipped or haven’t reached some questions. They count as not known, so finish them for a fairer result.', 'mut'), x.unchecked.length > 0 && p(`${x.unchecked.length} of your code answers weren’t checked by the compiler. Claude can check them from the copied text.`, 'mut'),
      h('div', { class: 'row' }, copy, h('span', { class: 'mut', text: 'then paste it to Claude' })), say, box),
    h('section', { class: 'stack' }, h('h2', { text: 'What you can do now' }), h('dl', { class: 'scores' }, bar('Read', x.read), bar('Fix', x.fix), bar('Write', x.write)), gaps.length > 0 && h('ul', { class: 'stack tight' }, gaps.map(g => h('li', { text: g })))),
    h('section', { class: 'stack tight' }, h('h2', { text: 'Topic by topic' }), p('In the order the Rust book teaches them.', 'mut'), h('ul', { class: 'topics' }, x.topics.map(k => { const [c, tag, s] = topicSay(k), here = x.stuck && k.id === x.stuck.id; return h('li', { class: here ? 'here' : '' }, h('b', { text: k.name }), h('span', { class: 'tag ' + c, text: tag }), h('small', { text: (here ? 'Start here. ' : '') + s })); }))),
    h('section', { class: 'plan stack' }, h('h2', { text: `Your plan: ${pl.min} minutes a day` }), p(pl.cue ? `When ${pl.cue === 'you finish work' ? 'you finish work' : pl.cue + ' is over'}, open yesterday’s file. Same moment every day, so you never have to decide.` : 'Pick one thing you do every day, and do Rust right after it, so you never have to decide when.'),
      h('ol', { class: 'steps' }, pl.warm ? h('li', { text: `First ${pl.warm} minutes: write yesterday’s function again in an empty file, without looking.` }) : h('li', { text: 'Write yesterday’s function again in an empty file, without looking. On odd days, do only this.' }), h('li', { text: 'Then write today’s small one from the list below. Let the compiler tell you what’s wrong, and fix one error at a time.' }), h('li', { text: 'Before you close it, leave a comment that says what comes next.' })),
      p(bookLine(x, t)), pl.tips.length > 0 && h('ul', { class: 'stack tight' }, pl.tips.map(k => h('li', { text: k })))),
    h('section', { class: 'stack tight' }, h('h2', { text: `Your next 7 days: ${t.name.toLowerCase()}` }), h('ol', { class: 'days' }, dr.map(([d, sol], i) => h('li', {}, h('b', { text: 'Day ' + (i + 1) }), h('div', {}, h('span', { text: d }), h('details', {}, h('summary', { text: 'Check mine against an answer' }), code(sol))))), h('li', {}, h('b', { text: 'Day 6' }), h('span', { text: 'Write the two hardest ones again from memory.' })), h('li', {}, h('b', { text: 'Day 7' }), h('span', { text: 'Do the writing part of this page again, and see what changed.' }))),
      p(after(x)), h('p', {}, 'If you want more on this topic: ', link('the book, ' + t.ch, t.book), ', the ', link('Rustlings', 'https://rustlings.rust-lang.org/'), ` exercises on ${t.rustlings}, and `, link('Exercism', 'https://exercism.org/tracks/rust'), ' for writing whole functions. All are free.')),
    h('section', { class: 'stack tight' }, h('details', {}, h('summary', { text: 'See every answer' }), QUESTIONS.filter(q => q.part !== 'about').map(review)),
      h('details', {}, h('summary', { text: 'How this result is worked out' }), h('div', { class: 'stack tight' },
        p('Each reading and fixing question is worth one point. A writing task is worth one point with no help, three quarters if you used the plan, half if you used the Rust pieces, and nothing if you skipped it or saw the answer.'),
        p('From 70% in writing, the advice is projects. From 40%, small projects. Below that, it is practice if you got at least half of the reading right, and basics if not. The topic you’re stuck at is the first one, in the book’s order, that you can’t yet write or read well enough. These cut-offs are a judgement, not a scientific test.'),
        h('ul', { class: 'stack tight' },
          h('li', {}, 'Reading comes before writing, but isn’t enough: in one study, students who traced code badly also wrote it badly, while good tracing alone didn’t make good writers. ', link('Venables and others, 2009', 'https://opus.lib.uts.edu.au/bitstream/10453/11384/1/2009002706OK.pdf')),
          h('li', {}, 'Many readers of the Rust book leave at the hard chapters, above all at ownership. ', link('Crichton and Krishnamurthi, 2024', 'https://cel.cs.brown.edu/paper/profiling-pl-learning/')),
          h('li', {}, 'Closing the book and recalling what you read teaches more than studying it again with it open. ', link('Karpicke and Blunt, 2011', 'https://pubmed.ncbi.nlm.nih.gov/21252317/')),
          h('li', {}, 'Tying a goal to a set moment helps people carry it out, across 94 studies. ', link('Gollwitzer and Sheeran, 2006', 'https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions')),
          h('li', {}, 'A course that swapped one big weekly program for several small ones did at least as well in the next course. ', link('Allen and others, 2019', 'https://www.cs.ucr.edu/~vahid/pubs/sigcse19_msps.pdf')))))),
    h('div', { class: 'row' }, btn('Do the writing part again', () => { QUESTIONS.filter(q => q.part === 'write').forEach(q => delete S.a[q.id]); S.only = 'write'; go(0); }), btn('Back to the questions', () => { S.only = null; go(QUESTIONS.length - 1); }, 'link'), restart())));
}
function review(q) {
  const a = S.a[q.id] || {}, s = score(q), r = h('div', { class: 'rev stack tight' }, h('h3', { text: (s === 1 ? '✓ ' : s ? '◐ ' : '✗ ') + q.title }));
  if (q.code) r.append(code(q.code));
  if (q.type === 'typed') r.append(p(`You: ${a.dk ? 'I don’t know' : a.v || 'no answer'}. Right: ${q.answer}.`)); if (q.type === 'single') r.append(p(`You: ${a.dk ? 'I don’t know' : a.v != null ? q.options[a.v] : 'no answer'}`), s < 1 && p(`Right: ${q.options[q.correct]}`));
  if (q.type === 'explain') r.append(p(`You: ${a.v || 'I don’t know'}`), p(q.model)); if (q.type === 'order') r.append(code([q.head, ...q.correct.map(i => '    '.repeat(q.pieces[i].d) + q.pieces[i].t), q.foot].join('\n')));
  if (q.type === 'code') r.append(code(q.solution)); if (q.why) r.append(p(q.why, 'mut')); return r;
}
render(false);
if (typeof window.__test === 'object') Object.assign(window.__test, { assess, summary, readRun, get S() { return S; }, set S(v) { S = v; }, render, score, HEAD, reason, plan });
})();
