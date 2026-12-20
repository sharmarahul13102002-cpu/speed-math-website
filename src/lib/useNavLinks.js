import { NAV, DASHBOARD_LINK } from "@/lib/siteData";

// The navbar / footer links. "Student Dashboard" is shown to everyone; it sits just
// before "Enroll & Pricing". Students who are not enrolled see a "not enrolled yet"
// message after they verify their e-mail.
export default function useNavLinks() {
  const i = NAV.findIndex(([to]) => to === "/enroll");
  const at = i === -1 ? NAV.length : i;
  return [...NAV.slice(0, at), DASHBOARD_LINK, ...NAV.slice(at)];
}
