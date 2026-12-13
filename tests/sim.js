// Balance simulation. Open tests/sim.html or run: python tests/run_tests.py --sim [--games 300]
//
// 預設（?mode=levels）：每一關讓兩種玩家各玩 N 局（tests/sim.bots.js：casual / decent），
//   流程和 js/main.js 一模一樣（Candy Crush 規則：分數關用完步數 → 剩下的特殊方塊引爆 → 分數 ≥ stars[0] 過關；
//   目標關一達成就結束 → 補到 stars[0] → 薯餅狂歡（每剩 1 步 3,000 + 條紋方塊）→ 星星），每局是不同的「第 n 次玩」盤面。
//   印出過關率、1/2/3 星比例和最終分數，並對照平衡目標（targetsFor）。
//   ?games=300  ?profiles=casual,decent  ?only=1,5,12
// ?mode=api  ：不自動跑，給工具呼叫 window.simLevels(levels, { games, profiles, start })。
// ?mode=kinds：舊的「種類數 × 防連鎖」表（greedy / random 機器人，?games=60&moves=20）。
import { createEngine } from '../js/engine.js';
import { LEVELS, validateLevels, goalParts } from '../js/levels.js';
import { PIECES } from '../js/pieces.js';
import { mulberry, matchesIn } from './util.js';
import { playLevel } from './sim.bots.js';

const params = new URLSearchParams(location.search);
const MODE = params.get('mode') || 'levels';
const pad = (s, n) => String(s).padStart(n);
const pct = x => `${Math.round(100 * x)}%`;

// ---------- balance targets (per level) ----------
// 2026-11 調整（玩家回饋：前面的關卡三星有點難拿、整體可以再簡單一點點），現在的目標：
//   * 三星要「隨便玩也常常拿得到」：casual（60% 亂走）也有三星目標，第 1 關約五成、越後面越少（最少約一成）；
//     decent（每步挑最好的）第 1 關約九成三星。
//   * 過關率整體比以前高一點；難度曲線比以前平緩（以前第 15 關 t = 1、第 30 關 t = 1.25）。
// 難度 t：第 1–15 關從 0 慢慢到 0.85；第 16 關起每五關一章，章頭 0.55 / 0.60 / 0.65 / 0.70 / 0.75（之後都 0.75）、
//   每關 +0.07（章末最多約 1.03），章末最難、下一章開頭先放鬆。
// 2026-11-23 輕鬆玩：第 41–100 關章頭 0.70、每關 +0.05、章末 0.90（只加步數、只降星星門檻，見 新增30關企劃 §6）；
//   第 101–130 關照企劃表的難度（0.50–0.90，王關 0.80–0.86，第 130 關 0.90）；第 131–230 關見下面 newT。
const NEW_T = {
  101: 0.50, 102: 0.55, 103: 0.60, 104: 0.65, 105: 0.80,
  106: 0.52, 107: 0.57, 108: 0.62, 109: 0.67, 110: 0.82,
  111: 0.54, 112: 0.59, 113: 0.64, 114: 0.69, 115: 0.84,
  116: 0.56, 117: 0.61, 118: 0.66, 119: 0.71, 120: 0.86,
  121: 0.50, 122: 0.55, 123: 0.60, 124: 0.65, 125: 0.80,
  126: 0.58, 127: 0.63, 128: 0.68, 129: 0.73, 130: 0.90,
};
// 第131關起（工作單9）：每五關一章，章頭 0.50 / 0.52 / 0.54 / 0.56 / 0.58 輪流、每關 +0.05，
//   王關 0.80 / 0.82 / 0.84 / 0.86 輪流，最後一關（目前第230關）0.90。
export function newT(id) {
  if (id === 230) return 0.90;
  const ch = Math.floor((id - 131) / 5), pos = (id - 131) % 5;
  return pos === 4 ? 0.80 + 0.02 * (ch % 4) : 0.50 + 0.02 * (ch % 5) + 0.05 * pos;
}
// 第241關起（2026-12，照 Candy Crush 的難度起伏）：新機關的第一關放鬆，每章中間有一關比較難（hard），
//   後面接一關喘口氣，最後一關（目前第285關）0.90；其他照 newT。
const HARD_T = {
  241: 0.40, 242: 0.48, 243: 0.74, 244: 0.46,
  251: 0.40, 252: 0.50, 253: 0.76, 254: 0.48,
  259: 0.72, 263: 0.74, 264: 0.48, 269: 0.78, 270: 0.80,
  274: 0.76, 275: 0.82, 282: 0.74, 285: 0.90,
};
export function difficulty(id) {
  if (id <= 15) return 0.85 * Math.max(0, (id - 1) / 14);
  if (NEW_T[id] != null) return NEW_T[id];
  if (HARD_T[id] != null) return HARD_T[id];
  if (id >= 131) return Math.round(newT(id) * 100) / 100;
  const k = Math.floor((id - 16) / 5), pos = (id - 16) % 5;
  if (id >= 41) return 0.70 + 0.05 * pos;
  return 0.55 + 0.05 * Math.min(k, 4) + 0.07 * pos;
}

export function targetsFor(id) {
  const t = difficulty(id), tol = 0.04;     // 容許 4 個百分點的模擬誤差
  return {
    decent: { pass: 0.995 - 0.10 * t - tol, s3: 0.92 - 0.40 * t - tol },
    casual: { pass: 0.97 - 0.30 * t - tol, s3: Math.max(0.1, 0.6 - 0.4 * t) - tol },
  };
}

// ---------- level games through a worker pool ----------
let pool = null;
function getPool() {
  if (pool) return pool;
  const n = Math.max(1, Math.min(16, (navigator.hardwareConcurrency || 4) - 1));
  pool = { workers: [], idle: [], queue: [], pending: new Map(), seq: 0 };
  for (let i = 0; i < n; i++) {
    const w = new Worker(new URL('./sim.worker.js', import.meta.url), { type: 'module' });
    w.onmessage = ev => {
      const job = pool.pending.get(ev.data.id);
      pool.pending.delete(ev.data.id);
      pool.idle.push(w);
      if (ev.data.error) job.reject(new Error(ev.data.error)); else job.resolve(ev.data.games);
      pump();
    };
    w.onerror = ev => { console.error('worker error', ev.message); };
    pool.workers.push(w);
    pool.idle.push(w);
  }
  return pool;
}
function pump() {
  while (pool.idle.length && pool.queue.length) {
    const w = pool.idle.pop(), job = pool.queue.shift();
    pool.pending.set(job.msg.id, job);
    w.postMessage(job.msg);
  }
}
function runJob(level, profile, a0, a1, fixed) {
  const p = getPool();
  return new Promise((resolve, reject) => {
    p.queue.push({ msg: { id: ++p.seq, level, profile, a0, a1, fixed }, resolve, reject });
    pump();
  });
}
// window.simLevels(levels, opts) -> { [id]: { [profile]: [[won, used, left, atGoal, final, stars], ...] } }
//   opts.fixed = n: every game is attempt n (the same board), only the player's choices differ
async function simLevels(levels, { games = 300, profiles = ['casual', 'decent'], start = 0, chunk = 25, fixed = null } = {}) {
  const tasks = [];
  const out = {};
  for (const L of levels) {
    out[L.id] = {};
    for (const prof of profiles) {
      const parts = [];
      for (let a = start; a < start + games; a += chunk) parts.push(runJob(L, prof, a, Math.min(start + games, a + chunk), fixed));
      tasks.push(Promise.all(parts).then(rs => { out[L.id][prof] = rs.flat(); }));
    }
  }
  await Promise.all(tasks);
  return out;
}

export function summarize(L, games) {
  const n = games.length;
  const wins = games.filter(g => g[0]);
  const finals = wins.map(g => g[4]).sort((a, b) => a - b);
  const q = f => (finals.length ? finals[Math.min(finals.length - 1, Math.floor(f * finals.length))] : 0);
  const used = wins.map(g => g[1]).sort((a, b) => a - b);
  const s = k => games.filter(g => g[5] >= k).length / n;
  return {
    pass: wins.length / n, s1: s(1), s2: s(2), s3: s(3),
    p25: q(0.25), p50: q(0.5), p75: q(0.75),
    usedP50: used.length ? used[used.length >> 1] : 0,
    leftP50: wins.length ? wins.map(g => g[2]).sort((a, b) => a - b)[wins.length >> 1] : 0,
  };
}

function goalStr(L) {
  const g = L.goal || {};
  if (g.type === 'score') return `分數 ${g.target}`;
  if (g.type === 'collect') return '收集 ' + Object.entries(g.items).map(([k, v]) => `${PIECES[PIECES.findIndex(p => p.id === k)].name}${v}`).join(' ');
  if (g.type === 'jelly') return '果凍';
  const NAME = { jelly: '果凍', dino: '龍龍', frost: '糖霜', choco: '巧克力', cage: '籠子', shell: '硬殼',
    gate: '票閘', balloon: '熱氣球', jar: '蜂蜜罐', egg: '驚喜蛋', lantern: '燈籠' };
  return goalParts(L).map(q => q.kind === 'collect' ? `${PIECES[PIECES.findIndex(p => p.id === q.id)].name}${q.need}`
    : q.kind === 'dino' ? `龍龍${q.need}` : q.kind === 'order' ? `訂單${q.what}${q.need}` : q.kind === 'chocoGot' ? `收巧克力${q.need}` : q.kind === 'bake' ? `烤${q.need}盤`
    : NAME[q.kind] || q.kind).join('+');
}

// pad by display width (CJK = 2 columns) so the table lines up
const wlen = str => [...str].reduce((n, ch) => n + (ch.codePointAt(0) > 0x2e80 ? 2 : 1), 0);
const wpad = (str, n) => str + ' '.repeat(Math.max(0, n - wlen(str)));

async function levelsMain() {
  const t0 = performance.now();
  const games = parseInt(params.get('games') || '300', 10);
  const profiles = (params.get('profiles') || 'casual,decent').split(',');
  const only = params.get('only') ? new Set(params.get('only').split(',').map(Number)) : null;
  const levels = LEVELS.filter(L => !only || only.has(L.id));
  const problems = validateLevels(LEVELS, PIECES.map(p => p.id));
  // pooled: game k = the k-th replay's board.  first: the board every fresh start shows (attempt 0), k = player's luck
  const [res, res0] = await Promise.all([simLevels(levels, { games, profiles }), simLevels(levels, { games, profiles, fixed: 0 })]);
  const rows = [];
  const head = ' 關 步數 ' + wpad('目標', 29) + wpad('星星門檻', 19) + '| ' +
    profiles.map(p => `${p.padEnd(6)}  過關  ★2+   ★3 剩步 最終分數 p25/p50/p75`).join(' | ');
  const lines = [
    `毛絨消消樂 關卡模擬 — 每關每種玩家 ${games} 局，流程同 main.js（Candy Crush 規則）：分數關用完步數 → 剩下的特殊方塊引爆 → ≥ stars[0] 過關；目標關達成就結束 → 補到 stars[0] → 薯餅狂歡（每剩 1 步 3,000）→ 星星`,
    'casual = 60% 亂走 + 40% 眼前最好的一步；decent = 每步挑最好的（會找特殊方塊和組合技）。★2+ / ★3 = 拿到至少 2 / 3 顆星的局數比例（沒過關算 0 顆）。剩步 = 目標關達成時剩下的步數（中位數；分數關一定是 0）',
    `validateLevels: ${problems.length ? problems.join('; ') : 'OK'}`,
  ];
  const misses = [];
  const block = (title, R, tag) => {
    lines.push('', title, head);
    for (const L of levels) {
      const T = targetsFor(L.id);
      const row = { id: L.id, set: tag, moves: L.moves, goal: L.goal, stars: L.stars };
      const parts = [];
      for (const prof of profiles) {
        const S = summarize(L, R[L.id][prof]);
        row[prof] = S;
        parts.push(`${''.padEnd(6)} ${pad(pct(S.pass), 5)} ${pad(pct(S.s2), 4)} ${pad(pct(S.s3), 4)} ${pad(S.leftP50, 4)} ${pad(S.p25, 6)} ${pad(S.p50, 6)} ${pad(S.p75, 6)}`);
        const t = T[prof];
        if (t) {
          const who = `L${L.id} ${tag} ${prof}`;
          if (S.pass < t.pass) misses.push(`${who} 過關 ${pct(S.pass)} < ${pct(t.pass)}`);
          if (t.s2 && S.s2 < t.s2) misses.push(`${who} ★2+ ${pct(S.s2)} < ${pct(t.s2)}`);
          if (S.s3 < t.s3) misses.push(`${who} ★3 ${pct(S.s3)} < ${pct(t.s3)}`);
        }
      }
      rows.push(row);
      lines.push(`${pad(L.id, 3)} ${pad(L.moves, 4)} ${wpad(goalStr(L), 29)}${wpad(L.stars.join('/'), 19)}| ` + parts.join(' | '));
    }
  };
  block(`【各種盤面】第 0…${games - 1} 次玩的盤面各一局`, res, '各盤面');
  block(`【第 0 個盤面】每次打開遊戲第一次玩都是這個盤面（同一盤面玩 ${games} 次，只有玩家的選擇不同）`, res0, '第0盤');
  lines.push('', misses.length ? '沒達到平衡目標：\n  ' + misses.join('\n  ') : '每一關都達到平衡目標 ✓（兩組都是）');
  lines.push(`(${((performance.now() - t0) / 1000).toFixed(1)} s)`);
  const text = lines.join('\n');
  document.getElementById('out').textContent = text;
  window.__sim = { rows, text, games, misses, problems };
}

// ---------- old table: kinds × antiCascade (greedy / random bots) ----------
function randomValidMove(e, rnd) {
  const s = e.snapshot();
  const moves = [];
  for (let r = 0; r < s.rows; r++) for (let c = 0; c < s.cols; c++) for (const [dr, dc] of [[0, 1], [1, 0]]) {
    const r2 = r + dr, c2 = c + dc;
    if (r2 >= s.rows || c2 >= s.cols || !s.mask[r][c] || !s.mask[r2][c2]) continue;
    const p = s.grid[r][c], q = s.grid[r2][c2];
    let valid = (p.special !== 'none' && q.special !== 'none') || p.special === 'bomb' || q.special === 'bomb';
    if (!valid) {
      s.grid[r][c] = q; s.grid[r2][c2] = p;
      valid = matchesIn(s.grid).length > 0;
      s.grid[r][c] = p; s.grid[r2][c2] = q;
    }
    if (valid) moves.push({ a: { r, c }, b: { r: r2, c: c2 } });
  }
  return moves[Math.floor(rnd() * moves.length)];
}

function kindsMain() {
  const GAMES = parseInt(params.get('games') || '60', 10);
  const MOVES = parseInt(params.get('moves') || '20', 10);
  const KINDS = [4, 5, 6];
  const ACS = [0, 0.5, 0.7, 0.85];
  const runConfig = (nk, ac, bot) => {
    const kinds = [0, 1, 2, 3, 4, 5].slice(0, nk);
    let moves = 0, cascades = 0, withCascade = 0, specials = 0, points = 0, cleared = 0, shuffles = 0, combos = 0;
    const scores = [];
    for (let g = 0; g < GAMES; g++) {
      const seed = 5000 + g * 7 + nk * 1009;           // same boards for every antiCascade / bot
      const e = createEngine({ kinds, seed, antiCascade: ac });
      const rnd = mulberry(seed * 3 + 1);
      for (let m = 0; m < MOVES; m++) {
        const mv = bot === 'greedy' ? e.findHint() : randomValidMove(e, rnd);
        const pa = e.cell(mv.a.r, mv.a.c), pb = e.cell(mv.b.r, mv.b.c);
        if ((pa.special !== 'none' && pb.special !== 'none') || pa.special === 'bomb' || pb.special === 'bomb') combos++;
        const res = e.swap(mv.a, mv.b);
        if (!res.ok) throw new Error(`bot made an invalid move (${bot}, k${nk}, ac${ac})`);
        const cl = res.events.filter(x => x.t === 'clear');
        moves++;
        cascades += cl.length - 1;
        if (cl.length > 1) withCascade++;
        for (const x of cl) { specials += x.created.length; cleared += x.removed.length; }
        points += res.gained;
        if (res.events.some(x => x.t === 'shuffle')) shuffles++;
      }
      scores.push(e.score);
    }
    scores.sort((a, b) => a - b);
    const q = f => scores[Math.min(scores.length - 1, Math.floor(f * scores.length))];
    return {
      kinds: nk, antiCascade: ac, bot,
      cascadesPerMove: cascades / moves, specialsPerMove: specials / moves, pctFreeCascade: (100 * withCascade) / moves,
      pointsPerMove: points / moves, clearedPerMove: cleared / moves, perKindPerMove: cleared / moves / nk,
      shufflesPer100: (100 * shuffles) / moves, combosPer100: (100 * combos) / moves,
      score: { mean: scores.reduce((s, x) => s + x, 0) / scores.length, p10: q(0.1), p50: q(0.5), p90: q(0.9) },
    };
  };
  const f2 = x => x.toFixed(2);
  const t0 = performance.now();
  const rows = [];
  for (const nk of KINDS) for (const ac of ACS) for (const bot of ['greedy', 'random']) rows.push(runConfig(nk, ac, bot));
  const ms = performance.now() - t0;
  const head = `kinds  antiC | casc/mv  spec/mv  %freeC  pts/mv | cleared/mv  per-kind/mv | ${MOVES}-move score  p10 / p50 / p90 | rnd pts/mv  rnd %freeC | shuf/100 combo/100`;
  const lines = [
    `毛絨消消樂 balance sim — ${GAMES} games x ${MOVES} moves per row, 8x8 full board, greedy bot = findHint()`,
    head, '-'.repeat(head.length)];
  for (const nk of KINDS) {
    for (const ac of ACS) {
      const g = rows.find(r => r.kinds === nk && r.antiCascade === ac && r.bot === 'greedy');
      const r = rows.find(x => x.kinds === nk && x.antiCascade === ac && x.bot === 'random');
      lines.push(`${pad(nk, 5)}  ${pad(ac.toFixed(2), 5)} | ${pad(f2(g.cascadesPerMove), 7)}  ${pad(f2(g.specialsPerMove), 7)}  ${pad(g.pctFreeCascade.toFixed(1), 5)}%  ${pad(g.pointsPerMove.toFixed(0), 6)} | ` +
        `${pad(g.clearedPerMove.toFixed(1), 10)}  ${pad(g.perKindPerMove.toFixed(2), 11)} | ${pad(g.score.mean.toFixed(0), 13)}  ${pad(g.score.p10, 5)} / ${pad(g.score.p50, 5)} / ${pad(g.score.p90, 5)} | ` +
        `${pad(r.pointsPerMove.toFixed(0), 10)}  ${pad(r.pctFreeCascade.toFixed(1), 9)}% | ${pad(f2(g.shufflesPer100), 8)} ${pad(f2(g.combosPer100), 9)}`);
    }
    lines.push('');
  }
  lines.push(`(${(ms / 1000).toFixed(1)} s, ${rows.length * GAMES * MOVES} simulated moves)`);
  const text = lines.join('\n');
  document.getElementById('out').textContent = text;
  window.__sim = { rows, text, games: GAMES, moves: MOVES };
}

window.simLevels = simLevels;
window.simLevelsLocal = (L, profile, a0, a1) => { const o = []; for (let k = a0; k < a1; k++) o.push(playLevel(L, profile, k)); return o; };
window.LEVELS = LEVELS;
window.validateLevels = L => validateLevels(L || LEVELS, PIECES.map(p => p.id));

const fail = err => {
  document.getElementById('out').textContent = String(err.stack || err);
  window.__sim = { error: String(err.stack || err), text: '' };
};
if (MODE === 'api') {
  document.getElementById('out').textContent = 'api mode: window.simLevels(levels, { games, profiles })';
  window.__simReady = true;
} else if (MODE === 'kinds') {
  try { kindsMain(); } catch (err) { fail(err); }
} else {
  levelsMain().catch(fail);
}
