import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2 } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import Plans from "@/components/site/Plans";
import Btn from "@/components/site/Btn";
import { card } from "@/components/site/ModCard";
import { GRADES, PLANS } from "@/lib/siteData";

const empty = { student_name: "", parent_name: "", email: "", phone: "", grade: "", plan: "Starter" };
const field = "h-12 rounded-[14px] border-2 bg-card text-base";

export default function Enroll() {
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.grade) return setOut({ ok: false, t: "Please choose a grade." });
    setBusy(true);
    try {
      await base44.entities.Enrollment.create({ ...f, email: f.email.trim().toLowerCase(), status: "pending" });
      setF(empty);
      setOut({ ok: true, t: "Thank you. Your enrollment is received. Our team will contact you soon." });
    } catch {
      setOut({ ok: false, t: "Your enrollment could not be sent. Check your connection and try again." });
    }
    setBusy(false);
  };

  const L = ({ children }) => <label className="block font-bold mt-3.5 mb-1">{children}</label>;
  return (
    <>
      <PageHero title="Enroll and pricing" text="No hidden fees. Cancel anytime. The first class is always free." />
      <section className="py-12 max-w-[1060px] mx-auto px-5">
        <h2 className="text-3xl font-bold text-center mb-6">Choose a plan</h2>
        <Plans />
      </section>
      <section className="pb-12 max-w-[620px] mx-auto px-5">
        <h2 className="text-3xl font-bold text-center mb-2">Enroll</h2>
        <p className="text-center mb-4">Share your details and our team will contact you to confirm your level and class schedule. Use the same email and phone you used for the level test.</p>
        <form onSubmit={submit} className={card}>
          <L>Student name</L><Input className={field} required value={f.student_name} onChange={set("student_name")} />
          <L>Parent name</L><Input className={field} required value={f.parent_name} onChange={set("parent_name")} />
          <L>Email</L><Input className={field} type="email" required value={f.email} onChange={set("email")} />
          <L>Phone</L><Input className={field} type="tel" minLength={7} required value={f.phone} onChange={set("phone")} />
          <L>Grade</L>
          <Select value={f.grade} onValueChange={set("grade")}><SelectTrigger className={field}><SelectValue placeholder="Choose a grade" /></SelectTrigger><SelectContent>{GRADES.map((g) => <SelectItem key={g} value={g}>{g === "7+" ? "7 and above" : g}</SelectItem>)}</SelectContent></Select>
          <L>Plan</L>
          <Select value={f.plan} onValueChange={set("plan")}><SelectTrigger className={field}><SelectValue /></SelectTrigger><SelectContent>{PLANS.map((p) => <SelectItem key={p.name} value={p.name}>{p.name} ({p.price} per month)</SelectItem>)}</SelectContent></Select>
          <Btn variant="orange" type="submit" disabled={busy} className="mt-5">{busy && <Loader2 className="w-4 h-4 mr-2 inline animate-spin" />}Submit enrollment</Btn>
          {out && <div role="status" className={`rounded-2xl px-5 py-3.5 mt-3.5 ${out.ok ? "bg-[#dff3e9]" : "bg-[#fde4dc]"}`}>{out.t}</div>}
        </form>
      </section>
    </>
  );
}