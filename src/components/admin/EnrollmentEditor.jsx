import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import StudentItemsManager from "./StudentItemsManager";

const STAGES = ["Foundation", "Basic Speed Math", "Advanced Speed Math", "Higher Speed Math"];

export default function EnrollmentEditor({ enrollment, onClose, onSaved }) {
  const [f, setF] = useState(enrollment);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e?.target ? e.target.value : e });
  const save = async () => {
    setSaving(true);
    const { status, level, stage, cohort, schedule, class_link, admin_notes, plan } = f;
    await base44.entities.Enrollment.update(f.id, { status, level, stage, cohort, schedule, class_link, admin_notes, plan });
    setSaving(false); onSaved();
  };
  const sel = (k, opts) => <Select value={f[k] || ""} onValueChange={set(k)}><SelectTrigger><SelectValue placeholder={k} /></SelectTrigger><SelectContent>{opts.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent></Select>;

  return (
    <Dialog open onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{f.student_name} · Grade {f.grade}</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">{f.parent_name} · {f.email} · {f.phone} · {f.country}{f.message ? ` — "${f.message}"` : ""}</p>
        <div className="grid grid-cols-2 gap-3">
          {sel("status", ["pending", "approved", "rejected"])}
          {sel("plan", ["Starter", "Accelerator"])}
          {sel("stage", STAGES)}
          <Input placeholder="Level (e.g. 4)" value={f.level || ""} onChange={set("level")} />
          <Input placeholder="Cohort" value={f.cohort || ""} onChange={set("cohort")} />
          <Input placeholder="Schedule (e.g. Tue & Thu 5pm)" value={f.schedule || ""} onChange={set("schedule")} />
        </div>
        <Input placeholder="Class link" value={f.class_link || ""} onChange={set("class_link")} />
        <Textarea placeholder="Admin notes" value={f.admin_notes || ""} onChange={set("admin_notes")} />
        <Button onClick={save} disabled={saving}>{saving ? "Saving..." : "Save changes"}</Button>
        <StudentItemsManager email={f.email} />
      </DialogContent>
    </Dialog>
  );
}