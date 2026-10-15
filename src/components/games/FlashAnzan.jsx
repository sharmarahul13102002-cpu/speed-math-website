import { useEffect, useState } from "react";
import { makeSequence, digitRange, isCorrect } from "@/lib/gameMath";
import AnswerInput from "./AnswerInput";

export default function FlashAnzan({ onDone, config }) {
  const { op, digits, count, flash, rounds } = config;
  const [min, max] = digitRange(digits);
  const make = () => makeSequence({ op, min, max, length: count });
  const [round, setRound] = useState(0);
  const [seq, setSeq] = useState(make);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    if (idx >= seq.items.length) return;
    const t = setTimeout(() => setIdx(idx + 1), flash);
    return () => clearTimeout(t);
  }, [idx, seq]);

  const answer = (v) => {
    const ok = isCorrect(v, seq.total);
    const s = score + (ok ? 1 : 0);
    if (round + 1 >= rounds) return onDone(`You got ${s} of ${rounds} right.`);
    setScore(s); setFeedback(ok ? "✅ Correct!" : `❌ The answer was ${seq.total}`);
    setRound(round + 1); setSeq(make()); setIdx(0);
  };

  return (
    <div className="w-full">
      <p className="font-bold text-muted-foreground">Round {round + 1} of {rounds} · Score {score}</p>
      {idx < seq.items.length ? (
        <div key={`${round}-${idx}`} className="text-5xl sm:text-7xl font-bold my-8 text-primary break-all animate-in zoom-in-50">{seq.items[idx]}</div>
      ) : (
        <><p className="text-xl font-bold my-6">What is the answer?</p><AnswerInput onSubmit={answer} /></>
      )}
      {feedback && <p className="mt-4 font-bold">{feedback}</p>}
    </div>
  );
}