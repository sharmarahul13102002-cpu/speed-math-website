import { Link } from "react-router-dom";
import PageHero from "@/components/site/PageHero";
import { card } from "@/components/site/ModCard";
import { GAMES, COMING_SOON, FREE_PLAYS } from "@/lib/games";
import useGameAccess from "@/hooks/useGameAccess";
import LeaderboardPanel from "@/components/games/LeaderboardPanel";
import { useGate } from "@/components/gate/GateContext";

export default function Games() {
  const access = useGameAccess();
  const gate = useGate();
  const enrolled = gate.lead?.enrolled ? true : access.enrolled;
  const { leftFor } = access;
  return (
    <>
      <PageHero title="Speed Math Games" text={`Practice games to build speed and accuracy. Every game has ${FREE_PLAYS} free plays. Enrolled students get unlimited plays, the weekly leaderboard and badges.`} />
      <section className="py-12 max-w-[1180px] mx-auto px-5 grid gap-6 items-start lg:grid-cols-[1fr_340px]">
        <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(240px,1fr))]">
          {GAMES.map((g) => {
            const left = leftFor(g.id);
            return (
              <Link key={g.id} to={`/games/${g.id}`} className={`${card} border-l-8 ${g.color} hover:-translate-y-1 transition-transform`}>
                <div className="text-4xl mb-2">{g.icon}</div>
                <h3 className="text-xl font-bold">{g.title}</h3>
                <p className="text-muted-foreground my-2">{g.desc}</p>
                <span className="inline-block text-sm font-bold px-3 py-1 rounded-full bg-secondary">{enrolled ? "Unlimited" : `${left} free plays left`}</span>
              </Link>
            );
          })}
          {COMING_SOON.map((g) => (
            <div key={g} className="bg-muted rounded-[22px] p-5 text-center flex flex-col justify-center">
              <h3 className="text-lg font-bold">🔒 {g}</h3><p>Coming soon.</p>
            </div>
          ))}
        </div>
        <LeaderboardPanel />
      </section>
    </>
  );
}
