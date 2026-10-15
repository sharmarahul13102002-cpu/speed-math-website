import { useEffect, useState } from "react";
import { EMBED_THEME } from "@/lib/embedTheme";

export default function EmbeddedGame({ src, title }) {
  const [html, setHtml] = useState(null);
  useEffect(() => { fetch(src).then((r) => r.text()).then((t) => setHtml(t.replace("</head>", EMBED_THEME + "</head>"))); }, [src]);
  if (!html) return <div className="w-8 h-8 border-4 border-muted border-t-primary rounded-full animate-spin" />;
  return <iframe title={title} srcDoc={html} className="w-full h-full border-0" />;
}