import { useState } from "react";
import { makeQueens } from "@/lib/puzzles";
import useTimer from "@/hooks/useTimer";
import Btn from "@/components/site/Btn";

const COLORS = ["bg-orange-200", "bg-sky-200", "bg-lime-200", "bg-violet-200", "bg-rose-200", "bg-amber-200", "bg-teal-200", "bg-slate-300", "bg-pink-200"];

export default function Queens({ onDone, config }) {
  const [{ n, region }] = useState(() => makeQueens(config.level));
  const [marks, setMarks] = useState(() => Array(n * n).fill(0)); // 0 empty, 1 x, 2 queen
  const time = useTimer();

  const queens = marks.map((m, i) => (m === 2 ? i : -1)).filter((i) => i >= 0);
  const clash = (a, b) => {
    const [ra, ca, rb, cb] = [Math.floor(a / n), a % n, Math.floor(b / n), b % n];
    return ra === rb || ca === cb || region[a] === region[b] || (Math.abs(ra - rb) < 2 && Math.abs(ca - cb) < 2);
  };
  const bad = new Set(queens.filter((a) => queens.some((b) => a !== b && clash(a, b))));

  const tap = (i) => {
    const m = [...marks]; m[i] = (m[i] + 1) % 3; setMarks(m);
    const q = m.map((v, k) => (v === 2 ? k : -1)).filter((k) => k >= 0);
    if (q.length === n && q.every((a) => q.every((b) => a === b || !clash(a, b)))) setTimeout(() => onDone(`👑 Placed all ${n} queens on ${config.level} in ${time}s!`), 300);
  };

  return (
    <div className="w-full flex flex-col items-center">
      <p className="font-bold text-muted-foreground mb-3 capitalize">⏱ {time}s · {config.level} · {queens.length}/{n} queens</p>
      <div className="grid border-[3px] border-navy" style={{ gridTemplateColumns: `repeat(${n}, 1fr)`, width: "min(100%, 56vh)" }}>
        {marks.map((m, i) => {
          const r = Math.floor(i / n), c = i % n;
          const edge = (j) => j < 0 || j >= n * n || region[j] !== region[i];
          return (
            <button key={i} onClick={() => tap(i)} className={`aspect-square flex items-center justify-center border-navy ${COLORS[region[i]]}`}
              style={{ borderTopWidth: r && edge(i - n) ? 2 : r ? 0.5 : 0, borderLeftWidth: c && edge(i - 1) ? 2 : c ? 0.5 : 0 }}>
              <span className={`text-[min(3.6vh,26px)] font-bold ${bad.has(i) ? "text-destructive" : "text-navy"}`}>{m === 2 ? "♛" : m === 1 ? "×" : ""}</span>
            </button>
          );
        })}
      </div>
      <p className="text-sm text-muted-foreground mt-3">Tap once for ×, twice for a queen, three times to clear.</p>
      <div className="mt-3"><Btn variant="white" onClick={() => setMarks(Array(n * n).fill(0))}>Clear board</Btn></div>
    </div>
  );
}