import { useEffect, useState } from "react";
import { makeExpression, digitRange, isCorrect } from "@/lib/gameMath";
import AnswerInput from "./AnswerInput";

const TOTAL = 5;
const PARTS = [<circle key="h" cx="70" cy="40" r="10" />, <line key="b" x1="70" y1="50" x2="70" y2="85" />, <line key="a" x1="55" y1="65" x2="85" y2="65" />, <line key="l1" x1="70" y1="85" x2="58" y2="105" />, <line key="l2" x1="70" y1="85" x2="82" y2="105" />];

export default function Hangman({ onDone, config }) {
  const { op, digits, count, time } = config;
  const [lo, hi] = digits.split("-").map(Number);
  const [qs] = useState(() => Array.from({ length: TOTAL }, () => makeExpression({ op, min: digitRange(lo)[0], max: digitRange(hi)[1], count })));
  const [i, setI] = useState(0);
  const [wrong, setWrong] = useState(0);
  const [left, setLeft] = useState(time);
  const [feedback, setFeedback] = useState("");

  const next = (ok) => {
    const w = wrong + (ok ? 0 : 1);
    setFeedback(ok ? "✅ Correct!" : `❌ It was ${qs[i].total}`);
    if (w >= TOTAL) return onDone("☠️ All 5 wrong. The hangman is complete!");
    if (i + 1 >= TOTAL) return onDone(`You saved him! ${TOTAL - w} of ${TOTAL} correct.`);
    setWrong(w); setI(i + 1); setLeft(time);
  };

  useEffect(() => {
    if (left <= 0) return next(false);
    const t = setTimeout(() => setLeft(left - 1), 1000);
    return () => clearTimeout(t);
  }, [left, i]);

  return (
    <div className="flex flex-col items-center w-full">
      <p className="font-bold text-muted-foreground">Question {i + 1} of {TOTAL} · ⏱ {left}s</p>
      <svg viewBox="0 0 120 120" className="w-32 h-32 my-2 stroke-navy fill-none" strokeWidth="4" strokeLinecap="round">
        <path d="M10 115 H60 M30 115 V10 H70 V30" className="stroke-muted-foreground" />
        {PARTS.slice(0, wrong)}
      </svg>
      <div className="text-3xl sm:text-4xl font-bold text-primary my-3 break-words">{qs[i].text}</div>
      <AnswerInput key={i} onSubmit={(v) => next(isCorrect(v, qs[i].total))} />
      {feedback && <p className="mt-3 font-bold">{feedback}</p>}
    </div>
  );
}