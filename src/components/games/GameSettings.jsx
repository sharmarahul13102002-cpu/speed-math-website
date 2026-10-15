import { SETTINGS, RULES } from "@/lib/gameSettings";

export default function GameSettings({ id, value, onChange }) {
  const fields = SETTINGS[id] || [];
  return (
    <div className="w-full text-left mb-6">
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.key} className="block">
            <span className="block text-xs font-bold uppercase tracking-widest text-muted-foreground mb-1.5">{f.label}</span>
            <select value={value[f.key]} onChange={(e) => onChange({ ...value, [f.key]: typeof f.def === "number" ? Number(e.target.value) : e.target.value })}
              className="w-full h-12 rounded-[14px] border-2 border-input bg-card px-3 font-bold focus:outline-none focus:border-primary">
              {f.options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </label>
        ))}
      </div>
      {RULES[id] && (
        <ul className="bg-secondary rounded-2xl px-5 py-3.5 mt-5 space-y-1 text-sm">
          {RULES[id].map((r) => <li key={r}>• {r}</li>)}
        </ul>
      )}
    </div>
  );
}