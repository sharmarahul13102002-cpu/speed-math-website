import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import PageHero from "@/components/site/PageHero";
import Btn from "@/components/site/Btn";
import { card } from "@/components/site/ModCard";
import { GAMES, FREE_PLAYS } from "@/lib/games";
import useGameAccess from "@/hooks/useGameAccess";
import { useGate } from "@/components/gate/GateContext";
import FlashAnzan from "@/components/games/FlashAnzan";
import MemoryCascade from "@/components/games/MemoryCascade";
import Hangman from "@/components/games/Hangman";
import Hectoc from "@/components/games/Hectoc";
import KenKen from "@/components/games/KenKen";
import Sudoku from "@/components/games/Sudoku";
import Queens from "@/components/games/Queens";
import EmbeddedGame from "@/components/games/EmbeddedGame";
import FullscreenGame from "@/components/games/FullscreenGame";
import GameSettings from "@/components/games/GameSettings";
import { defaults } from "@/lib/gameSettings";
import ScorePopup from "@/components/games/ScorePopup";
import { submitScore } from "@/lib/gameLead";
import { parseRun } from "@/lib/leaderboard";

const COMPONENTS = { "flash-anzan": FlashAnzan, "memory-cascade": MemoryCascade, hangman: Hangman, hectoc: Hectoc, kenken: KenKen, sudoku: Sudoku, queens: Queens };
const EMBEDS = { nullify: "https://media.base44.com/files/public/6ac8787dc0810250c38b4d64/37fa248ba_nullify.html" };

export default function GamePlay() {
  const { id } = useParams();
  const game = GAMES.find((g) => g.id === id);
  const access = useGameAccess(id);
  const gate = useGate();
  // a child who signed in as "Enrolled" (enrollment number + parent email) plays without a limit
  const enrolled = gate.lead?.enrolled ? true : access.enrolled;
  const { left, recordPlay } = access;
  const [round, setRound] = useState(0);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(null);
  const [config, setConfig] = useState(() => defaults(id));
  useEffect(() => { if (round === 0 && enrolled === false) gate.checkExhausted(id); }, [round, enrolled]);
  if (!game) return <PageHero title="Game not found" text="Pick a game from the games page." />;
  const Game = COMPONENTS[id];
  const embed = EMBEDS[id];
  const locked = enrolled === false && left <= 0;
  const badge = enrolled ? "Unlimited plays" : `${left} of ${FREE_PLAYS} free plays left`;

  const start = () => { if (!gate.beforePlay(id, enrolled)) return; if (!enrolled) recordPlay(); setResult(null); setScore(null); setRound((r) => r + 1); };
  const exit = () => { setRound(0); setResult(null); setScore(null); };

  // A game finished: show its sentence, and send the raw result to the weekly leaderboard.
  const finish = (text) => {
    setResult(text);
    const run = parseRun(id, text, config);
    if (!gate.lead || !run) return;
    submitScore(gate.lead.leadId, id, run)
      .then((r) => { if (r?.saved) setScore(r); })
      .catch(() => {}); // the leaderboard must never get in the way of the game
  };

  if (round > 0) {
    return (
      <>
      <FullscreenGame game={game} badge={badge} onExit={exit} flush={!!embed}>
        {embed ? <EmbeddedGame src={embed} title={game.title} />
          : !result ? <Game key={round} config={config} onDone={finish} />
          : (
            <>
              <h2 className="text-2xl font-bold mb-1">Game over</h2>
              <p className="text-lg mb-5">{result}</p>
              <div className="flex gap-3">
                {!locked && <Btn variant="orange" onClick={start}>Play again</Btn>}
                <Btn variant="white" onClick={exit}>Change settings</Btn>
              </div>
            </>
          )}
      </FullscreenGame>
      {score && <ScorePopup score={score} lead={gate.lead} onClose={() => setScore(null)} />}
      </>
    );
  }

  return (
    <>
      <PageHero title={`${game.icon} ${game.title}`} text={game.desc} />
      <section className="py-10 mx-auto px-5 max-w-[760px]">
        <div className="flex justify-between items-center mb-4">
          <Link to="/games" className="font-bold text-primary">← All games</Link>
          <span className="font-bold text-sm px-3 py-1 rounded-full bg-secondary">{badge}</span>
        </div>
        <div className={`${card} p-7 text-center min-h-[320px] flex flex-col items-center justify-center`}>
          {enrolled === null ? <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
            : locked ? (
              <>
                <h2 className="text-2xl font-bold mb-2">🔒 You've used your free plays</h2>
                <p className="text-muted-foreground mb-5">Enroll in Speed Math to unlock unlimited plays of every game.</p>
                <Btn as={Link} to="/enroll" variant="orange">Enroll now</Btn>
              </>
            ) : (
              <>
                {!embed && <GameSettings id={id} value={config} onChange={setConfig} />}
                <Btn variant="orange" onClick={start}>Start game</Btn>
              </>
            )}
        </div>
      </section>
    </>
  );
}