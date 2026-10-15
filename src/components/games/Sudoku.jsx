import { useState } from "react";
import { makeSudoku } from "@/lib/puzzles";
import useTimer from "@/hooks/useTimer";
import Btn from "@/components/site/Btn";

export default function Sudoku({ onDone, config }) {
  const [{ sol, puzzle }] = useState(() => makeSudoku(config.level));
  const [grid, setGrid] = useState(puzzle);
  const [sel, setSel] = useState(null);
  const [wrong, setWrong] = useState([]);
  const [mistakes, setMistakes] = useState(0);
  const time = useTimer();

  const put = (v) => { if (sel === null || puzzle[sel]) return; const g = [...grid]; g[sel] = v; setGrid(g); setWrong([]); };
  const check = () => {
    const bad = grid.map((v, i) => (v && v !== sol[i] ? i : -1)).filter((i) => i >= 0);
    if (!bad.length && grid.every(Boolean)) return onDone(`🔢 Solved ${config.level} Sudoku in ${time}s with ${mistakes} mistakes!`);
    setMistakes(mistakes + bad.length); setWrong(bad);
  };
  const same = (i) => sel !== null && (Math.floor(i / 9) === Math.floor(sel / 9) || i % 9 === sel % 9);

  return (
    <div className="w-full flex flex-col items-center">
      <p className="font-bold text-muted-foreground mb-3 capitalize">⏱ {time}s · {config.level} · Mistakes {mistakes}</p>
      <div className="grid grid-cols-9 border-[3px] border-navy bg-card" style={{ width: "min(100%, 52vh)" }}>
        {grid.map((v, i) => {
          const r = Math.floor(i / 9), c = i % 9;
          const hl = sel === i ? "bg-highlight/60" : v && grid[sel] === v ? "bg-highlight/30" : same(i) ? "bg-secondary" : "";
          return (
            <button key={i} onClick={() => setSel(i)}
              className={`aspect-square border-navy/20 text-[min(3.2vh,22px)] ${puzzle[i] ? "font-bold text-navy" : wrong.includes(i) ? "text-destructive font-bold" : "text-primary font-bold"} ${hl}`}
              style={{ borderRightWidth: c === 8 ? 0 : c % 3 === 2 ? 3 : 1, borderBottomWidth: r === 8 ? 0 : r % 3 === 2 ? 3 : 1, borderColor: undefined }}>
              {v || ""}
            </button>
          );
        })}
      </div>
      <div className="flex flex-wrap gap-2 justify-center mt-4">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((d) => <button key={d} onClick={() => put(d)} className="w-10 h-10 rounded-xl bg-secondary text-lg font-bold hover:bg-highlight">{d}</button>)}
        <button onClick={() => put(0)} className="w-10 h-10 rounded-xl bg-muted text-lg font-bold">✕</button>
      </div>
      <div className="mt-4"><Btn variant="yellow" onClick={check}>Check</Btn></div>
    </div>
  );
}