const BORDERS = ["border-brand-green", "border-accent", "border-highlight", "border-primary"];

export const card = "bg-card rounded-[22px] p-5 shadow-[0_6px_24px_#1c234018]";

export function ModGrid({ items }) {
  return (
    <div className="grid gap-4 grid-cols-[repeat(auto-fit,minmax(250px,1fr))]">
      {items.map(([t, d], i) => (
        <div key={t} className={`${card} border-l-8 ${BORDERS[i % 4]}`}>
          <h3 className="text-lg font-bold mb-1">{t}</h3>
          <p className="text-muted-foreground">{d}</p>
        </div>
      ))}
    </div>
  );
}