import { useState } from "react";
import { GRADES, CURRICULUM, FOUNDATION, ADVANCED, BROCHURES } from "@/lib/siteData";
import { Download } from "lucide-react";
import { ModGrid } from "./ModCard";

const Pill = ({ className, children }) => <span className={`inline-block font-bold text-sm px-3.5 py-1 rounded-full text-white mr-1.5 mb-1.5 ${className}`}>{children}</span>;
const Note = ({ children }) => <div className="bg-secondary rounded-2xl px-5 py-3.5 my-4">{children}</div>;

export default function GradeCurriculum() {
  const [grade, setGrade] = useState("1");
  const g = CURRICULUM[grade];
  return (
    <div>
      <div className="flex flex-wrap gap-2 my-4">
        {GRADES.map((k) => (
          <button key={k} onClick={() => setGrade(k)} className={`font-bold px-5 py-2.5 rounded-full shadow-[0_3px_12px_#1c234018] ${grade === k ? "bg-primary text-primary-foreground" : "bg-card"}`}>Grade {k}</button>
        ))}
      </div>
      <Pill className="bg-primary">{g.c}</Pill><Pill className="bg-accent">{g.s}</Pill><Pill className="bg-brand-green">{g.d}</Pill>
      <Note>{g.n}</Note>
      {g.f && <><h3 className="text-lg font-bold my-3">If the test places you at Levels 1–3: Foundation (about 8 months)</h3><ModGrid items={FOUNDATION} /></>}
      <h3 className="text-lg font-bold mt-6 mb-3">Basic Speed Math (Levels 6–15)</h3>
      <ModGrid items={g.m} />
      {g.a && <><h3 className="text-lg font-bold mt-6 mb-3">Next: Advanced Speed Math (Levels 16–40)</h3><ModGrid items={ADVANCED} /></>}
      <Note>To complete a stage: 75% attendance, 90–95% of post-class assessments, at least 3–4 competitions, and a final competition for the completion certificate.</Note>
      {BROCHURES[grade] && <a href={BROCHURES[grade]} download target="_blank" rel="noopener" className="inline-flex items-center gap-2 font-bold px-6 py-3 rounded-full bg-primary text-primary-foreground shadow-[0_4px_0_#b44e1f] active:translate-y-[3px]"><Download className="w-4 h-4" />Download brochure</a>}
    </div>
  );
}