import { PLANS } from "@/lib/siteData";
import { card } from "./ModCard";

export default function Plans() {
  return (
    <div className="grid gap-4 md:grid-cols-2 max-w-[780px] mx-auto">
      {PLANS.map((p) => (
        <div key={p.name} className={`${card} relative`}>
          {p.featured && <span className="absolute -top-3 right-5 bg-primary text-primary-foreground px-3.5 py-0.5 rounded-full font-bold text-sm">Most popular</span>}
          <h3 className="text-lg font-bold">{p.name}</h3>
          <div className="text-4xl font-bold">{p.price}<small className="text-lg"> /month</small></div>
          <p className="mt-2">{p.tag}</p>
          <ul className="mt-3 pl-5 list-disc text-muted-foreground space-y-1">{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}