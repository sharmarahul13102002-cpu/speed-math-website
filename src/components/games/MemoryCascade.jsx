import { useEffect, useState } from "react";
import { rand } from "@/lib/games";
import { makeSequence, isCorrect } from "@/lib/gameMath";
import AnswerInput from "./AnswerInput";

const RANGES = { easy: [1, 99], medium: [100, 9999], hard: [1000, 99999] };

export default function MemoryCascade({ onDone, config }) {
  const { op, level, length, rounds } = config;
  const [min, max] = RANGES[level];
  const make = () => makeSequence({ op, min, max, length });
  const [round, setRound] = useState(0);
  const [seq, setSeq] = useState(make);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");
  const [pos, setPos] = useState({ left: 50, top: 50 });

  useEffect(() => {
    if (idx >= seq.items.length) return;
    setPos({ left: rand(20, 80), top: rand(20, 80) });
    const t = setTimeout(() => setIdx(idx + 1), idx === 0 ? 2000 : 1500);
    return () => clearTimeout(t);
  }, [idx, seq]);

  const answer = (v) => {
    const ok = isCorrect(v, seq.total);
    const s = score + (ok ? 1 : 0);
    if (round + 1 >= rounds) return onDone(`You got ${s} of ${rounds} right.${ok ? "" : ` Last answer was ${seq.total}.`}`);
    setScore(s); setFeedback(ok ? "✅ Correct!" : `❌ The answer was ${seq.total}`);
    setRound(round + 1); setSeq(make()); setIdx(0);
  };

  return (
    <div className="w-full">
      <p className="font-bold text-muted-foreground">Round {round + 1} of {rounds} · Step {Math.min(idx + 1, length)} of {length} · Score {score}</p>
      {idx < seq.items.length ? (
        <div className="relative h-64 my-4 rounded-2xl bg-secondary overflow-hidden">
          <div key={`${round}-${idx}`} style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
            className="absolute -translate-x-1/2 -translate-y-1/2 whitespace-nowrap text-4xl sm:text-5xl font-bold text-accent animate-in fade-in zoom-in-75">{seq.items[idx]}</div>
        </div>
      ) : (
        <><p className="text-xl font-bold my-6">What is the final answer?</p><AnswerInput onSubmit={answer} /></>
      )}
      {feedback && <p className="mt-4 font-bold">{feedback}</p>}
    </div>
  );
}