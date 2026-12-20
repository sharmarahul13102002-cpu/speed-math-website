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
import { enrollStudent, friendlyError } from "@/lib/studentApi";

const empty = { student_name: "", parent_name: "", parent_email: "", phone: "", grade: "", plan: "Starter" };
const EMAIL_OK = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const field = "h-12 rounded-[14px] border-2 bg-card text-base";

export default function Enroll() {
  const [f, setF] = useState(empty);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState(null);
  const [agree, setAgree] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e });

  const submit = async (e) => {
    e.preventDefault();
    if (!f.grade) return setOut({ ok: false, t: "Please choose a grade." });
    const parentEmail = f.parent_email.trim().toLowerCase();
    if (!EMAIL_OK.test(parentEmail)) return setOut({ ok: false, t: "Please enter the parent's e-mail." });
    if (!agree) return setOut({ ok: false, t: "Please tick the box to allow progress reports to be e-mailed to the parent." });
    if (f.phone.replace(/\D/g, "").length < 7) return setOut({ ok: false, t: "Please enter the parent's mobile number." });
    setBusy(true);
    try {
      // Saved in the Bhanzu (TeCH) database: this is what the admin panel and the Student Dashboard use
      const r = await enrollStudent({
        studentName: f.student_name.trim(),
        parentName: f.parent_name.trim(),
        parentEmail,
        parentMobile: f.phone.trim(),
        grade: f.grade,
        plan: f.plan.toLowerCase(),
      });
      // A copy also goes to the old Base44 list, so nothing there breaks (a failure here is ignored)
      try {
        await base44.entities.Enrollment.create({ ...f, email: parentEmail, parent_email: parentEmail, status: r.paid ? "paid" : "pending" });
      } catch { /* ignore */ }
      setF(empty);
      setAgree(false);
      setOut(
        r.paid
          ? { ok: true, t: "Thank you! Your enrollment is received. Our team will e-mail the enrollment number to the parent shortly." }
          : { ok: true, t: "Thank you. Your enrollment details are saved. Our team will contact you soon." }
      );
    } catch (x) {
      setOut({ ok: false, t: friendlyError(x) });
    }
    setBusy(false);
  };

  const L = ({ children }) => <label className="block font-bold mt-3.5 mb-1">{children}</label>;
  return (
    <>
      <PageHero title="Enroll and pricing" text="No hidden fees. Cancel anytime." />
      <section className="py-12 max-w-[1060px] mx-auto px-5">
        <h2 className="text-3xl font-bold text-center mb-6">Choose a plan</h2>
        <Plans />
      </section>
      <section className="pb-12 max-w-[620px] mx-auto px-5">
        <h2 className="text-3xl font-bold text-center mb-2">Enroll</h2>
        <p className="text-center mb-4">Share your details and our team will contact you to confirm your level and class schedule. Use the same email you used for the level test.</p>
        <form onSubmit={submit} className={card}>
          <L>Student name</L><Input className={field} required value={f.student_name} onChange={set("student_name")} />
          <L>Parent name</L><Input className={field} required value={f.parent_name} onChange={set("parent_name")} />
          <L>Parent's email <span className="text-destructive">*</span></L><Input className={field} type="email" required value={f.parent_email} onChange={set("parent_email")} placeholder="parent@example.com" />
          <L>Parent's mobile</L><Input className={field} type="tel" minLength={7} required value={f.phone} onChange={set("phone")} placeholder="Parent's mobile number" />
          <L>Grade</L>
          <Select value={f.grade} onValueChange={set("grade")}><SelectTrigger className={field}><SelectValue placeholder="Choose a grade" /></SelectTrigger><SelectContent>{GRADES.map((g) => <SelectItem key={g} value={g}>{g === "7+" ? "7 and above" : g}</SelectItem>)}</SelectContent></Select>
          <L>Plan</L>
          <Select value={f.plan} onValueChange={set("plan")}><SelectTrigger className={field}><SelectValue /></SelectTrigger><SelectContent>{PLANS.map((p) => <SelectItem key={p.name} value={p.name}>{p.name}</SelectItem>)}</SelectContent></Select>
          <label className="flex items-start gap-2 mt-4 text-sm">
            <input type="checkbox" className="mt-1 w-4 h-4 accent-[hsl(var(--primary))]" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
            <span>I am the parent or guardian, and I agree that Bhanzu may e-mail my child's progress reports to the parent email above.</span>
          </label>
          <Btn variant="orange" type="submit" disabled={busy} className="mt-5">{busy && <Loader2 className="w-4 h-4 mr-2 inline animate-spin" />}Submit enrollment</Btn>
          {out && <div role="status" className={`rounded-2xl px-5 py-3.5 mt-3.5 ${out.ok ? "bg-[#dff3e9]" : "bg-[#fde4dc]"}`}>{out.t}</div>}
        </form>
      </section>
    </>
  );
}