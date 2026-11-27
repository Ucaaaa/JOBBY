
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Menu,
  X,
  LogOut,
  Send,
  ChevronDown,
  UserRound,
  Sparkles,
  LayoutDashboard,
  BriefcaseBusiness,
  KanbanSquare,
  CalendarDays,
  Building2,
  NotebookPen,
} from "lucide-react";
import { useAuth } from "../contexts/Auth";
import { api } from "../api";

const LINKS = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/applications", label: "Applications", icon: BriefcaseBusiness },
  { to: "/tracker", label: "Tracker", icon: KanbanSquare },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/companies", label: "Companies", icon: Building2 },
  { to: "/notes", label: "Notes", icon: NotebookPen },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();

  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [tg, setTg] = useState(false);

  useEffect(() => {
    api("/telegram/status")
      .then((d) => setTg(d.connected))
      .catch(() => {});
  }, []);

  useEffect(() => {
    setOpen(false);
    setMenu(false);
  }, [nav]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    [
      "group inline-flex items-center gap-2 rounded-full px-3 py-2 text-[13px] font-bold transition-all duration-200",
      isActive
        ? "bg-[#F8DF83] text-[#35333B] shadow-[0_3px_0_#D9B84E]"
        : "text-[#74675D] hover:bg-white hover:text-[#35333B]",
    ].join(" ");

  const mobileNavClass = ({ isActive }: { isActive: boolean }) =>
    [
      "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-bold transition-all",
      isActive
        ? "bg-[#F8DF83] text-[#35333B] shadow-[0_3px_0_#D9B84E]"
        : "text-[#74675D] hover:bg-white",
    ].join(" ");

  return (
    <div className="sky-bg min-h-screen">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-0 overflow-hidden"
      >
        <div className="absolute -left-10 top-32 h-40 w-40 rounded-full bg-[#F8DF83]/25 blur-3xl" />
        <div className="absolute right-[5%] top-72 h-48 w-48 rounded-full bg-[#C9B8EA]/25 blur-3xl" />
        <div className="absolute bottom-10 left-[42%] h-36 w-36 rounded-full bg-[#A9D8B5]/20 blur-3xl" />
        <div className="absolute right-[22%] top-24 animate-float-gentle text-2xl text-[#E8B7C0]">
          ✳
        </div>
        <div className="absolute left-[12%] top-[65%] animate-float-gentle text-xl text-[#D9B84E] [animation-delay:-2s]">
          ✦
        </div>
      </div>

      <nav className="sticky top-0 z-30 border-b border-[#E9DFD2] bg-[#FFF9EF]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1440px] items-center gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="group flex shrink-0 items-center gap-2"
            aria-label="JOBBY home"
          >
            <span className="grid h-10 w-10 rotate-[-5deg] place-items-center rounded-[15px] border-2 border-[#35333B] bg-[#78BCEB] font-brand text-xl font-bold text-[#35333B] shadow-[3px_3px_0_#35333B] transition-transform group-hover:rotate-6">
              j
            </span>
            <span className="font-brand text-[27px] font-semibold tracking-tight text-[#35333B]">
              jobby<span className="text-[#F29AA5]">✦</span>
            </span>
          </Link>

          <div className="ml-3 hidden flex-1 items-center justify-center gap-1 xl:flex">
            {LINKS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={navClass}
              >
                <Icon size={15} strokeWidth={2.4} />
                {label}
              </NavLink>
            ))}
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link
              to="/telegram"
              title={tg ? "Telegram terhubung" : "Telegram belum terhubung"}
              className={[
                "hidden items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition sm:flex",
                tg
                  ? "border-[#A9D8B5] bg-[#E0F2E4] text-[#477B55] hover:bg-[#D4EBD9]"
                  : "border-[#E9DFD2] bg-white/80 text-[#8B8178] hover:bg-white",
              ].join(" ")}
            >
              <Send size={14} />
              {tg ? "Telegram connected" : "Connect Telegram"}
              <span
                className={`h-2 w-2 rounded-full ${tg ? "bg-[#639C72]" : "bg-[#D4C8B8]"}`}
              />
            </Link>

            <div className="relative">
              <button
                onClick={() => setMenu(!menu)}
                aria-label="Menu profil"
                aria-expanded={menu}
                className="flex items-center gap-2 rounded-full border border-[#E9DFD2] bg-white/90 py-1 pl-1 pr-2 transition hover:border-[#78BCEB] hover:shadow-sm"
              >
                <span className="grid h-8 w-8 place-items-center rounded-full border border-[#35333B]/10 bg-[#F29AA5] font-brand text-sm font-bold text-[#35333B]">
                  {user?.name?.[0]?.toUpperCase() || "U"}
                </span>
                <span className="hidden max-w-24 truncate text-xs font-bold text-[#51483F] sm:block">
                  {user?.name?.split(" ")[0] || "My account"}
                </span>
                <ChevronDown
                  size={14}
                  className={`text-[#8B8178] transition-transform ${menu ? "rotate-180" : ""}`}
                />
              </button>

              {menu && (
                <>
                  <button
                    aria-label="Tutup menu profil"
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setMenu(false)}
                  />
                  <div className="absolute right-0 z-20 mt-3 w-60 animate-pop rounded-2xl border border-[#E9DFD2] bg-white p-3 shadow-[0_12px_35px_rgba(53,51,59,0.13)]">
                    <div className="mb-3 rounded-xl bg-[#EDF8FD] p-3">
                      <p className="truncate text-sm font-extrabold text-[#35333B]">
                        {user?.name}
                      </p>
                      <p className="mt-0.5 truncate text-xs text-[#8B8178]">
                        {user?.email}
                      </p>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setMenu(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#51483F] transition hover:bg-[#FFF0BD]"
                    >
                      <UserRound size={16} />
                      My profile
                    </Link>

                    <button
                      onClick={() => {
                        setMenu(false);
                        logout();
                        nav("/login");
                      }}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#D76F7E] transition hover:bg-[#FCE1E4]"
                    >
                      <LogOut size={16} />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>

            <button
              className="grid h-10 w-10 place-items-center rounded-xl border border-[#E9DFD2] bg-white text-[#35333B] transition hover:bg-[#FFF0BD] xl:hidden"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              aria-expanded={open}
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>

        {open && (
          <div className="border-t border-[#E9DFD2] bg-[#FFF9EF] px-4 pb-5 pt-3 xl:hidden">
            <div className="mb-3 flex items-center gap-2 px-2">
              <Sparkles size={15} className="text-[#D9B84E]" />
              <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#8B8178]">
                Your workspace
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {LINKS.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={to === "/"}
                  className={mobileNavClass}
                  onClick={() => setOpen(false)}
                >
                  <Icon size={17} />
                  {label}
                </NavLink>
              ))}
              <NavLink
                to="/telegram"
                className={mobileNavClass}
                onClick={() => setOpen(false)}
              >
                <Send size={17} />
                Telegram
              </NavLink>
            </div>
          </div>
        )}
      </nav>

      <main className="relative z-10 mx-auto min-h-[calc(100vh-68px)] max-w-[1440px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Outlet />
      </main>

      <footer className="relative z-10 mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 pb-6 pt-1 text-[11px] font-medium text-[#A69A8D] sm:px-6 lg:px-8">
        <span>Made for your next chapter ✦</span>
        <span>JOBBY · Your Career Journey, Organized.</span>
      </footer>
    </div>
  );
}
