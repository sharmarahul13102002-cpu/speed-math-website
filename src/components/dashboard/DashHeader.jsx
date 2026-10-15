import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

export default function DashHeader({ label, isAdmin }) {
  return (
    <header className="border-b bg-card">
      <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="font-heading text-xl font-bold">bhanzu<span className="text-accent">.</span> <span className="text-sm text-muted-foreground font-medium">{label}</span></Link>
        <div className="flex gap-2">
          {isAdmin && <Link to="/admin"><Button variant="ghost" size="sm">Admin</Button></Link>}
          <Button variant="outline" size="sm" onClick={() => base44.auth.logout("/")}>Log out</Button>
        </div>
      </div>
    </header>
  );
}