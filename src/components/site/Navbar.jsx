import { Link, NavLink } from "react-router-dom";
import { LOGO_URL } from "@/lib/siteData";
import useNavLinks from "@/lib/useNavLinks";

export default function Navbar() {
  const links = useNavLinks();
  return (
    <header className="bg-primary text-primary-foreground">
      {/* Wide enough for all links in ONE row on laptops and desktops; wraps only on small screens */}
      <div className="max-w-[1240px] mx-auto px-5 py-3 flex flex-wrap lg:flex-nowrap items-center gap-1">
        <Link to="/" className="mr-auto shrink-0"><img src={LOGO_URL} alt="Bhanzu" className="h-14" /></Link>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end className={({ isActive }) => `font-bold whitespace-nowrap px-3 py-2 rounded-full hover:bg-white/20 ${isActive ? "bg-white/25" : ""}`}>{label}</NavLink>
        ))}
      </div>
    </header>
  );
}
