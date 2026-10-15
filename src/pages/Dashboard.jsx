import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Video, Lock } from "lucide-react";
import DashHeader from "@/components/dashboard/DashHeader";
import ItemList from "@/components/dashboard/ItemList";
import ProgressChart from "@/components/dashboard/ProgressChart";
import GamesLocked from "@/components/site/GamesLocked";

export default function Dashboard() {
  const [data, setData] = useState(null);

  useEffect(() => {
    (async () => {
      const user = await base44.auth.me();
      const email = user.email.toLowerCase();
      const [enr] = await base44.entities.Enrollment.filter({ email, status: "approved" }, "-created_date", 1);
      const items = enr ? await base44.entities.StudentItem.filter({ student_email: email }, "-date") : [];
      setData({ user, enr, items });
    })();
  }, []);

  if (!data) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" /></div>;
  const { user, enr, items } = data;
  const isAdmin = user.role === "admin";

  if (!enr) return (
    <div className="min-h-screen"><DashHeader label="Student" isAdmin={isAdmin} />
      <div className="max-w-lg mx-auto text-center px-5 py-24">
        <Lock className="w-10 h-10 mx-auto text-muted-foreground" />
        <h1 className="mt-5 text-3xl font-bold">Dashboard locked</h1>
        <p className="mt-3 text-muted-foreground">The student dashboard is only for enrolled students. If you've enrolled, it unlocks once our team approves your enrollment for <b>{user.email}</b>.</p>
        <div className="mt-8 flex gap-3 justify-center"><Link to="/enroll"><Button className="rounded-full">Enroll now</Button></Link>{isAdmin && <Link to="/admin"><Button variant="outline" className="rounded-full">Go to admin</Button></Link>}</div>
      </div>
    </div>
  );

  const by = (t) => items.filter((i) => i.type === t);
  const stats = [["Level", enr.level || "TBD"], ["Stage", enr.stage || "TBD"], ["Plan", enr.plan], ["Cohort", enr.cohort || "TBD"]];

  return (
    <div className="min-h-screen bg-secondary/40"><DashHeader label="Student" isAdmin={isAdmin} />
      <div className="max-w-6xl mx-auto px-5 py-10 space-y-6">
        <div><p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">Grade {enr.grade}</p><h1 className="mt-2 text-4xl font-bold">Hi, {enr.student_name}</h1></div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {stats.map(([l, v]) => <div key={l} className="bg-card border rounded-2xl p-5"><div className="text-xs text-muted-foreground">{l}</div><div className="mt-2 font-mono text-xl font-semibold">{v}</div></div>)}
        </div>
        <div className="bg-foreground text-background rounded-2xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div><div className="text-xs opacity-60">Class schedule</div><div className="mt-1 text-lg font-semibold">{enr.schedule || "Your schedule will be shared soon"}</div></div>
          {enr.class_link ? <a href={enr.class_link} target="_blank" rel="noreferrer"><Button className="rounded-full bg-accent hover:bg-accent/90"><Video className="w-4 h-4 mr-2" />Join class</Button></a> : <span className="text-sm opacity-60">Class link coming soon</span>}
        </div>
        <ProgressChart assessments={by("assessment")} />
        <div className="grid md:grid-cols-3 gap-4">
          <ItemList title="Class recordings" items={by("recording")} empty="No recordings yet." />
          <ItemList title="Assessments" items={by("assessment")} empty="No assessments yet." />
          <ItemList title="Certificates" items={by("certificate")} empty="Earn certificates in competitions." />
        </div>
        <div><h3 className="font-semibold mb-4">Games</h3><GamesLocked compact /></div>
      </div>
    </div>
  );
}