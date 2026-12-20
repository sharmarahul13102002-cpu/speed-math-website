import { useEffect, useState } from "react";
import { card } from "@/components/site/ModCard";
import { fetchWorksheet, fetchWorksheets, submitWorksheet, friendlyError } from "@/lib/studentApi";

const LEVELS = ["Easy", "Medium", "Hard", "HOTS"];
const LEVEL_STYLE = { Easy: "bg-[#dff3e9] text-[#1c7a52]", Medium: "bg-[#fff3cf] text-[#8a6200]", Hard: "bg-[#fde4dc] text-[#b8481c]", HOTS: "bg-[#e6e1fb] text-[#4b3aa8]" };

const dl = (iso) =>
  new Date(iso).toLocaleString("en-IN", { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const STATUS = {
  open: { label: "Start", pill: "bg-[#e6ecfb] text-[#24479C]", note: "Open" },
  overdue: { label: "Start (late)", pill: "bg-[#fde4dc] text-[#b8481c]", note: "Deadline passed. You can still submit, it will show Late." },
  done: { label: "View score", pill: "bg-[#dff3e9] text-[#1c7a52]", note: "Submitted on time" },
  late: { label: "View score", pill: "bg-[#fff3cf] text-[#8a6200]", note: "Submitted late" },
  locked: { label: "Locked", pill: "bg-secondary text-muted-foreground", note: "" },
};

/* ---------- score screen (never shows the correct answers) ---------- */
function Result({ r, onClose }) {
  const pct = r.max ? Math.round((r.score / r.max) * 100) : 0;
  return (
    <div className="text-center">
      <div className="text-5xl mb-2">{pct >= 80 ? "🌟" : pct >= 50 ? "👏" : "💪"}</div>
      <div className="text-5xl font-bold">{r.score} <span className="text-2xl text-muted-foreground">out of {r.max}</span></div>
      <div className="mt-1 text-muted-foreground">{pct}%{r.late ? " · Submitted late" : ""}</div>
      <div className="grid grid-cols-2 gap-3 mt-6 text-left">
        {LEVELS.map((l) => {
          const b = r.byLevel?.[l];
          if (!b || !b.max) return null;
          return (
            <div key={l} className="rounded-2xl border-2 border-border p-3">
              <span className={`text-[12px] font-bold px-2.5 py-0.5 rounded-full ${LEVEL_STYLE[l]}`}>{l}</span>
              <div className="font-bold mt-2">{b.got} / {b.max} marks</div>
              <div className="text-[12.5px] text-muted-foreground">{b.right} of {b.total} questions right</div>
            </div>
          );
        })}
      </div>
      <button onClick={onClose} className="mt-6 px-6 py-2.5 rounded-full bg-primary text-white font-bold">Done</button>
    </div>
  );
}

/* ---------- the worksheet itself ---------- */
function Sheet({ token, id, onClose, onSubmitted }) {
  const [ws, setWs] = useState(null);
  const [answers, setAnswers] = useState({});
  const [expl, setExpl] = useState({});
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchWorksheet(token, id)
      .then((w) => { setWs(w); if (w.result) setResult(w.result); })
      .catch((e) => setErr(friendlyError(e)));
  }, [token, id]);

  const setPart = (n, i, v) => setAnswers((a) => { const row = [...(a[n] || [])]; row[i] = v; return { ...a, [n]: row }; });

  const submit = async () => {
    const left = ws.questions.filter((q) => q.parts.some((_, i) => !String(answers[q.n]?.[i] ?? "").trim())).length;
    if (left && !window.confirm(`${left} question${left > 1 ? "s are" : " is"} not fully answered. Submit anyway? You can submit only once.`)) return;
    try {
      setBusy(true);
      setErr("");
      const r = await submitWorksheet(token, id, answers, expl);
      setResult(r.result);
      onSubmitted();
    } catch (e) {
      if (e.status === 409) { onSubmitted(); setErr("You have already submitted this worksheet. Close and open it again to see your score."); } else setErr(friendlyError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 overflow-auto p-4" onClick={onClose}>
      <div className="max-w-[720px] mx-auto bg-background rounded-3xl p-6 md:p-8" onClick={(e) => e.stopPropagation()}>
        {!ws && !err && <p className="text-center text-muted-foreground">Loading…</p>}
        {err && <p className="text-center text-destructive mb-3">{err}</p>}
        {ws && result && <Result r={result} onClose={onClose} />}
        {ws && !result && (
          <>
            <div className="flex items-center gap-2 mb-1">
              <h2 className="text-2xl font-bold mr-auto">{ws.title}</h2>
              <button onClick={onClose} className="text-2xl leading-none" aria-label="Close">×</button>
            </div>
            <p className="text-muted-foreground text-sm mb-5">
              {ws.questions.length} questions · {ws.maxMarks} marks{ws.deadline ? ` · finish before ${dl(ws.deadline)}` : ""}. You can submit only once, and your score appears right after.
            </p>
            <div className="space-y-4">
              {ws.questions.map((q) => (
                <div key={q.n} className="rounded-2xl border-2 border-border p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <b>Q{q.n}</b>
                    <span className={`text-[12px] font-bold px-2.5 py-0.5 rounded-full ${LEVEL_STYLE[q.level]}`}>{q.level}</span>
                    <span className="text-[12px] text-muted-foreground ml-auto">{q.marks} {q.marks === 1 ? "mark" : "marks"}</span>
                  </div>
                  <p className="mb-3">{q.text}</p>
                  <div className="grid gap-2 md:grid-cols-2">
                    {q.parts.map((p, i) => (
                      <label key={i} className="block text-[13px] text-muted-foreground">
                        {p.label}
                        {p.kind === "choice" ? (
                          <select value={answers[q.n]?.[i] ?? ""} onChange={(e) => setPart(q.n, i, e.target.value)} className="mt-1 block w-full rounded-xl border-2 border-border bg-white px-3 py-2 text-foreground text-base">
                            <option value="">Choose…</option>
                            {p.options.map((o) => <option key={o} value={o}>{o}</option>)}
                          </select>
                        ) : (
                          <input inputMode="text" autoComplete="off" value={answers[q.n]?.[i] ?? ""} onChange={(e) => setPart(q.n, i, e.target.value)} className="mt-1 block w-full rounded-xl border-2 border-border bg-white px-3 py-2 text-foreground text-base" />
                        )}
                      </label>
                    ))}
                  </div>
                  {q.explain && (
                    <label className="block text-[13px] text-muted-foreground mt-3">
                      Explain in one or two lines (optional, not marked)
                      <textarea rows={2} value={expl[q.n] ?? ""} onChange={(e) => setExpl({ ...expl, [q.n]: e.target.value })} className="mt-1 block w-full rounded-xl border-2 border-border bg-white px-3 py-2 text-foreground text-base" />
                    </label>
                  )}
                </div>
              ))}
            </div>
            <button disabled={busy} onClick={submit} className="mt-6 w-full px-6 py-3 rounded-full bg-primary text-white font-bold disabled:opacity-50">{busy ? "Submitting…" : "Submit worksheet"}</button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- the card on the dashboard ---------- */
export default function WorksheetsCard({ token, onChange }) {
  const [list, setList] = useState(null);
  const [openId, setOpenId] = useState(null);

  const load = () => fetchWorksheets(token).then((d) => setList(d.worksheets)).catch(() => setList([]));
  useEffect(() => { load(); /* eslint-disable-next-line */ }, [token]);

  if (!list || list.length === 0) return null;
  const done = list.filter((w) => w.status === "done" || w.status === "late").length;

  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <h2 className="text-xl font-bold mr-auto">📝 Worksheets</h2>
        <span className="text-sm font-bold text-muted-foreground">{done} of {list.length} done</span>
      </div>
      <p className="text-muted-foreground mb-4">Finish each worksheet before your next class. Your score shows as soon as you submit.</p>
      <div className="grid gap-3">
        {list.map((w) => {
          const s = STATUS[w.status] || STATUS.locked;
          const locked = w.status === "locked";
          return (
            <div key={w.id} className="rounded-2xl border-2 border-border p-4 flex flex-wrap items-center gap-3">
              <div className="mr-auto">
                <div className="font-bold">{w.title} <span className="font-normal text-muted-foreground text-sm">· Class {w.classNo} · {w.questions} questions</span></div>
                <div className="text-[12.5px] text-muted-foreground">
                  {locked ? `Opens after Class ${w.classNo}` : w.result ? `Score ${w.result.score}/${w.result.max}` : w.deadline ? `Finish before ${dl(w.deadline)}` : "No deadline yet"}
                  {w.status === "late" && " · Late"}
                </div>
              </div>
              <span className={`text-[12.5px] font-bold px-3 py-1 rounded-full ${s.pill}`}>{w.status === "done" ? "✓ On time" : w.status === "late" ? "Late" : w.status === "overdue" ? "Overdue" : locked ? "🔒 Locked" : "Open"}</span>
              <button disabled={locked} onClick={() => setOpenId(w.id)} className="px-4 py-2 rounded-full bg-primary text-white font-bold text-sm disabled:opacity-40">{s.label}</button>
            </div>
          );
        })}
      </div>
      {openId && <Sheet token={token} id={openId} onClose={() => setOpenId(null)} onSubmitted={() => { load(); onChange?.(); }} />}
    </div>
  );
}