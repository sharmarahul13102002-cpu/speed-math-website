import { Link, NavLink } from "react-router-dom";
import { NAV, LOGO_URL } from "@/lib/siteData";

export default function Navbar() {
  return (
    <header className="bg-primary text-primary-foreground">
      <div className="max-w-[1060px] mx-auto px-5 py-4 flex flex-wrap items-center gap-2">
        <Link to="/" className="mr-auto"><img src={LOGO_URL} alt="Bhanzu" className="h-16" /></Link>
        {NAV.map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `font-bold px-3.5 py-2 rounded-full hover:bg-white/20 ${isActive ? "bg-white/25" : ""}`}>{label}</NavLink>
        ))}
      </div>
    </header>
  );
}