import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { LOGO_URL } from "@/lib/siteData";
import useNavLinks from "@/lib/useNavLinks";

const plain = ({ isActive }) =>
  `font-bold whitespace-nowrap px-4 py-2 rounded-full hover:bg-white/20 ${isActive ? "bg-white/25 ring-2 ring-white" : ""}`;
// "Enroll & Pricing" stands out as a white button
const cta = ({ isActive }) =>
  `font-bold whitespace-nowrap ml-2 px-5 py-2.5 rounded-full bg-white text-primary shadow-[0_3px_0_#b44e1f] active:translate-y-[2px] ${isActive ? "ring-2 ring-white/70 ring-offset-2 ring-offset-primary" : ""}`;

export default function Navbar() {
  const links = useNavLinks();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="bg-primary text-primary-foreground">
      <div className="max-w-[1240px] mx-auto px-5 py-3 flex items-center gap-1">
        <Link to="/" className="mr-auto shrink-0"><img src={LOGO_URL} alt="Bhanzu" className="h-14" /></Link>

        {/* Laptop and desktop: all links in one row */}
        <nav className="hidden md:flex items-center gap-1">
          {links.map(([to, label]) => (
            <NavLink key={to} to={to} end className={to === "/enroll" ? cta : plain}>{label}</NavLink>
          ))}
        </nav>

        {/* Phone: a menu button */}
        <button
          type="button"
          className="md:hidden p-2 rounded-full hover:bg-white/20"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X className="w-7 h-7" /> : <Menu className="w-7 h-7" />}
        </button>
      </div>

      {open && (
        <nav className="md:hidden max-w-[1240px] mx-auto px-5 pb-4 flex flex-col gap-1.5">
          {links.map(([to, label]) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                to === "/enroll"
                  ? "font-bold text-center mt-1 px-5 py-3 rounded-full bg-white text-primary shadow-[0_3px_0_#b44e1f]"
                  : `font-bold px-4 py-3 rounded-2xl ${isActive ? "bg-white/25" : "hover:bg-white/15"}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}