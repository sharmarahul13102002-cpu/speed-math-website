import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2 } from "lucide-react";

const blank = { type: "assessment", title: "", date: "", score: "", url: "" };

export default function StudentItemsManager({ email }) {
  const [items, setItems] = useState([]);
  const [f, setF] = useState(blank);
  const load = () => base44.entities.StudentItem.filter({ student_email: email }, "-date").then(setItems);
  useEffect(() => { load(); }, [email]);

  const add = async () => {
    if (!f.title) return;
    await base44.entities.StudentItem.create({ ...f, student_email: email, score: f.score === "" ? undefined : Number(f.score), date: f.date || undefined });
    setF(blank); load();
  };
  const remove = async (id) => { await base44.entities.StudentItem.delete(id); load(); };

  return (
    <div className="border-t pt-4 space-y-3">
      <h4 className="font-semibold">Recordings, assessments & certificates</h4>
      <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
        <Select value={f.type} onValueChange={(v) => setF({ ...f, type: v })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="recording">Recording</SelectItem><SelectItem value="assessment">Assessment</SelectItem><SelectItem value="certificate">Certificate</SelectItem></SelectContent></Select>
        <Input placeholder="Title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
        <Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
        {f.type === "assessment" ? <Input type="number" placeholder="Score %" value={f.score} onChange={(e) => setF({ ...f, score: e.target.value })} /> : <Input placeholder="Link" value={f.url} onChange={(e) => setF({ ...f, url: e.target.value })} />}
        <Button onClick={add} variant="secondary">Add</Button>
      </div>
      <ul className="divide-y text-sm">
        {items.map((i) => (
          <li key={i.id} className="py-2 flex justify-between items-center">
            <span><span className="font-mono text-xs uppercase text-muted-foreground mr-2">{i.type}</span>{i.title} {i.score != null && <b className="font-mono">{i.score}%</b>}</span>
            <button onClick={() => remove(i.id)}><Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" /></button>
          </li>
        ))}
      </ul>
    </div>
  );
}