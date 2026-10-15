import { useEffect, useState } from "react";
import { rand } from "@/lib/games";
import AnswerInput from "./AnswerInput";
import Btn from "@/components/site/Btn";

function check(expr, digits) {
  const clean = expr.replace(/×|x/g, "*").replace(/÷/g, "/").replace(/−/g, "-").replace(/\^/g, "**");
  if (!/^[0-9+\-*/().\s]+$/.test(clean)) return "Use only digits, + − × ÷ ^ and brackets.";
  if (clean.replace(/[^0-9]/g, "") !== digits) return `Use the digits ${digits} once each, in order.`;
  try {
    const v = Function(`"use strict"; return (${clean})`)();
    return Math.abs(v - 100) < 1e-9 ? true : `That makes ${Math.round(v * 1000) / 1000}, not 100.`;
  } catch { return "That expression isn't valid."; }
}

export default function Hectoc({ onDone, config }) {
  const make = () => Array.from({ length: 6 }, () => rand(1, 9)).join("");
  const [digits, setDigits] = useState(make);
  const [p, setP] = useState(0);
  const [solved, setSolved] = useState(0);
  const [msg, setMsg] = useState("");
  const [time, setTime] = useState(0);
  const [total, setTotal] = useState(0);
  useEffect(() => { const t = setInterval(() => setTime((s) => s + 1), 1000); return () => clearInterval(t); }, [p]);

  const next = (ok, text) => {
    const s = solved + (ok ? 1 : 0), tt = total + time;
    if (p + 1 >= config.puzzles) return onDone(`Solved ${s} of ${config.puzzles} puzzles in ${tt}s.`);
    setSolved(s); setTotal(tt); setP(p + 1); setDigits(make()); setTime(0); setMsg(text);
  };

  useEffect(() => { if (config.time && time >= config.time) next(false, `⏰ Time's up on ${digits}.`); }, [time]);

  const submit = (v) => { const r = check(v, digits); r === true ? next(true, `🎉 ${v} = 100`) : setMsg(r); };

  return (
    <div>
      <p className="font-bold text-muted-foreground">Puzzle {p + 1} of {config.puzzles} · Solved {solved} · ⏱ {config.time ? `${config.time - time}s left` : `${time}s`}</p>
      <div className="flex gap-2 justify-center my-6">
        {digits.split("").map((d, i) => <span key={i} className="w-12 h-14 rounded-xl bg-secondary text-3xl font-bold flex items-center justify-center">{d}</span>)}
      </div>
      <p className="text-sm text-muted-foreground">Example: 1+(2+3+4)×(5+6). Digits next to each other can join, like 12.</p>
      <AnswerInput type="text" placeholder="Type your expression" label="Check" onSubmit={submit} />
      {msg && <p className="mt-3 font-bold">{msg}</p>}
      <Btn variant="white" className="mt-5" onClick={() => next(false, `Skipped ${digits}.`)}>Skip puzzle</Btn>
    </div>
  );
}