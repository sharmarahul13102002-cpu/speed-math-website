import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import DashHeader from "@/components/dashboard/DashHeader";
import EnrollmentEditor from "@/components/admin/EnrollmentEditor";

const pill = { pending: "bg-accent/15 text-accent", approved: "bg-primary/15 text-primary", rejected: "bg-destructive/15 text-destructive" };

export default function Admin() {
  const { user } = useAuth();
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const load = () => base44.entities.Enrollment.list("-created_date", 500).then(setRows);
  useEffect(() => { if (user?.role === "admin") load(); }, [user]);

  if (user?.role !== "admin") return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Admins only.</div>;
  if (!rows) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" /></div>;

  const count = (s) => rows.filter((r) => r.status === s).length;
  const kpis = [["Total enrollments", rows.length, "all"], ["Pending", count("pending"), "pending"], ["Approved students", count("approved"), "approved"], ["Rejected", count("rejected"), "rejected"]];
  const shown = rows.filter((r) => (filter === "all" || r.status === filter) && `${r.student_name} ${r.parent_name} ${r.email} ${r.phone}`.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="min-h-screen bg-secondary/40"><DashHeader label="Admin" isAdmin />
      <div className="max-w-6xl mx-auto px-5 py-10 space-y-6">
        <h1 className="text-4xl font-bold">Command center</h1>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {kpis.map(([l, v, k]) => (
            <button key={l} onClick={() => setFilter(k)} className={`text-left bg-card border rounded-2xl p-5 transition ${filter === k ? "border-primary" : ""}`}>
              <div className="text-xs text-muted-foreground">{l}</div><div className="mt-2 font-mono text-3xl font-semibold">{v}</div>
            </button>
          ))}
        </div>
        <Input placeholder="Search name, email, phone..." value={q} onChange={(e) => setQ(e.target.value)} className="bg-card max-w-sm" />
        <div className="bg-card border rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-xs text-muted-foreground border-b"><tr>{["Student", "Grade", "Parent / Contact", "Plan", "Test", "Level", "Status", "Date"].map((h) => <th key={h} className="p-4 font-medium">{h}</th>)}</tr></thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} onClick={() => setEditing(r)} className="border-b last:border-0 hover:bg-secondary/60 cursor-pointer">
                  <td className="p-4 font-medium">{r.student_name}</td>
                  <td className="p-4 font-mono">{r.grade}</td>
                  <td className="p-4"><div>{r.parent_name}</div><div className="text-xs text-muted-foreground">{r.email} · {r.phone}</div></td>
                  <td className="p-4">{r.plan}</td>
                  <td className="p-4">{r.test_taken ? "Yes" : "No"}</td>
                  <td className="p-4 font-mono">{r.level || "—"}</td>
                  <td className="p-4"><span className={`px-2.5 py-1 rounded-full text-xs font-mono ${pill[r.status]}`}>{r.status}</span></td>
                  <td className="p-4 font-mono text-xs">{r.created_date?.slice(0, 10)}</td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={8} className="p-10 text-center text-muted-foreground">No enrollments yet.</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {editing && <EnrollmentEditor enrollment={editing} onClose={() => setEditing(null)} onSaved={() => { setEditing(null); load(); }} />}
    </div>
  );
}