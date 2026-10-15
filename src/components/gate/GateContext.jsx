import { createContext, Fragment, useCallback, useContext, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { GAMES, FREE_PLAYS } from "@/lib/games";
import { fetchPlays, loadLead, logPlay, registerLead, saveLead, syncLocalPlays, wakeServer } from "@/lib/gameLead";
import SignInSheet from "./SignInSheet";
import UpgradeSheet from "./UpgradeSheet";

const Ctx = createContext(null);

// If something is not wrapped by the provider, the game simply behaves as it did before.
const FALLBACK = { lead: null, version: 0, beforePlay: () => true, checkExhausted() {}, requireSignin() {} };
export const useGate = () => useContext(Ctx) || FALLBACK;

const gameIdFromPath = (p) => (p.match(/^\/games\/([^/]+)/) || [])[1];

export function GateProvider({ children }) {
  const [lead, setLead] = useState(loadLead);
  const [ready, setReady] = useState(() => !loadLead()); // wait a moment for the server count only if already signed in
  const [version, setVersion] = useState(0);
  const [signinOpen, setSigninOpen] = useState(false);
  const [upgrade, setUpgrade] = useState({ open: false, game: null });
  const leadRef = useRef(lead);
  const plays = useRef({});
  const navigate = useNavigate();
  const { pathname } = useLocation();

  useEffect(() => { leadRef.current = lead; }, [lead]);

  // On site open: wake the server, and refresh the play counts of a returning person.
  useEffect(() => {
    wakeServer();
    const saved = loadLead();
    if (!saved) return;
    let finished = false;
    const finish = () => { if (!finished) { finished = true; setReady(true); } };
    const timer = setTimeout(finish, 2500); // never keep the site blank for long
    fetchPlays(saved.leadId)
      .then((r) => { plays.current = r.plays || {}; syncLocalPlays(plays.current); })
      .catch((e) => { if (e.status === 404) { saveLead(null); setLead(null); } })
      .finally(() => { clearTimeout(timer); finish(); });
    return () => clearTimeout(timer);
  }, []);

  // The sign-in sheet belongs to game pages only.
  useEffect(() => { if (!gameIdFromPath(pathname)) setSigninOpen(false); }, [pathname]);

  const requireSignin = useCallback(() => { if (!leadRef.current) setSigninOpen(true); }, []);

  // Called when a person presses Start / Play again. Returns false when the play must not happen.
  const beforePlay = useCallback((gameId, enrolled) => {
    const l = leadRef.current;
    if (!l) { setSigninOpen(true); return false; }
    const used = plays.current[gameId] || 0;
    if (!enrolled && used >= FREE_PLAYS) { setUpgrade({ open: true, game: gameId }); return false; }
    plays.current = { ...plays.current, [gameId]: used + 1 };
    logPlay(l.leadId, gameId)
      .then((r) => {
        if (r.plays) plays.current = r.plays;
        if (r.allowed === false && !enrolled) setUpgrade({ open: true, game: gameId });
      })
      .catch(() => {}); // a network hiccup should never stop a child from playing
    return true;
  }, []);

  // Called when a game page opens (or the person comes back from a game).
  const checkExhausted = useCallback((gameId) => {
    if (leadRef.current && (plays.current[gameId] || 0) >= FREE_PLAYS) setUpgrade({ open: true, game: gameId });
  }, []);

  const signIn = async (form) => {
    const r = await registerLead(form);
    const next = { leadId: r.leadId, name: r.name, email: r.email, mobile: r.mobile };
    saveLead(next);
    plays.current = r.plays || {};
    syncLocalPlays(plays.current);
    leadRef.current = next;
    setLead(next);
    setSigninOpen(false);
    setVersion((n) => n + 1); // reload the game page so it reads the fresh counts
  };

  if (!ready) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-background">
        <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const currentId = gameIdFromPath(pathname);
  const titleOf = (id) => GAMES.find((g) => g.id === id)?.title;

  return (
    <Ctx.Provider value={{ lead, version, beforePlay, checkExhausted, requireSignin }}>
      {children}
      <SignInSheet open={signinOpen} gameTitle={titleOf(currentId)} onSubmit={signIn} onBack={() => { setSigninOpen(false); navigate("/games"); }} />
      <UpgradeSheet open={upgrade.open} gameTitle={titleOf(upgrade.game)} onClose={() => setUpgrade((u) => ({ ...u, open: false }))} />
    </Ctx.Provider>
  );
}

// Wrap a game page with this. If the person has not signed in yet, the sign-in sheet slides down.
export function GameGate({ children }) {
  const { lead, requireSignin, version } = useGate();
  useEffect(() => { if (!lead) requireSignin(); }, [lead, requireSignin]);
  return <Fragment key={version}>{children}</Fragment>;
}
