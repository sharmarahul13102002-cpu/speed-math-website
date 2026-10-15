import { useEffect } from "react";
import { X } from "lucide-react";

export default function FullscreenGame({ game, badge, onExit, children, flush }) {
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = prev; };
  }, []);
  return (
    <div className="fixed inset-0 z-50 bg-background flex flex-col">
      <div className="flex items-center justify-between gap-3 px-5 py-3 bg-card border-b border-border shadow-sm">
        <button onClick={onExit} className="flex items-center gap-1 font-bold text-primary"><X className="w-5 h-5" /> Exit</button>
        <h1 className="text-lg md:text-xl font-bold">{game.icon} {game.title}</h1>
        <span className="font-bold text-sm px-3 py-1 rounded-full bg-secondary">{badge}</span>
      </div>
      <div className={`flex-1 min-h-0 flex items-center justify-center ${flush ? "" : "p-5 overflow-auto"}`}>
        {flush ? children : <div className="w-full max-w-[760px] bg-card rounded-[22px] p-7 shadow-[0_6px_24px_#1c234018] text-center flex flex-col items-center">{children}</div>}
      </div>
    </div>
  );
}