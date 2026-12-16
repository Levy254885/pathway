import Link from "next/link";
import { HomeIcon, ExploreIcon, LearnIcon, ArenaIcon, ProfileIcon, BulbIcon } from "./Icons";
import LogoutButton from "./LogoutButton";
// Phone shows 4 tabs (like the reference); Explore is reached from Home. Tablet and desktop show all 5.
const NAV = [
  { key: "home", href: "/dashboard", label: "Home", Icon: HomeIcon, phone: true },
  { key: "explore", href: "/opportunities", label: "Explore", Icon: ExploreIcon, phone: false },
  { key: "learn", href: "/learn", label: "Learn", Icon: LearnIcon, phone: true },
  { key: "arena", href: "/arena", label: "Arena", Icon: ArenaIcon, PhoneIcon: BulbIcon, phone: true },
  { key: "profile", href: "/profile", label: "Profile", Icon: ProfileIcon, phone: true },
];
export default function AppShell({ active, title, mobileTitle, name, children }: { active: string; title: string; mobileTitle?: string; name: string; children: React.ReactNode }) {
  const initials = (name.trim()[0] ?? "?").toUpperCase();
  const today = new Date().toLocaleDateString("en-KE", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Nairobi" });
  return (
    <div className="appshell">
      <aside className="side">
        <Link href="/dashboard" className="brand on-dark"><i aria-hidden="true" /><span>Pathway</span></Link>
        <nav aria-label="Sidebar">
          {NAV.map(({ key, href, label, Icon }) => (
            <Link key={key} href={href} className={"nav-i" + (active === key ? " on" : "")} aria-current={active === key ? "page" : undefined}><Icon /><span>{label}</span></Link>
          ))}
        </nav>
        <div className="side-foot"><LogoutButton /></div>
      </aside>
      <div className="col">
        <header className="m-bar">
          <div className="m-bar-row"><strong>{mobileTitle ?? title}</strong><Link href="/profile" className="m-prof" aria-label="Your profile"><ProfileIcon /></Link></div>
          <p className="m-date">{today}</p>
        </header>
        <header className="app-top"><h1>{title}</h1><Link href="/profile" className="avatar" aria-label="Your profile">{initials}</Link></header>
        <div className="app-body">{children}</div>
      </div>
      <nav className="bottom" aria-label="Bottom">
        {NAV.filter((n) => n.phone).map(({ key, href, label, Icon, PhoneIcon }) => {
          const on = active === key || (key === "home" && active === "explore"), I = PhoneIcon ?? Icon;
          return (<Link key={key} href={href} className={"b-i" + (on ? " on" : "")} aria-current={on ? "page" : undefined}><span className="ic"><I /></span><span>{label}</span></Link>);
        })}
      </nav>
    </div>
  );
}
