import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function ProgressChart({ assessments }) {
  const data = [...assessments].sort((a, b) => (a.date || "").localeCompare(b.date || "")).map((a) => ({ name: a.date || a.title, score: a.score || 0 }));
  return (
    <div className="bg-card border rounded-2xl p-6">
      <h3 className="font-semibold mb-4">Assessment progress</h3>
      {data.length === 0 ? <p className="text-sm text-muted-foreground">Scores will appear after your first assessment.</p> : (
        <div className="h-56">
          <ResponsiveContainer><LineChart data={data}><XAxis dataKey="name" fontSize={11} /><YAxis domain={[0, 100]} fontSize={11} /><Tooltip /><Line type="monotone" dataKey="score" stroke="hsl(var(--primary))" strokeWidth={2.5} dot /></LineChart></ResponsiveContainer>
        </div>
      )}
    </div>
  );
}