import { useEffect, useState } from "react";
import { makePuzzle } from "@/lib/kenken";
import Btn from "@/components/site/Btn";

export default function KenKen({ onDone, config }) {
  const n = config.size;
  const [{ sol, cages, cageOf }] = useState(() => makePuzzle(n));
  const [grid, setGrid] = useState(() => Array.from({ length: n }, () => Array(n).fill(0)));
  const [sel, setSel] = useState(null);
  const [errors, setErrors] = useState(0);
  const [hints, setHints] = useState(0);
  const [wrong, setWrong] = useState([]);
  const [time, setTime] = useState(0);
  useEffect(() => { const t = setInterval(() => setTime((s) => s + 1), 1000); return () => clearInterval(t); }, []);

  const put = (v) => { if (!sel) return; const g = grid.map((r) => [...r]); g[sel[0]][sel[1]] = v; setGrid(g); setWrong([]); };
  const check = () => {
    const bad = [];
    grid.forEach((row, r) => row.forEach((v, c) => { if (v && v !== sol[r][c]) bad.push(`${r}-${c}`); }));
    if (!bad.length && grid.flat().every(Boolean)) return onDone(`🧩 Solved the ${n}×${n} puzzle in ${time}s with ${errors} errors${hints ? ` and ${hints} hints` : ""}!`);
    setErrors(errors + bad.length); setWrong(bad);
  };
  const hint = () => {
    const empty = [];
    grid.forEach((row, r) => row.forEach((v, c) => v !== sol[r][c] && empty.push([r, c])));
    if (!empty.length) return;
    const [r, c] = empty[Math.floor(Math.random() * empty.length)];
    const g = grid.map((x) => [...x]); g[r][c] = sol[r][c]; setGrid(g);
    setHints((h) => h + 1);
  };
  const filled = Math.round((grid.flat().filter(Boolean).length / (n * n)) * 100);
  const edge = (r, c, dr, dc) => cageOf[r + dr]?.[c + dc] !== cageOf[r][c];

  return (
    <div className="w-full flex flex-col items-center">
      <p className="font-bold text-muted-foreground mb-4">⏱ {time}s · Errors {errors} · Filled {filled}%</p>
      <div className="grid bg-card border-[3px] border-navy" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`, width: `min(100%, ${n * 64}px)` }}>
        {grid.map((row, r) => row.map((v, c) => {
          const cage = cages[cageOf[r][c]];
          const first = cage.cells[0][0] === r && cage.cells[0][1] === c;
          const isSel = sel?.[0] === r && sel?.[1] === c;
          const sameCage = sel && cageOf[sel[0]][sel[1]] === cageOf[r][c];
          return (
            <button key={`${r}-${c}`} onClick={() => setSel([r, c])}
              className={`relative aspect-square border-navy/20 text-2xl font-bold ${isSel ? "bg-highlight/50" : sameCage ? "bg-secondary" : ""} ${wrong.includes(`${r}-${c}`) ? "text-destructive" : "text-navy"}`}
              style={{ borderTopWidth: edge(r, c, -1, 0) ? 3 : 1, borderLeftWidth: edge(r, c, 0, -1) ? 3 : 1, borderTopColor: edge(r, c, -1, 0) ? "hsl(var(--navy))" : undefined, borderLeftColor: edge(r, c, 0, -1) ? "hsl(var(--navy))" : undefined }}>
              {first && <span className="absolute top-0.5 left-1 text-[11px] font-bold text-primary">{cage.target}{cage.op}</span>}
              {v || ""}
            </button>
          );
        }))}
      </div>
      <div className="flex flex-wrap gap-2 justify-center mt-5">
        {[...Array(n)].map((_, i) => <button key={i} onClick={() => put(i + 1)} className="w-12 h-12 rounded-xl bg-secondary text-xl font-bold hover:bg-highlight">{i + 1}</button>)}
        <button onClick={() => put(0)} className="w-12 h-12 rounded-xl bg-muted text-xl font-bold">✕</button>
      </div>
      <div className="flex gap-3 mt-5"><Btn variant="yellow" onClick={check}>Check</Btn><Btn variant="white" onClick={hint}>Hint</Btn></div>
    </div>
  );
}
