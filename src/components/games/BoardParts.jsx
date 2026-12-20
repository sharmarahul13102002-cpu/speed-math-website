import { GROUPS, MEDALS, avatarColor } from "@/lib/leaderboard";

// Small pieces shared by the side panel, the champions page and the score popup (dark theme).

export const Avatar = ({ name, size = 40 }) => (
  <span
    className="rounded-full grid place-items-center font-bold text-white shrink-0"
    style={{ width: size, height: size, background: avatarColor(name), fontSize: Math.round(size * 0.42) }}
  >
    {(name || "?").charAt(0).toUpperCase()}
  </span>
);

export const BadgeCircle = ({ b, size = 56 }) => (
  <div className="flex flex-col items-center text-center w-[80px]" title={`${b.title}: ${b.desc}`}>
    <span
      className={`rounded-full grid place-items-center ${b.earned ? "bg-gradient-to-br from-[#FFD166] to-[#F0A93B] shadow-[0_0_12px_rgba(255,209,102,.45)]" : "bg-[#2b2b57] grayscale opacity-50"}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
    >
      {b.icon}
    </span>
    <span className={`mt-1.5 text-[11.5px] leading-tight font-bold ${b.earned ? "text-white" : "text-[#9fa8ff]"}`}>{b.title}</span>
  </div>
);

export const GroupChips = ({ group, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {GROUPS.map((g) => (
      <button
        key={g}
        type="button"
        onClick={() => onChange(g)}
        className={`px-3.5 py-1 rounded-full text-[12.5px] font-bold border transition ${group === g ? "bg-[#a78bfa] border-[#a78bfa] text-[#12122b]" : "border-[#2b2b57] text-[#9fa8ff] hover:border-[#a78bfa]"}`}
      >
        Class {g}
      </button>
    ))}
  </div>
);

// Top 3 as thin standing bars: 2nd on the left, 1st in the middle, 3rd on the right.
// The bar height follows the points (the 1st place bar is the tallest).
export function Podium({ top, maxBar = 170 }) {
  const first = top[0];
  if (!first) return null;
  const order = [top[1], top[0], top[2]];
  const MEDAL = { 1: MEDALS[0], 2: MEDALS[1], 3: MEDALS[2] };
  return (
    <div className="flex items-end justify-around rounded-[22px] border border-[#2b2b57] bg-gradient-to-b from-[#1d1d42] to-[#171738] px-2 pt-5 pb-1">
      {order.map((p, i) => {
        if (!p) return <div key={`e${i}`} className="w-[30%]" />;
        const color = p.rank === 1 ? "#ffd166" : p.me ? "#a78bfa" : "#7dd3fc";
        const h = Math.max(36, Math.round((p.points / Math.max(first.points, 1)) * maxBar));
        return (
          <div key={p.rank + p.name} className="w-[30%] flex flex-col items-center min-w-0">
            <span className={p.me ? "rounded-full shadow-[0_0_14px_#a78bfa]" : ""}>
              <Avatar name={p.name} size={p.rank === 1 ? 62 : 52} />
            </span>
            <div className={`mt-1.5 text-[13px] font-bold truncate max-w-full ${p.me ? "text-[#c4b5fd]" : "text-white"}`}>{p.name}{p.me ? " (you)" : ""}</div>
            <div className="text-[14px] font-extrabold mt-0.5 mb-2" style={{ color }}>{p.points} <small className="text-[10px] text-[#9fa8ff]">XP</small></div>
            <div className="w-4 rounded-t-full" style={{ height: h, background: `linear-gradient(rgba(255,255,255,.05), ${color})`, boxShadow: `0 0 10px ${color}66` }} />
            <div className="text-2xl my-1.5">{MEDAL[p.rank]}</div>
          </div>
        );
      })}
    </div>
  );
}

// One dark row for ranks 4 and below
export const RankRow = ({ r }) => (
  <li className={`flex items-center gap-3 rounded-2xl border px-3.5 py-2 ${r.me ? "border-[#a78bfa] bg-gradient-to-r from-[#3b1d7a] to-[#1d1d42] shadow-[0_0_14px_rgba(167,139,250,.4)]" : "border-[#2b2b57] bg-[#1d1d42]"}`}>
    <span className="w-5 text-center font-extrabold text-[#ffd166]">{r.rank}</span>
    <Avatar name={r.name} size={30} />
    <span className="font-semibold text-white mr-auto truncate">{r.name}{r.me ? " (you)" : ""}</span>
    <span className="font-extrabold text-[#7dd3fc]">{r.points} <small className="text-[10px] text-[#9fa8ff]">XP</small></span>
  </li>
);

// "You are #2 · only 46 XP to reach #1"
export const YouStrip = ({ me, top, signedIn }) => {
  let text;
  if (!signedIn) text = "Start any game to join the board.";
  else if (!me) text = "You are not on this board yet. Finish a game this week to join.";
  else if (me.rank === 1) text = `You are #1 this week with ${me.points} XP 🏆`;
  else {
    const gap = top?.[0] ? top[0].points - me.points : 0;
    text = `You are #${me.rank} · ${gap > 0 ? `only ${gap} XP to reach #1 🚀` : `${me.points} XP this week`}`;
  }
  return <div className="rounded-2xl border border-[#a78bfa] bg-gradient-to-r from-[#3b1d7a] to-[#1d1d42] px-4 py-2.5 text-center text-[13.5px] font-semibold text-white">{text}</div>;
};
