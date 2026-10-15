import { ExternalLink } from "lucide-react";

export default function ItemList({ title, items, empty }) {
  return (
    <div className="bg-card border rounded-2xl p-6">
      <h3 className="font-semibold mb-4">{title}</h3>
      {items.length === 0 ? <p className="text-sm text-muted-foreground">{empty}</p> : (
        <ul className="divide-y">
          {items.map((i) => (
            <li key={i.id} className="py-3 flex justify-between items-center gap-3 text-sm">
              <div><div className="font-medium">{i.title}</div><div className="font-mono text-xs text-muted-foreground">{i.date || ""}{i.score != null ? ` · ${i.score}%` : ""}</div></div>
              {i.url && <a href={i.url} target="_blank" rel="noreferrer" className="text-primary flex items-center gap-1">Open <ExternalLink className="w-3 h-3" /></a>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}