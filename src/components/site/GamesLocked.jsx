import { Lock } from "lucide-react";

const games = ["Number Bonds Blitz", "Zig-Zag Sprint", "Flash Anzan Arena"];

export default function GamesLocked({ compact = false }) {
  return (
    <div className={compact ? "" : "py-24 max-w-6xl mx-auto px-5"}>
      {!compact && <><p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Games</p><h2 className="mt-3 text-4xl md:text-5xl font-bold mb-10">Puzzle games, coming soon.</h2></>}
      <div className="grid md:grid-cols-3 gap-4">
        {games.map((g) => (
          <div key={g} className="relative rounded-2xl border bg-gradient-to-br from-secondary to-card p-6 h-36 overflow-hidden">
            <div className="blur-[3px] select-none"><div className="font-semibold">{g}</div><div className="mt-2 font-mono text-2xl text-muted-foreground">47 + 38 = ?</div></div>
            <div className="absolute inset-0 flex items-center justify-center gap-2 bg-background/40 text-sm font-medium"><Lock className="w-4 h-4" /> Locked</div>
          </div>
        ))}
      </div>
    </div>
  );
}