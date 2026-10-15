import { Link } from "react-router-dom";
import Btn from "@/components/site/Btn";
import { FREE_PLAYS } from "@/lib/games";

// Rises from the bottom when the free plays of a game are finished.
export default function UpgradeSheet({ open, gameTitle, onClose }) {
  return (
    <>
      <div onClick={onClose} className={`fixed inset-0 z-[60] bg-[hsl(229_39%_18%/0.5)] transition-opacity duration-700 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Free plays finished"
        aria-hidden={!open}
        style={{ visibility: open ? "visible" : "hidden", transition: `transform 900ms cubic-bezier(.22,.9,.3,1), visibility 0s linear ${open ? "0ms" : "900ms"}` }}
        className={`fixed inset-x-0 bottom-0 z-[70] mx-auto w-[min(480px,100vw)] max-h-[100dvh] overflow-y-auto rounded-t-[28px] bg-card px-7 pt-3.5 pb-7 text-center shadow-[0_-16px_50px_rgba(0,0,0,.25)] ${open ? "translate-y-0" : "translate-y-[110%]"}`}
      >
        <div className="w-[46px] h-[5px] rounded-full bg-border mx-auto mb-4" />
        <div className="text-[52px] leading-none">🎉</div>
        <h2 className="text-2xl font-bold mt-2 mb-2">Wow, {FREE_PLAYS} free plays done!</h2>
        <p className="text-muted-foreground leading-relaxed mb-4">
          You've used all {FREE_PLAYS} free plays of <b className="text-foreground">{gameTitle}</b>. You're getting faster with every round, so don't stop now!
        </p>
        <div className="flex gap-[7px] justify-center mb-4">
          {Array.from({ length: FREE_PLAYS }).map((_, i) => <i key={i} className="w-[30px] h-[9px] rounded-full bg-primary" />)}
        </div>
        <div className="bg-secondary rounded-2xl px-3.5 py-3 text-left text-[14.5px] leading-[1.8] mb-5">
          ✅ Unlimited plays in every game<br />
          ✅ Learn tricks to calculate faster<br />
          ✅ Live classes with Bhanzu trainers
        </div>
        <Btn as={Link} to="/enroll" variant="orange" onClick={onClose} className="w-full">Enroll now</Btn>
        <button type="button" onClick={onClose} className="block mx-auto mt-3.5 text-sm font-bold text-muted-foreground">Maybe later</button>
      </div>
    </>
  );
}
