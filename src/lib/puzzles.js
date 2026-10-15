export const LEVELS = ["easy", "medium", "hard", "expert", "master"];
export const pick = (level, arr) => arr[Math.max(0, LEVELS.indexOf(level))];
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const ri = (n) => Math.floor(Math.random() * n);

// ---------- Sudoku (9×9 with 3×3 boxes) ----------
function countSolutions(g, limit = 2) {
  let best = -1, cands = null;
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const r = Math.floor(i / 9), c = i % 9, used = new Set();
    for (let k = 0; k < 9; k++) {
      used.add(g[r * 9 + k]); used.add(g[k * 9 + c]);
      used.add(g[(Math.floor(r / 3) * 3 + Math.floor(k / 3)) * 9 + Math.floor(c / 3) * 3 + (k % 3)]);
    }
    const opts = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((v) => !used.has(v));
    if (!opts.length) return 0;
    if (!cands || opts.length < cands.length) { best = i; cands = opts; if (opts.length === 1) break; }
  }
  if (best < 0) return 1;
  let n = 0;
  for (const v of cands) { g[best] = v; n += countSolutions(g, limit - n); if (n >= limit) break; }
  g[best] = 0;
  return n;
}

export function makeSudoku(level) {
  const groups = () => shuffle([0, 1, 2]).flatMap((b) => shuffle([0, 1, 2]).map((x) => b * 3 + x));
  const rows = groups(), cols = groups(), digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]), flip = Math.random() < 0.5;
  const sol = [];
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
    const [R, C] = flip ? [cols[c], rows[r]] : [rows[r], cols[c]];
    sol.push(digits[(R * 3 + Math.floor(R / 3) + C) % 9]);
  }
  const target = pick(level, [42, 35, 30, 26, 23]);
  const puzzle = [...sol];
  let givens = 81;
  for (const i of shuffle([...Array(81).keys()])) {
    if (givens <= target) break;
    const v = puzzle[i]; puzzle[i] = 0;
    if (countSolutions([...puzzle]) !== 1) puzzle[i] = v; else givens--;
  }
  return { sol, puzzle };
}

// ---------- Zip (one path through every cell, hitting numbers in order) ----------
export function makeZip(level) {
  const n = pick(level, [5, 6, 6, 7, 8]);
  const dots = pick(level, [10, 9, 8, 7, 7]);
  const nb = (i) => { const r = Math.floor(i / n), c = i % n; return [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n).map(([a, b]) => a * n + b); };
  for (;;) {
    const seen = new Set(); let cur = ri(n * n); const path = [cur]; seen.add(cur);
    while (path.length < n * n) {
      const next = shuffle(nb(cur).filter((x) => !seen.has(x)));
      if (!next.length) break;
      next.sort((a, b) => nb(a).filter((x) => !seen.has(x)).length - nb(b).filter((x) => !seen.has(x)).length);
      cur = next[0]; path.push(cur); seen.add(cur);
    }
    if (path.length < n * n) continue;
    const marks = {};
    for (let k = 0; k < dots; k++) marks[path[Math.round((k * (n * n - 1)) / (dots - 1))]] = k + 1;
    return { n, marks, last: dots, nb };
  }
}

// ---------- Queens (one per row, column and colour region; queens can't touch) ----------
export function makeQueens(level) {
  const n = pick(level, [5, 6, 7, 8, 9]);
  const place = (r, q) => {
    if (r === n) return q;
    for (const c of shuffle([...Array(n).keys()])) {
      if (q.includes(c) || (r && Math.abs(q[r - 1] - c) < 2)) continue;
      const res = place(r + 1, [...q, c]); if (res) return res;
    }
    return null;
  };
  const q = place(0, []);
  const region = Array(n * n).fill(-1);
  const frontier = q.map((c, r) => { region[r * n + c] = r; return r * n + c; });
  while (frontier.length) {
    const k = ri(frontier.length), i = frontier[k], r = Math.floor(i / n), c = i % n;
    const free = [[r - 1, c], [r + 1, c], [r, c - 1], [r, c + 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < n && b < n && region[a * n + b] < 0);
    if (!free.length) { frontier.splice(k, 1); continue; }
    const [a, b] = free[ri(free.length)]; region[a * n + b] = region[i]; frontier.push(a * n + b);
  }
  return { n, region };
}

// ---------- Tango (6×6 suns & moons) ----------
const okLine = (line) => {
  for (const v of [1, 2]) if (line.filter((x) => x === v).length > 3) return false;
  for (let i = 2; i < line.length; i++) if (line[i] && line[i] === line[i - 1] && line[i] === line[i - 2]) return false;
  return true;
};
export const tangoLinesOk = (g) => [...Array(6).keys()].every((i) => okLine(g.slice(i * 6, i * 6 + 6)) && okLine([0, 1, 2, 3, 4, 5].map((r) => g[r * 6 + i])));

export function makeTango(level) {
  const g = Array(36).fill(0);
  const fill = (i) => {
    if (i === 36) return true;
    for (const v of shuffle([1, 2])) { g[i] = v; if (tangoLinesOk(g) && fill(i + 1)) return true; }
    g[i] = 0; return false;
  };
  fill(0);
  const givens = new Set(shuffle([...Array(36).keys()]).slice(0, pick(level, [14, 11, 8, 6, 4])));
  const pairs = shuffle([...Array(36).keys()].flatMap((i) => [i % 6 < 5 && [i, i + 1, "h"], i < 30 && [i, i + 6, "v"]]).filter(Boolean));
  const signs = pairs.slice(0, pick(level, [5, 6, 8, 9, 10])).map(([a, b, d]) => ({ a, b, d, eq: g[a] === g[b] }));
  return { sol: g, givens, signs };
}