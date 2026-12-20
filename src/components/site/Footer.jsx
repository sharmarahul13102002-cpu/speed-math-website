import { Link } from "react-router-dom";
import { LOGO_NAVY_URL as LOGO_URL } from "@/lib/siteData";
import useNavLinks from "@/lib/useNavLinks";

export default function Footer() {
  const links = useNavLinks();
  return (
    <footer className="bg-navy text-[#b8bfdc] py-8 mt-10 rounded-t-[28px] text-center">
      <div className="max-w-[1060px] mx-auto px-5">
        <img src={LOGO_URL} alt="Bhanzu" className="h-16 mx-auto mb-3" />
        <nav className="my-4 flex flex-wrap justify-center gap-x-5 gap-y-2">
          {links.map(([to, label]) => <Link key={to} to={to} className="text-white font-bold">{label}</Link>)}
        </nav>
        <p>Speed Math. Foundation to Higher Speed Math, Levels 1 to 41+.</p>
      </div>
    </footer>
  );
}
