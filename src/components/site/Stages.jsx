import { STAGES } from "@/lib/siteData";
import { card } from "./ModCard";

const C = {
  green: ["border-brand-green", "bg-brand-green text-white"],
  blue: ["border-accent", "bg-accent text-white"],
  yellow: ["border-highlight", "bg-highlight text-navy"],
  orange: ["border-primary", "bg-primary text-white"],
};

export default function Stages() {
  return (
    <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
      {STAGES.map((s) => (
        <div key={s.name} className={`${card} border-l-8 ${C[s.color][0]}`}>
          <h3 className="text-lg font-bold mb-2">{s.name}</h3>
          <span className={`inline-block text-sm font-bold px-3.5 py-1 rounded-full mb-2 ${C[s.color][1]}`}>{s.levels}</span>
          <p className="text-muted-foreground">{s.desc}</p>
        </div>
      ))}
    </div>
  );
}