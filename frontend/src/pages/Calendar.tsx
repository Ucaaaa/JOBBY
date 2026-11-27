import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  CalendarDays,
  Clock3,
  MapPin,
  Trash2,
  X,
  Pencil,
} from "lucide-react";
import { api } from "../api";
import { Win } from "../components/ui";

const TYPES = [
  "Interview",
  "Assessment Test",
  "Application Deadline",
  "Document Submission",
  "Follow-up",
  "Other",
];

const TYPE_COLORS: Record<string, string> = {
  Interview: "bg-sky-soft text-sky-900 border-sky-300",
  "Assessment Test": "bg-lav text-violet-900 border-violet-300",
  "Application Deadline": "bg-bubble/70 text-rose-900 border-rose-300",
  "Document Submission": "bg-meadow/60 text-emerald-900 border-emerald-300",
  "Follow-up": "bg-butter text-amber-900 border-amber-300",
  Other: "bg-[#E8E0D6] text-choc border-choc/20",
};

const pad = (n: number) => String(n).padStart(2, "0");

const iso = (date: Date) =>
  `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

export default function CalendarPage() {
  const [cur, setCur] = useState(new Date());
  const [view, setView] = useState<"month" | "week">("month");
  const [events, setEvents] = useState<any[]>([]);
  const [form, setForm] = useState<any | null>(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const y = cur.getFullYear();
  const m = cur.getMonth();

  const ws = new Date(
    y,
    m,
    cur.getDate() - cur.getDay(),
  );

  const range =
    view === "month"
      ? [new Date(y, m, 1), new Date(y, m + 1, 0)]
      : [
          ws,
          new Date(
            ws.getFullYear(),
            ws.getMonth(),
            ws.getDate() + 6,
          ),
        ];

  const from = iso(range[0]);
  const to = iso(range[1]);

  const cells: (Date | null)[] =
    view === "month"
      ? [
          ...Array(range[0].getDay()).fill(null),
          ...Array.from(
            { length: range[1].getDate() },
            (_, i) => new Date(y, m, i + 1),
          ),
        ]
      : Array.from(
          { length: 7 },
          (_, i) =>
            new Date(
              ws.getFullYear(),
              ws.getMonth(),
              ws.getDate() + i,
            ),
        );

  const title =
    view === "month"
      ? cur.toLocaleDateString("id-ID", {
          month: "long",
          year: "numeric",
        })
      : `${range[0].toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
        })} – ${range[1].toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })}`;

  const load = useCallback(() => {
    setLoading(true);

    api(`/events?from=${from}T00:00&to=${to}T23:59`)
      .then((d) => setEvents(d.events || []))
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [from, to]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) {
      setForm(blank(new Date()));
    }
  }, []);

  const shift = (amount: number) => {
    setCur(
      view === "month"
        ? new Date(y, m + amount, 1)
        : new Date(y, m, cur.getDate() + 7 * amount),
    );
  };

  function blank(date: Date) {
    return {
      title: "",
      event_type: "Interview",
      date: iso(date),
      time: "09:00",
      location: "",
      description: "",
    };
  }

  const edit = (event: any) => {
    setErr("");
    setForm({
      id: event.id,
      title: event.title,
      event_type: event.event_type,
      date: event.starts_at.slice(0, 10),
      time: event.starts_at.slice(11, 16),
      location: event.location || "",
      description: event.description || "",
    });
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setErr("");
    setSaving(true);

    const { id, date, time, ...rest } = form;

    try {
      await api(id ? `/events/${id}` : "/events", {
        method: id ? "PUT" : "POST",
        body: {
          ...rest,
          starts_at: `${date}T${time || "09:00"}`,
        },
      });

      setForm(null);
      load();
    } catch (error) {
      setErr((error as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const del = async () => {
    if (!window.confirm("Hapus jadwal ini?")) return;

    setErr("");

    try {
      await api(`/events/${form.id}`, {
        method: "DELETE",
      });

      setForm(null);
      load();
    } catch (error) {
      setErr((error as Error).message);
    }
  };

  const field = (key: string) => ({
    value: form?.[key] ?? "",
    onChange: (e: React.ChangeEvent<any>) =>
      setForm({ ...form, [key]: e.target.value }),
  });

  const todayKey = iso(new Date());

  const selectedDateEvents = events.filter((event) =>
    event.starts_at.startsWith(todayKey),
  );

  const closeForm = () => {
    setForm(null);
    setErr("");
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-[#DDF1FF] p-6 shadow-[5px_5px_0px_#49372E] md:p-8">
        <div className="pointer-events-none absolute -right-5 -top-10 rotate-12 text-8xl text-sky-800/10">
          ✳
        </div>

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-choc/15 bg-white/60 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-choc">
              <CalendarDays size={13} />
              Plan your next move
            </span>
            <h1 className="font-head text-3xl font-extrabold text-choc md:text-5xl">
              Calendar
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-relaxed text-choc/65">
              Interview, assessment, deadline, dan agenda penting lainnya.
              Keep every opportunity on your radar.
            </p>
          </div>

          <button
            className="btn-primary inline-flex items-center gap-2"
            onClick={() => {
              setErr("");
              setForm(blank(new Date()));
            }}
          >
            <Plus size={16} />
            Tambah jadwal
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-choc/50 bg-butter p-4">
          <p className="text-xs font-bold text-choc/65">Total agenda</p>
          <p className="mt-1 font-head text-3xl font-extrabold text-choc">
            {events.length}
          </p>
        </div>

        <div className="rounded-2xl border-2 border-choc/50 bg-sky-soft p-4">
          <p className="text-xs font-bold text-choc/65">Agenda hari ini</p>
          <p className="mt-1 font-head text-3xl font-extrabold text-choc">
            {selectedDateEvents.length}
          </p>
        </div>

        <div className="col-span-2 rounded-2xl border-2 border-choc/50 bg-lav p-4 sm:col-span-1">
          <p className="text-xs font-bold text-choc/65">Tampilan aktif</p>
          <p className="mt-1 font-head text-2xl font-extrabold text-choc">
            {view === "month" ? "Monthly" : "Weekly"}
          </p>
        </div>
      </section>

      {err && !form && (
        <p
          role="alert"
          className="rounded-xl border border-rose-300 bg-bubble/40 p-3 text-sm text-rose-900"
        >
          {err}
        </p>
      )}

      <Win title="career_calendar.exe">
        <div className="mb-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-head text-xl font-extrabold capitalize text-choc">
                {title}
              </p>
              <p className="mt-1 text-xs text-choc/55">
                Atur dan pantau semua agenda rekrutmenmu.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-ghost !px-3"
                onClick={() => shift(-1)}
                aria-label="Periode sebelumnya"
              >
                <ChevronLeft size={17} />
              </button>

              <button
                type="button"
                className="btn-ghost !px-3"
                onClick={() => setCur(new Date())}
              >
                Hari ini
              </button>

              <button
                type="button"
                className="btn-ghost !px-3"
                onClick={() => shift(1)}
                aria-label="Periode berikutnya"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-xl border-2 border-choc/15 bg-[#F6F0E7] p-1">
              <button
                type="button"
                onClick={() => setView("month")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                  view === "month"
                    ? "border border-choc/20 bg-butter text-choc shadow-sm"
                    : "text-choc/55 hover:text-choc"
                }`}
              >
                Bulanan
              </button>
              <button
                type="button"
                onClick={() => setView("week")}
                className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                  view === "week"
                    ? "border border-choc/20 bg-butter text-choc shadow-sm"
                    : "text-choc/55 hover:text-choc"
                }`}
              >
                Mingguan
              </button>
            </div>

            <span className="text-xs text-choc/50">
              {loading ? "Memuat agenda..." : `${events.length} agenda`}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <div className="min-w-[640px]">
            <div className="mb-2 grid grid-cols-7 gap-2 text-center">
              {["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"].map(
                (day) => (
                  <div
                    key={day}
                    className="rounded-lg bg-[#F6F0E7] py-2 text-xs font-extrabold text-choc/65"
                  >
                    {day}
                  </div>
                ),
              )}
            </div>

            <div className="grid grid-cols-7 gap-2">
              {cells.map((date, index) => {
                if (!date) {
                  return (
                    <div
                      key={`blank-${index}`}
                      className="min-h-[100px]"
                    />
                  );
                }

                const key = iso(date);
                const dayEvents = events
                  .filter((event) => event.starts_at.startsWith(key))
                  .sort((a, b) =>
                    a.starts_at.localeCompare(b.starts_at),
                  );

                const isToday = key === todayKey;

                return (
                  <div
                    key={key}
                    onClick={() => {
                      setErr("");
                      setForm(blank(date));
                    }}
                    className={`group min-h-[105px] cursor-pointer rounded-xl border-2 p-2 transition hover:-translate-y-0.5 hover:border-choc/50 hover:shadow-[2px_2px_0px_#49372E] ${
                      view === "week" ? "min-h-[220px]" : ""
                    } ${
                      isToday
                        ? "border-sky bg-sky-soft/60"
                        : "border-choc/10 bg-white/60"
                    }`}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <span
                        className={`grid h-7 w-7 place-items-center rounded-full text-xs font-extrabold ${
                          isToday
                            ? "bg-sky text-white"
                            : "text-choc/70"
                        }`}
                      >
                        {date.getDate()}
                      </span>

                      {dayEvents.length > 0 && (
                        <span className="rounded-full bg-butter px-2 py-0.5 text-[9px] font-extrabold text-choc">
                          {dayEvents.length}
                        </span>
                      )}
                    </div>

                    <div className="space-y-1">
                      {dayEvents.map((event) => (
                        <button
                          key={event.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            edit(event);
                          }}
                          className={`block w-full truncate rounded-md border px-1.5 py-1 text-left text-[10px] font-bold transition hover:brightness-95 ${
                            TYPE_COLORS[event.event_type] ||
                            TYPE_COLORS.Other
                          }`}
                          title={`${event.starts_at.slice(11, 16)} ${event.title}`}
                        >
                          {event.starts_at.slice(11, 16)} {event.title}
                        </button>
                      ))}

                      {view === "month" && dayEvents.length > 2 && (
                        <p className="px-1 text-[9px] font-bold text-choc/50">
                          +{dayEvents.length - 2} lainnya
                        </p>
                      )}
                    </div>

                    {dayEvents.length === 0 && view === "week" && (
                      <p className="mt-4 text-center text-[10px] text-choc/25">
                        No events
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2 border-t border-choc/10 pt-4">
          {TYPES.map((type) => (
            <span
              key={type}
              className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                TYPE_COLORS[type]
              }`}
            >
              {type}
            </span>
          ))}
        </div>
      </Win>

      <section className="rounded-2xl border-2 border-choc/50 bg-[#FFFDF7] p-4 shadow-[3px_3px_0px_#49372E]">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <p className="font-head text-lg font-extrabold text-choc">
              Today&apos;s agenda
            </p>
            <p className="text-xs text-choc/55">
              {new Date().toLocaleDateString("id-ID", {
                weekday: "long",
                day: "numeric",
                month: "long",
              })}
            </p>
          </div>
          <CalendarDays size={21} className="text-sky-700" />
        </div>

        {selectedDateEvents.length === 0 ? (
          <p className="rounded-xl bg-sky-soft/40 p-4 text-center text-xs text-choc/55">
            Tidak ada agenda untuk hari ini. Enjoy your free time!
          </p>
        ) : (
          <ul className="space-y-2">
            {selectedDateEvents.map((event) => (
              <li
                key={event.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-choc/10 bg-white p-3"
              >
                <div className="min-w-0">
                  <p className="font-bold text-choc">{event.title}</p>
                  <p className="mt-1 flex flex-wrap items-center gap-3 text-xs text-choc/55">
                    <span className="inline-flex items-center gap-1">
                      <Clock3 size={12} />
                      {event.starts_at.slice(11, 16)}
                    </span>
                    {event.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin size={12} />
                        {event.location}
                      </span>
                    )}
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 text-[10px] font-bold ${
                    TYPE_COLORS[event.event_type] || TYPE_COLORS.Other
                  }`}
                >
                  {event.event_type}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {form && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-cocoa/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="event-form-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <form onSubmit={save} className="my-auto w-full max-w-lg">
            <div className="overflow-hidden rounded-[1.75rem] border-2 border-choc bg-[#FFFDF7] shadow-[7px_7px_0px_#49372E]">
              <div className="flex items-start justify-between gap-3 border-b-2 border-choc/10 bg-butter p-5">
                <div>
                  <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-white/60 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-choc">
                    <CalendarDays size={12} />
                    Event planner
                  </span>
                  <h2
                    id="event-form-title"
                    className="font-head text-2xl font-extrabold text-choc"
                  >
                    {form.id ? "Edit jadwal" : "Jadwal baru"}
                  </h2>
                  <p className="mt-1 text-xs text-choc/60">
                    Catat agenda penting agar tidak terlewat.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={closeForm}
                  className="rounded-xl border border-choc/20 bg-white/60 p-2 text-choc hover:bg-white"
                  aria-label="Tutup formulir"
                >
                  <X size={17} />
                </button>
              </div>

              <div className="grid gap-4 p-5">
                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Judul agenda *
                  <input
                    className="input"
                    placeholder="Contoh: Interview Data Analyst"
                    required
                    {...field("title")}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Jenis agenda
                  <select className="input" {...field("event_type")}>
                    {TYPES.map((type) => (
                      <option key={type}>{type}</option>
                    ))}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="space-y-1.5 text-xs font-bold text-choc">
                    Tanggal *
                    <input
                      type="date"
                      required
                      className="input"
                      {...field("date")}
                    />
                  </label>

                  <label className="space-y-1.5 text-xs font-bold text-choc">
                    Waktu
                    <input
                      type="time"
                      className="input"
                      {...field("time")}
                    />
                  </label>
                </div>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Lokasi atau link meeting
                  <input
                    className="input"
                    placeholder="Contoh: Google Meet atau Jakarta"
                    {...field("location")}
                  />
                </label>

                <label className="space-y-1.5 text-xs font-bold text-choc">
                  Deskripsi
                  <textarea
                    className="input min-h-[100px] resize-y"
                    rows={3}
                    placeholder="Tambahkan catatan persiapan atau detail agenda..."
                    {...field("description")}
                  />
                </label>
              </div>

              {err && (
                <p
                  role="alert"
                  className="mx-5 rounded-xl border border-rose-300 bg-bubble/40 p-3 text-sm text-rose-900"
                >
                  {err}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-choc/10 p-5">
                {form.id ? (
                  <button
                    type="button"
                    className="btn-ghost inline-flex items-center gap-2 text-rose-800"
                    onClick={del}
                    disabled={saving}
                  >
                    <Trash2 size={15} />
                    Hapus
                  </button>
                ) : (
                  <span />
                )}

                <div className="flex gap-2">
                  <button
                    type="button"
                    className="btn-ghost"
                    onClick={closeForm}
                    disabled={saving}
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="btn-primary inline-flex items-center gap-2"
                    disabled={saving}
                  >
                    <Pencil size={15} />
                    {saving ? "Menyimpan..." : "Simpan jadwal"}
                  </button>
                </div>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}