export default function SectionHead({ eyebrow, title, sub }) {
  return (
    <div className="max-w-2xl mb-12">
      <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent">{eyebrow}</p>
      <h2 className="mt-3 text-4xl md:text-5xl font-bold">{title}</h2>
      {sub && <p className="mt-4 text-muted-foreground text-lg leading-relaxed">{sub}</p>}
    </div>
  );
}