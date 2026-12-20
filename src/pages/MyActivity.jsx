import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHero from "@/components/site/PageHero";
import Btn from "@/components/site/Btn";
import { card } from "@/components/site/ModCard";
import WorksheetsCard from "@/components/activity/Worksheets";
import ParentDashboard from "@/components/activity/ParentDashboard";
import { StreakCard, CertificatesCard } from "@/components/activity/StreakCard";
import { NextClass, NoNextClass, Roadmap, Badges, Growth } from "@/components/activity/DashboardCards";
import OtpSheet from "@/components/activity/OtpSheet";
import ProgressReportCard from "@/components/activity/ProgressReport";
import { GAMES, FREE_PLAYS } from "@/lib/games";
import { fetchActivity, friendlyError, loadStudent, saveStudent, signOutServer } from "@/lib/studentApi";

const gameTitle = (id) => GAMES.find((g) => g.id === id)?.title || id;
const gameIcon = (id) => GAMES.find((g) => g.id === id)?.icon || "🎮";

const fmtDate = (d) => {
  const x = new Date(d);
  return Number.isNaN(x.getTime()) ? "" : x.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
};

const Bar = ({ percent, color = "bg-primary" }) => (
  <div className="h-2.5 flex-1 rounded-full bg-secondary overflow-hidden">
    <div className={`h-full rounded-full ${color}`} style={{ width: `${Math.max(0, Math.min(100, percent))}%` }} />
  </div>
);

const Sample = () => (
  <span className="text-[12px] font-bold px-2.5 py-0.5 rounded-full bg-highlight text-navy">Sample data</span>
);

const Empty = ({ text, children }) => (
  <div className="text-center py-5">
    <p className="text-muted-foreground mb-3">{text}</p>
    {children}
  </div>
);

// The line at the top: what this student has done so far
function Journey({ a }) {
  const stops = [
    { label: "Signed up", done: true },
    { label: "Enrolled", done: !!a.plan },
    { label: "Classes", done: !!a.plan && !!a.classes },
  ];
  return (
    <div className={`${card} flex items-start`}>
      {stops.map((s, i) => (
        <div key={s.label} className="flex-1 flex flex-col items-center text-center relative">
          {i > 0 && (
            <span className={`absolute top-[15px] right-1/2 w-full h-1 -z-0 ${s.done && stops[i - 1].done ? "bg-brand-green" : "bg-secondary"}`} />
          )}
          <span className={`relative z-10 w-8 h-8 rounded-full grid place-items-center font-bold text-sm ${s.done ? "bg-brand-green text-white" : "bg-secondary text-muted-foreground"}`}>
            {s.done ? "✓" : i + 1}
          </span>
          <span className={`mt-2 text-[13px] leading-tight font-bold ${s.done ? "text-foreground" : "text-muted-foreground"}`}>{s.label}</span>
        </div>
      ))}
    </div>
  );
}

const dayName = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { weekday: "long" }) : "–");
const dayDate = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "To be scheduled");

const STATUS = {
  present: { label: "Present", row: "bg-brand-green/10", pill: "bg-brand-green text-white", mark: "✓" },
  absent: { label: "Absent", row: "bg-destructive/10", pill: "bg-destructive text-white", mark: "✗" },
  upcoming: { label: "Upcoming", row: "", pill: "bg-secondary text-muted-foreground", mark: "–" },
};

function ClassesCard({ c }) {
  const rows = c.sessions || [];
  const upcoming = c.totalSessions - c.heldSessions;
  const missed = c.heldSessions - c.attended;
  const modLabel = (num) => {
    const m = c.modules?.find((x) => x.num === num);
    return m ? `${m.tag || `Module ${m.num}`} · ${m.name}` : "";
  };
  return (
    <div className={`${card} md:col-span-2`}>
      <div className="flex flex-wrap items-center gap-2 mb-1">
        <h2 className="text-xl font-bold mr-auto">🎓 Your classes</h2>
        {c.sample && <Sample />}
      </div>
      {c.program && (
        <p className="text-sm text-muted-foreground">
          Grade {c.program.group} · {c.program.stage} ({c.program.levels}) · {c.totalSessions} classes
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-[auto_1fr] items-center mt-3">
        <div>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-bold text-navy">{c.attendancePercent}%</span>
            <span className="text-muted-foreground font-medium">attendance</span>
          </div>
          <p className="text-sm text-muted-foreground mt-1">Attended {c.attended} of {c.heldSessions} classes held.</p>
        </div>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-brand-green/10 py-2.5">
            <div className="text-2xl font-bold text-brand-green">{c.attended}</div>
            <div className="text-[12.5px] font-bold text-muted-foreground">Present</div>
          </div>
          <div className="rounded-xl bg-destructive/10 py-2.5">
            <div className="text-2xl font-bold text-destructive">{missed}</div>
            <div className="text-[12.5px] font-bold text-muted-foreground">Absent</div>
          </div>
          <div className="rounded-xl bg-secondary py-2.5">
            <div className="text-2xl font-bold text-navy">{upcoming}</div>
            <div className="text-[12.5px] font-bold text-muted-foreground">Upcoming</div>
          </div>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="mt-6">
          <h3 className="text-base font-bold mb-2">Class by class</h3>
          <div className="rounded-xl border-2 border-border overflow-hidden">
            <div className="grid grid-cols-[40px_1fr_92px] md:grid-cols-[56px_112px_90px_1fr_118px_104px] gap-x-3 px-4 py-2.5 bg-secondary text-[12.5px] font-bold text-muted-foreground">
              <span>Class</span>
              <span>Date</span>
              <span className="hidden md:block">Day</span>
              <span className="hidden md:block">What you learn</span>
              <span className="hidden md:block">Recording</span>
              <span className="text-right">Status</span>
            </div>
            <div className="max-h-[440px] overflow-y-auto">
              {rows.map((r, i) => {
                const st = STATUS[r.status];
                const newModule = r.module !== rows[i - 1]?.module;
                return (
                  <div key={r.n}>
                    {newModule && r.module && (
                      <div className="sticky top-0 z-10 px-4 py-1.5 bg-highlight/70 text-[12.5px] font-bold text-navy border-t border-border">
                        {modLabel(r.module)}
                      </div>
                    )}
                    <div className={`grid grid-cols-[40px_1fr_92px] md:grid-cols-[56px_112px_90px_1fr_118px_104px] gap-x-3 gap-y-0.5 px-4 py-2.5 items-center text-sm border-t border-border first:border-t-0 ${st.row} ${r.status === "upcoming" ? "text-muted-foreground" : ""}`}>
                      <span className="font-bold">#{r.n}</span>
                      <span className="font-bold md:font-bold">
                        {dayDate(r.date)}
                        <span className="md:hidden block font-normal text-[12.5px] text-muted-foreground">{dayName(r.date)}</span>
                      </span>
                      <span className="hidden md:block">{dayName(r.date)}</span>
                      <span className="hidden md:flex items-center gap-2 min-w-0">
                        <span className="truncate" title={r.topic}>{r.topic}</span>
                      </span>
                      <span className="hidden md:block">
                        {r.recordingUrl ? (
                          <a href={r.recordingUrl} target="_blank" rel="noreferrer" className="text-[12.5px] font-bold text-primary underline">▶ Watch</a>
                        ) : r.recordingLocked ? (
                          <a href="/games" className="text-[12.5px] font-bold text-primary underline">🔒 Play a game to unlock</a>
                        ) : (
                          <span className="text-[12.5px] text-muted-foreground">{r.status === "upcoming" ? "–" : "Not added yet"}</span>
                        )}
                      </span>
                      <span className="text-right row-span-1">
                        <span className={`inline-flex items-center gap-1 text-[12.5px] font-bold px-2.5 py-0.5 rounded-full ${st.pill}`}>{st.mark} {st.label}</span>
                        {r.markedAt && <span className="block text-[11.5px] text-muted-foreground mt-0.5">at {r.markedAt}{r.minutes ? ` · ${r.minutes} min` : ""}</span>}
                        {r.tooShort && <span className="block text-[11.5px] text-rose-600 font-bold mt-0.5">Stayed {r.minutes} of {r.needMinutes} min needed</span>}
                      </span>
                      <span className="md:hidden col-start-2 col-span-2 text-[13px] leading-snug">
                        {r.topic}
                        {r.recordingUrl && <a href={r.recordingUrl} className="ml-2 font-bold text-primary underline">▶ Watch</a>}
                        {r.recordingLocked && <a href="/games" className="ml-2 font-bold text-primary underline">🔒 Play a game to unlock</a>}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function GamesCard({ g }) {
  return (
    <div className={card}>
      <h2 className="text-xl font-bold mb-2">🎮 Your games</h2>
      {!g ? (
        <p className="text-muted-foreground">No games played yet.</p>
      ) : (
        <>
          <div className="flex items-baseline gap-2">
            <span className="text-4xl font-bold text-primary">{g.totalPlays}</span>
            <span className="text-muted-foreground font-medium">{g.totalPlays === 1 ? "play" : "plays"} in total</span>
          </div>
          {g.lastPlayedAt && <p className="text-sm text-muted-foreground">Last played on {fmtDate(g.lastPlayedAt)}</p>}
          <div className="mt-3 space-y-2.5">
            {g.list.map((x) => (
              <div key={x.gameId} className="grid grid-cols-[1fr_auto] gap-x-3 items-center">
                <span className="text-sm font-bold col-span-2 mb-1 flex justify-between">
                  <span>{gameIcon(x.gameId)} {gameTitle(x.gameId)}</span>
                  <span>{x.plays} {x.plays === 1 ? "play" : "plays"}</span>
                </span>
                <Bar percent={(x.plays / g.freePlays) * 100} />
                <span />
              </div>
            ))}
          </div>
          <p className="text-[12.5px] text-muted-foreground mt-3">Each game has {g.freePlays || FREE_PLAYS} free plays. Enrolled students get unlimited plays.</p>
        </>
      )}
    </div>
  );
}

function PlanCard({ p }) {
  return (
    <div className={card}>
      <h2 className="text-xl font-bold mb-2">⭐ Your plan</h2>
      {!p ? (
        <Empty text="You are not enrolled yet.">
          <Btn as={Link} variant="orange" to="/enroll">Enroll now</Btn>
        </Empty>
      ) : (
        <>
          <span className="inline-block text-sm font-bold px-3 py-1 rounded-full bg-primary text-primary-foreground">{p.label}</span>
          <p className="text-2xl font-bold mt-2">₹{Number(p.pricePerMonth).toLocaleString("en-IN")}<span className="text-base text-muted-foreground font-medium"> / month</span></p>
          <p className="text-sm text-muted-foreground mt-1">Class group {p.classGroup} · enrolled on {fmtDate(p.enrolledAt)}</p>
        </>
      )}
    </div>
  );
}

export default function MyActivity() {
  const nav = useNavigate();
  const [student, setStudent] = useState(() => loadStudent());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!!loadStudent());
  const [error, setError] = useState("");

  const load = useCallback(async (s, silent = false) => {
    if (!silent) setLoading(true);
    setError("");
    try {
      const d = await fetchActivity(s.token);
      setData(d);
      // keep the "Student Dashboard" button in sync with the real enrollment
      const enrolled = !!d.enrolled;
      if (!!s.enrolled !== enrolled) {
        const next = { ...s, enrolled };
        saveStudent(next);
        setStudent(next);
      }
    } catch (x) {
      if (x.status === 401) {
        saveStudent(null);
        setStudent(null);
        setData(null);
      } else {
        if (!silent) setError(friendlyError(x));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (student) load(student);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the page fresh: reload quietly every minute (class state, minutes, recordings)
  useEffect(() => {
    if (!student?.token) return undefined;
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load(student, true);
    }, 60000);
    return () => clearInterval(t);
  }, [student, load]);

  const onVerified = async (r) => {
    const s = { token: r.token, name: r.name, email: r.email, enrolled: !!r.enrolled };
    saveStudent(s);
    setStudent(s);
    await load(s);
  };

  const signOut = async () => {
    const t = student?.token;
    saveStudent(null);
    setStudent(null);
    setData(null);
    if (t) signOutServer(t);
  };

  // Not signed in: the code popup slides down over the page
  if (!student) {
    return (
      <>
        <PageHero title="Student Dashboard" text="See everything you have done with Bhanzu: games, level test, plan and classes." />
        <section className="py-12 max-w-[1060px] mx-auto px-5 text-center">
          <p className="text-muted-foreground">Please verify your e-mail to open your page.</p>
        </section>
        <OtpSheet open onVerified={onVerified} onBack={() => nav("/")} />
      </>
    );
  }

  const first = (data?.name || student.name || "").trim().split(/\s+/)[0] || "there";

  return (
    <>
      <PageHero
        title={data?.parent ? `Hi ${first}, your child's progress` : data && !data.enrolled ? `Hi ${first}` : `Hi ${first}, here is everything you have done`}
        text={!data ? "Loading your activity…" : data.parent ? "Parent Dashboard: attendance, progress and certificates." : !data.enrolled ? "Welcome to your Student Dashboard." : data.firstSeenAt ? `With Bhanzu since ${fmtDate(data.firstSeenAt)}.` : ""}
      >
        <Btn variant="white" onClick={signOut}>Sign out</Btn>
      </PageHero>

      <section className="py-10 max-w-[1060px] mx-auto px-5">
        {loading && !data && <p className="text-center text-muted-foreground">Loading your activity…</p>}

        {error && (
          <div className="text-center">
            <p className="text-destructive mb-3">{error}</p>
            <Btn variant="orange" onClick={() => load(student)}>Try again</Btn>
          </div>
        )}

        {data?.parent && <ParentDashboard kids={data.children} />}

        {data && !data.enrolled && !data.parent && (
          <div className={`${card} max-w-[560px] mx-auto text-center py-10`}>
            <div className="text-5xl mb-3">🎓</div>
            <h2 className="text-2xl font-bold mb-2">You are not enrolled yet</h2>
            <p className="text-muted-foreground mb-5">
              The Student Dashboard shows classes, attendance and module progress for students enrolled in our program. Enroll now to get started.
            </p>
            <Btn as={Link} variant="orange" to="/enroll">Enroll now</Btn>
          </div>
        )}

        {data && data.enrolled && (
          <div className="space-y-5">
            <Journey a={data} />
            {data.classes && (data.classes.nextClass ? <NextClass n={data.classes.nextClass} token={student.token} onChange={() => load(student, true)} /> : <NoNextClass />)}
            {!data.classes && (
              <div className={card}>
                <h2 className="text-xl font-bold mb-2">🗺️ Your class plan</h2>
                <p className="text-muted-foreground">Your class plan is being prepared. It will show up here soon.</p>
              </div>
            )}
            {data.classes && <WorksheetsCard token={student.token} onChange={() => load(student, true)} />}
            {data.classes && <Roadmap modules={data.classes.modules} />}
            {data.classes && <ClassesCard c={data.classes} />}
            {data.classes?.growth && <Growth g={data.classes.growth} />}
            {data.streak && <StreakCard s={data.streak} />}
            {data.classes?.badges && <Badges list={data.classes.badges} held={data.classes.heldSessions} total={data.classes.totalSessions} />}
            {data.classes && <CertificatesCard list={data.certificates} />}
            {data.child && (
              <div className="pt-2">
                <h2 className="text-2xl font-bold mb-3">👨‍👩‍👧 For parents</h2>
                <ParentDashboard kids={[data.child]} />
              </div>
            )}
            <div className="grid gap-5 md:grid-cols-2">
                            {data.games && <GamesCard g={data.games} />}
              <PlanCard p={data.plan} />
              <ProgressReportCard data={data} card={card} />
            </div>
          </div>
        )}
      </section>
    </>
  );
}