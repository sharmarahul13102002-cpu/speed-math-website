import { useEffect, useState } from "react";
import { card } from "@/components/site/ModCard";
import Btn from "@/components/site/Btn";
import { joinClass, markPresent, pingClass, friendlyError } from "@/lib/studentApi";

const Sample = () => (
  <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-highlight text-navy">Sample data</span>
);

const asDate = (d) => new Date(`${d}T00:00:00`);
const fmt = (d, o) => asDate(d).toLocaleDateString("en-IN", o);

const startsIn = (iso) => {
  const ms = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(ms)) return "";
  if (ms <= 0) return "Class time is here";
  const mins = Math.floor(ms / 60000);
  const d = Math.floor(mins / 1440);
  const h = Math.floor((mins % 1440) / 60);
  const m = mins % 60;
  if (d > 0) return `Starts in ${d} day${d > 1 ? "s" : ""} ${h} hour${h !== 1 ? "s" : ""}`;
  if (h > 0) return `Starts in ${h} hour${h !== 1 ? "s" : ""} ${m} min`;
  return `Starts in ${m} min`;
};


/* ---------- Join live class + Mark me present ---------- */
function LiveActions({ n, token, onChange }) {
  const l = n.live || { state: "upcoming" };
  const [busy, setBusy] = useState("");
  const [msg, setMsg] = useState("");
  const [link, setLink] = useState("");
  const canJoin = l.state === "live" || l.state === "joined" || l.state === "marked";
  const canMark = l.state === "joined";

  // While the student is in class, tell the server every minute so "minutes in class" keeps counting.
  useEffect(() => {
    if (l.state !== "joined" && l.state !== "marked") return undefined;
    const t = setInterval(() => {
      if (Date.now() < new Date(n.endsAt).getTime()) pingClass(token, n.id).catch(() => {});
    }, 60000);
    return () => clearInterval(t);
  }, [l.state, n.id, n.endsAt, token]);

  const join = async () => {
    setMsg("");
    setLink("");
    setBusy("join");
    // open the tab right now (inside the click) so the browser does not block it
    const win = window.open("about:blank", "_blank");
    try {
      const r = await joinClass(token, n.id);
      if (win) win.location.href = r.joinUrl;
      else setLink(r.joinUrl);
      onChange?.();
    } catch (x) {
      if (win) win.close();
      setMsg(friendlyError(x));
    } finally {
      setBusy("");
    }
  };

  const mark = async () => {
    setMsg("");
    setBusy("mark");
    try {
      await markPresent(token, n.id);
      onChange?.();
    } catch (x) {
      setMsg(friendlyError(x));
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="flex flex-col items-stretch gap-2 min-w-[220px]">
      {canJoin ? (
        <Btn variant="orange" onClick={join} disabled={busy === "join"}>🎥 {busy === "join" ? "Opening…" : l.state === "live" ? "Join Live Class" : "Open class again"}</Btn>
      ) : (
        <Btn variant="white" disabled className="border-2 border-border">🎥 Join Live Class</Btn>
      )}
      {link && (
        <a href={link} target="_blank" rel="noreferrer" className="text-center text-sm font-bold text-primary underline">
          Your browser blocked the new tab. Tap here to open the class.
        </a>
      )}
      {l.state === "marked" ? (
        <div className="rounded-full bg-brand-green/15 text-brand-green font-bold text-center py-2.5">✓ Marked present at {l.markedAt}</div>
      ) : l.state === "closed" ? (
        <div className="rounded-full bg-secondary text-muted-foreground font-bold text-center py-2.5">Attendance closed</div>
      ) : (
        <button
          type="button"
          onClick={mark}
          disabled={!canMark || busy === "mark"}
          className={`rounded-full font-bold py-2.5 px-5 ${canMark ? "bg-brand-green text-white shadow-md" : "bg-secondary text-muted-foreground cursor-not-allowed"}`}
        >
          ✋ {busy === "mark" ? "Saving…" : "Mark Me Present"}
        </button>
      )}
      {(l.state === "joined" || l.state === "marked") && (
        <div className="rounded-xl bg-highlight/60 text-center py-2 font-bold text-navy">
          ⏱ {l.state === "marked" ? "You stayed" : "In class for"} {l.minutes} min
        </div>
      )}
      {msg && <p className="text-[13px] text-destructive text-center font-bold">{msg}</p>}
      <p className="text-[12.5px] text-muted-foreground text-center">
        {l.state === "upcoming" && "The class link opens 10 minutes before class."}
        {l.state === "live" && "Join the class first. Then the Present button turns on."}
        {l.state === "joined" && `You joined at ${l.joinedAt}. Tap Present to save your attendance.`}
        {l.state === "marked" && `You joined at ${l.joinedAt}. Your attendance is saved.`}
        {l.state === "closed" && "This class has ended."}
      </p>
    </div>
  );
}

/* ---------- Your next class ---------- */
export function NextClass({ n, token, onChange }) {
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <h2 className="text-xl font-bold mr-auto">📅 Your next class</h2>
      </div>
      <div className="grid gap-5 md:grid-cols-[auto_1fr_auto] items-center">
        <div className="w-[104px] rounded-2xl overflow-hidden text-center shadow-sm border-2 border-primary">
          <div className="bg-primary text-primary-foreground text-sm font-bold py-1.5 tracking-wide">
            {fmt(n.date, { weekday: "long" }).toUpperCase()}
          </div>
          <div className="py-2">
            <div className="text-5xl font-bold text-navy leading-none">{fmt(n.date, { day: "numeric" })}</div>
            <div className="text-sm font-bold text-muted-foreground mt-1">{fmt(n.date, { month: "long" })}</div>
          </div>
        </div>
        <div>
          <p className="text-sm font-bold text-primary">
            Class {n.n}{n.module ? ` · ${n.module}` : ""}
          </p>
          <h3 className="text-2xl font-bold leading-tight">{n.title}</h3>
          <p className="text-muted-foreground mt-1">⏰ {n.time} &nbsp;·&nbsp; {startsIn(n.startsAt)}</p>
          {n.last && (
            <p className="text-sm mt-2">
              <b>Last class:</b> Class {n.last.n}, {fmt(n.last.date, { weekday: "short", day: "numeric", month: "short" })} ·{" "}
              {n.last.status === "present" ? (
                <span className="text-brand-green font-bold">✓ Present</span>
              ) : (
                <span className="text-destructive font-bold">✗ Absent</span>
              )}
            </p>
          )}
        </div>
        <LiveActions n={n} token={token} onChange={onChange} />
      </div>
      {n.coming?.length > 0 && (
        <div className="mt-5 pt-4 border-t-2 border-border">
          <p className="text-sm font-bold mb-2">Coming up</p>
          <div className="flex md:grid md:grid-cols-5 gap-2 overflow-x-auto pb-1 -mx-1 px-1">
            {n.coming.map((u, i) => (
              <div key={u.n} className={`shrink-0 w-[132px] md:w-auto rounded-xl py-2.5 text-center ${i === 0 ? "bg-primary text-primary-foreground" : "bg-secondary"}`}>
                <div className="text-[12.5px] font-bold opacity-90">{fmt(u.date, { weekday: "short" })}</div>
                <div className="text-base font-bold">{fmt(u.date, { day: "numeric", month: "short" })}</div>
                <div className={`text-[12px] font-bold ${i === 0 ? "" : "text-muted-foreground"}`}>Class {u.n}</div>
                {u.topic && <div className={`text-[11px] leading-tight mt-1 px-1.5 line-clamp-2 ${i === 0 ? "opacity-90" : "text-muted-foreground"}`}>{u.topic}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function NoNextClass() {
  return (
    <div className={card}>
      <h2 className="text-xl font-bold mb-2">📅 Your next class</h2>
      <p className="text-muted-foreground">No class is scheduled yet. Your next class will appear here as soon as it is added.</p>
    </div>
  );
}

/* ---------- Your learning path ---------- */
const ICONS = ["🔢", "➕", "➖", "✖️", "➗", "🎯", "🧮", "🍰"];

export function Roadmap({ modules }) {
  const finished = modules.filter((m) => m.done === m.total).length;
  const nowIdx = modules.findIndex((m) => m.done < m.total);
  const now = nowIdx === -1 ? null : modules[nowIdx];
  const after = nowIdx === -1 ? null : modules[nowIdx + 1];
  const cols = modules.length;
  const step = 80 / cols; // each node is one column wide
  const ring = {
    done: "bg-brand-green text-white",
    now: "bg-primary text-primary-foreground ring-4 ring-primary/25",
    next: "bg-secondary text-muted-foreground",
  };
  const stateOf = (i) => (modules[i].done === modules[i].total ? "done" : i === nowIdx ? "now" : "next");
  const cls = (m) => (m.total === 1 ? "class" : "classes");
  const sub = (m, st) =>
    st === "done" ? `${m.done} of ${m.total} ${cls(m)}` : st === "now" ? `${m.done} of ${m.total} ${cls(m)}` : m.done === 0 ? "Not started yet" : `${m.done} of ${m.total} ${cls(m)}`;

  const left0 = 100 / cols / 2; // centre of the first node (% of width)
  const span = 100 - left0 * 2;
  const greenEnd = nowIdx === -1 ? span : (nowIdx / (cols - 1)) * span;
  const partial = now ? (now.done / now.total) * (span / (cols - 1)) : 0;

  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <h2 className="text-xl font-bold mr-auto">🗺️ Your learning path</h2>
      </div>
      <p className="text-muted-foreground mb-5">
        {finished === cols
          ? "You have finished every module. Amazing work! 🎉"
          : `You have finished ${finished} of ${cols} modules. 🎉 Keep going, the next one is close.`}
      </p>
      <div className="relative">
        <div className="hidden md:block absolute top-[27px] h-1.5 rounded-full bg-secondary" style={{ left: `${left0}%`, width: `${span}%` }} />
        <div className="hidden md:block absolute top-[27px] h-1.5 rounded-full bg-brand-green" style={{ left: `${left0}%`, width: `${greenEnd}%` }} />
        {partial > 0 && (
          <div className="hidden md:block absolute top-[27px] h-1.5 bg-primary" style={{ left: `${left0 + greenEnd}%`, width: `${partial}%` }} />
        )}
        <div className="relative grid grid-cols-1 md:grid-cols-[repeat(var(--cols),minmax(0,1fr))] gap-4 md:gap-2" style={{ "--cols": cols }}>
          {modules.map((m, i) => {
            const st = stateOf(i);
            return (
              <div key={m.name} className="flex md:flex-col items-center gap-3 md:gap-0 text-left md:text-center">
                <div className={`w-14 h-14 shrink-0 rounded-full grid place-items-center text-2xl font-bold ${ring[st]}`}>
                  {st === "done" ? "✓" : ICONS[i % ICONS.length]}
                </div>
                <div className="flex flex-col md:items-center">
                  {st === "now" && (
                    <span className="md:mt-2 mb-1 md:mb-0 self-start md:self-auto whitespace-nowrap text-[11.5px] font-bold px-2 py-0.5 rounded-full bg-primary text-primary-foreground">📍 You are here</span>
                  )}
                  {m.num && <div className="md:mt-2 text-[11.5px] font-bold text-muted-foreground uppercase tracking-wide">{m.tag || `Module ${m.num}`}</div>}
                  <div className={`${m.num ? "" : "md:mt-2"} font-bold leading-tight text-[15px]`}>{m.name}</div>
                  <div className="text-[12.5px] text-muted-foreground mt-0.5">{sub(m, st)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
      {now && (
        <div className="mt-5 rounded-2xl bg-highlight/60 p-4 flex flex-wrap items-center gap-3">
          <span className="text-3xl">🏁</span>
          <p className="font-bold flex-1 min-w-[220px]">
            {now.total - now.done} more class{now.total - now.done === 1 ? "" : "es"} to finish {now.name}
            {after ? `, then ${after.name} begins.` : "."}
          </p>
        </div>
      )}
      {now?.topics?.length > 0 && (
        <div className="mt-4">
          <p className="text-sm font-bold mb-2">In {now.name} you learn</p>
          <div className="flex flex-wrap gap-2">
            {now.topics.map((t) => (
              <span key={t} className="text-[13px] font-bold px-3 py-1 rounded-full bg-secondary text-navy">{t}</span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- How you are growing ---------- */
export function Growth({ g }) {
  const pts = g.scores;
  const n = pts.length;
  const X0 = 80;
  const X1 = g.hasNext ? 400 : 440;
  const xs = (i) => (n === 1 ? (X0 + X1) / 2 : X0 + (i * (X1 - X0)) / (n - 1));
  const ys = (v) => 150 - ((Math.max(40, Math.min(100, v)) - 40) / 60) * 120;
  const line = pts.map((p, i) => `${xs(i)},${ys(p.percent)}`).join(" ");
  const first = pts[0].percent;
  const last = pts[n - 1].percent;
  const diff = last - first;
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <h2 className="text-xl font-bold mr-auto">📈 How you are growing</h2>
        <Sample />
      </div>
      <div className="grid gap-6 md:grid-cols-[1.3fr_1fr] items-start">
        <div>
          <p className="font-bold mb-1">Module quiz scores</p>
          <svg viewBox="0 0 520 190" className="w-full" role="img" aria-label="Module quiz scores">
            {[0, 1, 2, 3].map((i) => (
              <line key={i} x1="30" x2="500" y1={30 + i * 40} y2={30 + i * 40} stroke="hsl(229 30% 90%)" strokeDasharray="4 4" />
            ))}
            <polygon points={`${xs(0)},150 ${line} ${xs(n - 1)},150`} fill="hsl(23 78% 53% / 0.12)" />
            <polyline points={line} fill="none" stroke="hsl(23 78% 53%)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            {g.hasNext && (
              <>
                <line x1={xs(n - 1)} y1={ys(last)} x2="470" y2={ys(last) - 14} stroke="hsl(23 78% 53%)" strokeWidth="3" strokeDasharray="5 6" strokeLinecap="round" />
                <circle cx="470" cy={ys(last) - 14} r="7" fill="white" stroke="hsl(23 78% 53%)" strokeWidth="3" strokeDasharray="3 3" />
                <text x="470" y={ys(last) + 12} textAnchor="middle" fontSize="12" fontWeight="700" fill="hsl(229 20% 45%)">Next</text>
              </>
            )}
            {pts.map((p, i) => (
              <g key={p.name}>
                <circle cx={xs(i)} cy={ys(p.percent)} r="9" fill="white" stroke="hsl(23 78% 53%)" strokeWidth="4" />
                <text x={xs(i)} y={ys(p.percent) - 17} textAnchor="middle" fontSize="16" fontWeight="700" fill="hsl(229 39% 18%)">{p.percent}%</text>
                <text x={xs(i)} y="176" textAnchor="middle" fontSize="12" fontWeight="700" fill="hsl(229 20% 45%)">{p.name}</text>
              </g>
            ))}
          </svg>
          {n > 1 && diff > 0 && (
            <p className="text-sm mt-1"><b className="text-brand-green">+{diff} points</b> since your first module. Great progress! 🚀</p>
          )}
        </div>
        {g.note && (
          <div className="rounded-2xl bg-highlight/50 p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="w-10 h-10 rounded-full bg-white grid place-items-center text-xl">👩‍🏫</span>
              <div>
                <div className="font-bold leading-tight">Trainer's note</div>
                {g.note.after && <div className="text-[12.5px] text-muted-foreground">After {g.note.after}</div>}
              </div>
            </div>
            <p className="text-[15px] leading-snug">“{g.note.text}”</p>
            {g.note.focus && (
              <div className="mt-3 pt-3 border-t-2 border-white/80 text-sm"><b>Focus this week:</b> {g.note.focus}</div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- Your badges ---------- */
export function Badges({ list, held, total }) {
  const earned = list.filter((b) => b.on).length;
  return (
    <div className={card}>
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <h2 className="text-xl font-bold mr-auto">🏅 Your badges</h2>
      </div>
      <p className="text-muted-foreground mb-4">{earned} of {list.length} badges earned. Collect them all!</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {list.map((b) => (
          <div key={b.name} className={`rounded-2xl p-4 text-center border-2 ${b.on ? "border-highlight bg-highlight/40" : "border-border bg-secondary/60"}`}>
            <div className={`text-4xl ${b.on ? "" : "grayscale opacity-40"}`}>{b.icon}</div>
            <div className={`font-bold mt-1 ${b.on ? "" : "text-muted-foreground"}`}>{b.name}</div>
            <div className="text-[12.5px] text-muted-foreground leading-tight mt-0.5">{b.desc}</div>
            {!b.on && <div className="text-[11.5px] font-bold text-muted-foreground mt-1.5">🔒 Locked</div>}
          </div>
        ))}
      </div>
      <div className="mt-4">
        <div className="flex justify-between text-sm font-bold mb-1">
          <span>🎓 Finish the course</span>
          <span>{held} of {total} classes</span>
        </div>
        <div className="h-2.5 rounded-full bg-secondary overflow-hidden">
          <div className="h-full rounded-full bg-primary" style={{ width: `${Math.min(100, total ? (held / total) * 100 : 0)}%` }} />
        </div>
      </div>
    </div>
  );
}