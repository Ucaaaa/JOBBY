import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  Plus,
  Send,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../api";
import { useAuth } from "../contexts/Auth";
import { Badge, Empty, Win } from "../components/ui";

const CHART_COLORS = [
  "#76B9EF",
  "#F4D36A",
  "#B9A6E8",
  "#82C9A5",
  "#F29BA8",
  "#F3AE73",
  "#9CCFE0",
  "#C5B7A8",
  "#A9B5C9",
];

const QUICK_ACTIONS = [
  {
    label: "Tambah lamaran",
    description: "Catat peluang baru",
    to: "/applications?new=1",
    icon: BriefcaseBusiness,
    color: "bg-sky-soft",
  },
  {
    label: "Tambah jadwal",
    description: "Atur interview atau deadline",
    to: "/calendar?new=1",
    icon: CalendarDays,
    color: "bg-butter",
  },
  {
    label: "Tambah perusahaan",
    description: "Simpan profil perusahaan",
    to: "/companies?new=1",
    icon: Target,
    color: "bg-lav",
  },
  {
    label: "Buat catatan",
    description: "Persiapkan proses seleksi",
    to: "/notes?new=1",
    icon: FileText,
    color: "bg-meadow/60",
  },
];

export default function Overview() {
  const { user } = useAuth();
  const [s, setS] = useState<any>(null);
  const [recent, setRecent] = useState<any[]>([]);
  const [events, setEvents] = useState<any[]>([]);
  const [error, setError] = useState("");
  const [tg, setTg] = useState(false);
  const [todo, setTodo] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api("/dashboard/summary"),
      api("/dashboard/recent-applications"),
      api("/dashboard/upcoming-events"),
      api("/telegram/status"),
      api("/checklists?pending=1"),
    ])
      .then(([a, b, c, t, k]) => {
        setS(a);
        setRecent(b.applications || []);
        setEvents(c.events || []);
        setTg(Boolean(t.connected));
        setTodo((k.items || []).slice(0, 5));
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const hour = new Date().getHours();
  const greet =
    hour < 11
      ? "Selamat pagi"
      : hour < 15
        ? "Selamat siang"
        : hour < 19
          ? "Selamat sore"
          : "Selamat malam";

  const firstName = user?.name?.split(" ")[0] || "there";

  const cards = s
    ? [
        {
          label: "Total lamaran",
          value: s.total,
          icon: BriefcaseBusiness,
          color: "bg-sky-soft",
          accent: "text-sky-700",
        },
        {
          label: "In progress",
          value: s.in_progress,
          icon: Clock3,
          color: "bg-butter",
          accent: "text-amber-800",
        },
        {
          label: "Interviews",
          value: s.interviews,
          icon: CalendarDays,
          color: "bg-lav",
          accent: "text-violet-800",
        },
        {
          label: "Accepted",
          value: s.accepted,
          icon: CheckCircle2,
          color: "bg-meadow/60",
          accent: "text-emerald-800",
        },
        {
          label: "Rejected",
          value: s.rejected,
          icon: TrendingUp,
          color: "bg-bubble/70",
          accent: "text-rose-800",
        },
      ]
    : [];

  const chart = s
    ? Object.entries(s.by_status || {}).map(([status, count]) => ({
        status,
        count: Number(count),
      }))
    : [];

  const completionRate =
    s && Number(s.total) > 0
      ? Math.round((Number(s.accepted) / Number(s.total)) * 100)
      : 0;

  return (
    <div className="space-y-7 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-[#DDF1FF] p-6 shadow-[5px_5px_0px_#49372E] md:p-8">
        <div className="pointer-events-none absolute -right-8 -top-12 h-48 w-48 rounded-full border-[22px] border-white/40" />
        <div className="pointer-events-none absolute bottom-[-45px] right-28 h-32 w-32 rounded-full bg-butter/80" />
        <div className="pointer-events-none absolute right-10 top-8 rotate-12 text-4xl text-sky-700">
          ✳
        </div>

        <div className="relative z-10 max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-choc/20 bg-white/70 px-3 py-1.5 text-xs font-bold text-choc">
            <Sparkles size={14} />
            YOUR CAREER SPACE
          </div>

          <h1 className="font-head text-3xl font-extrabold leading-tight text-choc md:text-5xl">
            {greet}, {firstName}!
          </h1>

          <p className="mt-3 max-w-lg text-sm leading-relaxed text-choc/75 md:text-base">
            Satu langkah kecil hari ini tetap membawa kamu lebih dekat ke
            pekerjaan impian. Keep your journey organized!
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link
              to="/applications?new=1"
              className="btn-primary inline-flex items-center gap-2"
            >
              <Plus size={16} />
              Catat lamaran baru
            </Link>
            <Link
              to="/tracker"
              className="inline-flex items-center gap-2 rounded-xl border-2 border-choc bg-white/70 px-4 py-2.5 text-sm font-bold text-choc transition hover:-translate-y-0.5 hover:bg-white"
            >
              Buka tracker
              <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>

        <div className="relative z-10 mt-7 flex items-center gap-2 text-xs font-semibold text-choc/60 md:absolute md:bottom-7 md:right-8 md:mt-0">
          <CalendarDays size={14} />
          {new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="rounded-2xl border-2 border-rose-300 bg-bubble/40 p-4 text-sm text-rose-900"
        >
          {error}
        </div>
      )}

      {loading && !s && <Empty text="Menyiapkan career dashboard kamu…" />}

      {s && (
        <>
          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-700">
                  Your progress
                </p>
                <h2 className="font-head text-2xl font-extrabold text-choc">
                  Career at a glance
                </h2>
              </div>
              <Link
                to="/applications"
                className="text-xs font-bold text-sky-700 hover:underline"
              >
                Lihat semua lamaran ↗
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-5">
              {cards.map((card, index) => {
                const Icon = card.icon;

                return (
                  <div
                    key={card.label}
                    className={`relative overflow-hidden rounded-2xl border-2 border-choc/70 p-4 shadow-[3px_3px_0px_#49372E] transition hover:-translate-y-1 ${card.color}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-bold text-choc/70">
                        {card.label}
                      </p>
                      <Icon size={17} className={card.accent} />
                    </div>
                    <p className="mt-4 font-head text-4xl font-extrabold text-choc">
                      {card.value ?? 0}
                    </p>
                    <span className="absolute -bottom-5 -right-2 rotate-12 text-5xl font-black text-choc/5">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-5">
            <div className="lg:col-span-3">
              <Win title="application_stats.exe">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-head text-lg font-extrabold text-choc">
                      Application overview
                    </p>
                    <p className="text-xs text-choc/60">
                      Distribusi lamaran berdasarkan status
                    </p>
                  </div>
                  <span className="rounded-full bg-sky-soft px-3 py-1 text-xs font-bold text-sky-800">
                    {s.total || 0} total
                  </span>
                </div>

                {chart.length === 0 ? (
                  <Empty text="Belum ada data statistik untuk ditampilkan." />
                ) : (
                  <div
                    className="h-64 w-full"
                    role="img"
                    aria-label="Grafik jumlah lamaran berdasarkan status"
                  >
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={chart}
                        margin={{ top: 8, right: 8, left: -18, bottom: 8 }}
                      >
                        <CartesianGrid
                          stroke="#49372E"
                          strokeOpacity={0.1}
                          vertical={false}
                          strokeDasharray="4 4"
                        />
                        <XAxis
                          dataKey="status"
                          tick={{ fontSize: 10, fill: "#49372E" }}
                          axisLine={false}
                          tickLine={false}
                          interval={0}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11, fill: "#49372E" }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: "#DDF1FF", opacity: 0.5 }}
                          contentStyle={{
                            border: "2px solid #49372E",
                            borderRadius: 12,
                            fontSize: 12,
                            fontWeight: 600,
                          }}
                        />
                        <Bar dataKey="count" radius={[8, 8, 3, 3]}>
                          {chart.map((entry, index) => (
                            <Cell
                              key={entry.status}
                              fill={CHART_COLORS[index % CHART_COLORS.length]}
                            />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </Win>
            </div>

            <div className="lg:col-span-2">
              <Win title="career_milestone.exe">
                <div className="flex h-full flex-col justify-between gap-5">
                  <div>
                    <div className="mb-3 flex items-center justify-between">
                      <span className="rounded-full bg-butter px-3 py-1 text-xs font-bold text-choc">
                        A little celebration
                      </span>
                      <Sparkles size={20} className="text-amber-600" />
                    </div>

                    <p className="font-head text-2xl font-extrabold text-choc">
                      Keep going!
                    </p>
                    <p className="mt-2 text-sm leading-relaxed text-choc/65">
                      Setiap lamaran adalah pengalaman baru. Terus pantau
                      progres dan persiapkan langkah berikutnya.
                    </p>
                  </div>

                  <div className="rounded-2xl border-2 border-choc/15 bg-[#FFF8E5] p-4">
                    <div className="mb-2 flex items-center justify-between text-xs font-bold text-choc">
                      <span>Accepted applications</span>
                      <span>{completionRate}%</span>
                    </div>
                    <div className="h-3 overflow-hidden rounded-full border border-choc/20 bg-white">
                      <div
                        className="h-full rounded-full bg-meadow transition-all"
                        style={{ width: `${completionRate}%` }}
                      />
                    </div>
                    <p className="mt-2 text-xs text-choc/60">
                      {s.accepted || 0} dari {s.total || 0} lamaran berstatus
                      accepted
                    </p>
                  </div>

                  <Link
                    to="/tracker"
                    className="btn-ghost inline-flex w-full items-center justify-center gap-2"
                  >
                    Lihat perjalanan lamaran
                    <ArrowUpRight size={15} />
                  </Link>
                </div>
              </Win>
            </div>
          </section>

          <section className="grid gap-5 lg:grid-cols-2">
            <Win title="upcoming_schedule.exe">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-head text-lg font-extrabold text-choc">
                    Coming up
                  </p>
                  <p className="text-xs text-choc/60">
                    Jangan sampai melewatkan jadwal penting.
                  </p>
                </div>
                <Link
                  to="/calendar"
                  className="rounded-full bg-lav px-3 py-1.5 text-xs font-bold text-choc hover:brightness-95"
                >
                  Calendar ↗
                </Link>
              </div>

              {events.length === 0 ? (
                <Empty text="Belum ada jadwal. Tambahkan interview atau deadline di Calendar." />
              ) : (
                <ul className="space-y-3">
                  {events.map((event) => (
                    <li
                      key={event.id}
                      className="flex gap-3 rounded-2xl border border-choc/15 bg-[#FFFDF7] p-3 transition hover:border-sky"
                    >
                      <div className="flex min-w-14 flex-col items-center justify-center rounded-xl bg-butter px-2 py-2 text-center">
                        <span className="text-[10px] font-bold uppercase text-choc/60">
                          {new Date(event.starts_at).toLocaleDateString(
                            "id-ID",
                            { month: "short" },
                          )}
                        </span>
                        <span className="font-head text-2xl font-extrabold text-choc">
                          {new Date(event.starts_at).getDate()}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-choc">
                          {event.title}
                        </p>
                        <p className="mt-1 text-xs text-choc/60">
                          {new Date(event.starts_at).toLocaleString("id-ID", {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </p>
                        <span className="mt-2 inline-flex rounded-full bg-lav/70 px-2 py-1 text-[10px] font-bold text-choc">
                          {event.event_type}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Win>

            <Win title="recent_applications.exe">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <p className="font-head text-lg font-extrabold text-choc">
                    Recently added
                  </p>
                  <p className="text-xs text-choc/60">
                    Aktivitas lamaran terakhirmu.
                  </p>
                </div>
                <Link
                  to="/applications"
                  className="rounded-full bg-sky-soft px-3 py-1.5 text-xs font-bold text-sky-800 hover:brightness-95"
                >
                  Semua ↗
                </Link>
              </div>

              {recent.length === 0 ? (
                <Empty text="Belum ada lamaran. Mulai dari My Applications." />
              ) : (
                <ul className="space-y-2">
                  {recent.map((application) => (
                    <li
                      key={application.id}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-choc/10 bg-white/70 p-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-bold text-choc">
                          {application.position}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-choc/60">
                          {application.company_name}
                        </p>
                        <p className="mt-1 text-[10px] text-choc/50">
                          {application.applied_date || "Tanggal belum diisi"}
                        </p>
                      </div>
                      <Badge status={application.status} />
                    </li>
                  ))}
                </ul>
              )}
            </Win>
          </section>

          <section className="grid gap-5 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <Win title="quick_actions.exe">
                <div className="mb-4">
                  <p className="font-head text-lg font-extrabold text-choc">
                    What&apos;s next?
                  </p>
                  <p className="text-xs text-choc/60">
                    Shortcut untuk mengelola perjalanan kariermu.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {QUICK_ACTIONS.map((action) => {
                    const Icon = action.icon;

                    return (
                      <Link
                        key={action.label}
                        to={action.to}
                        className={`group flex items-center gap-3 rounded-2xl border-2 border-choc/15 p-3 transition hover:-translate-y-1 hover:border-choc hover:shadow-[3px_3px_0px_#49372E] ${action.color}`}
                      >
                        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-choc/20 bg-white/70 text-choc">
                          <Icon size={20} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-extrabold text-choc">
                            {action.label}
                          </p>
                          <p className="text-[11px] text-choc/60">
                            {action.description}
                          </p>
                        </div>
                        <ArrowUpRight
                          size={16}
                          className="shrink-0 text-choc/50 transition group-hover:-translate-y-1 group-hover:translate-x-1"
                        />
                      </Link>
                    );
                  })}
                </div>
              </Win>
            </div>

            <Win title="telegram_assistant.exe">
              <div className="flex items-start gap-3">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-sky-soft text-sky-800">
                  <Send size={23} />
                </div>
                <div>
                  <p className="font-head text-lg font-extrabold text-choc">
                    JOBBY Assistant
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-choc/65">
                    Pengingat deadline, interview, dan briefing harian
                    langsung dari Telegram.
                  </p>
                </div>
              </div>

              <div
                className={`mt-4 rounded-xl p-3 text-xs font-bold ${
                  tg
                    ? "bg-meadow/40 text-emerald-900"
                    : "bg-butter/60 text-amber-900"
                }`}
              >
                <span className="mr-2 inline-block h-2 w-2 rounded-full bg-current" />
                {tg ? "Telegram sudah terhubung" : "Telegram belum terhubung"}
              </div>

              <Link
                to="/telegram"
                className="btn-ghost mt-3 inline-flex w-full items-center justify-center gap-2"
              >
                {tg ? "Atur notifikasi" : "Hubungkan Telegram"}
                <ArrowUpRight size={15} />
              </Link>
            </Win>
          </section>

          <Win title="preparation_checklist.exe">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-head text-lg font-extrabold text-choc">
                  Little things to prepare
                </p>
                <p className="text-xs text-choc/60">
                  Checklist persiapan yang masih perlu diselesaikan.
                </p>
              </div>
              <Link
                to="/notes"
                className="rounded-full bg-meadow/50 px-3 py-1.5 text-xs font-bold text-choc hover:brightness-95"
              >
                Buka Notes ↗
              </Link>
            </div>

            {todo.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-meadow bg-meadow/15 p-5 text-center">
                <CheckCircle2
                  size={28}
                  className="mx-auto mb-2 text-emerald-700"
                />
                <p className="font-bold text-choc">
                  Semua checklist beres!
                </p>
                <p className="mt-1 text-xs text-choc/60">
                  Atau belum ada checklist yang dibuat.
                </p>
              </div>
            ) : (
              <ul className="grid gap-2 sm:grid-cols-2">
                {todo.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center gap-3 rounded-xl border border-choc/10 bg-[#FFFDF7] p-3"
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-butter text-choc">
                      <Clock3 size={14} />
                    </span>
                    <span className="text-sm font-medium text-choc">
                      {item.text}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Win>
        </>
      )}
    </div>
  );
}