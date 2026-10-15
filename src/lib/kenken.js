import { rand } from "@/lib/games";

const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rand(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

export function makePuzzle(n) {
  const base = shuffle([...Array(n)].map((_, i) => i + 1));
  const rows = shuffle([...Array(n)].map((_, r) => base.map((v) => ((v - 1 + r) % n) + 1)));
  const cols = shuffle([...Array(n)].map((_, i) => i));
  const sol = rows.map((row) => cols.map((c) => row[c]));
  const cageOf = Array.from({ length: n }, () => Array(n).fill(-1));
  const cages = [];
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (cageOf[r][c] >= 0) continue;
    const id = cages.length, cells = [[r, c]];
    cageOf[r][c] = id;
    const size = n <= 3 ? 2 : rand(1, Math.min(4, n));
    for (let t = 0; t < 8 && cells.length < size; t++) {
      const [br, bc] = cells[rand(0, cells.length - 1)];
      const d = shuffle([[0, 1], [1, 0], [0, -1], [-1, 0]]).find(([dr, dc]) => cageOf[br + dr]?.[bc + dc] === -1);
      if (d) { cells.push([br + d[0], bc + d[1]]); cageOf[br + d[0]][bc + d[1]] = id; }
    }
    const vals = cells.map(([a, b]) => sol[a][b]).sort((x, y) => y - x);
    let op = "", target = vals[0];
    if (vals.length === 2) {
      const [a, b] = vals, ops = ["+", "−", "×", ...(a % b === 0 ? ["÷"] : [])];
      op = ops[rand(0, ops.length - 1)];
      target = { "+": a + b, "−": a - b, "×": a * b, "÷": a / b }[op];
    } else if (vals.length > 2) {
      op = rand(0, 1) ? "+" : "×";
      target = vals.reduce((s, v) => (op === "+" ? s + v : s * v), op === "+" ? 0 : 1);
    }
    cages.push({ cells, op, target });
  }
  return { sol, cages, cageOf };
}