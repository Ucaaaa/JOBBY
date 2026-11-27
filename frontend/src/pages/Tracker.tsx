
import { useCallback, useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CalendarDays,
  GripVertical,
  History,
  Sparkles,
  X,
} from "lucide-react";
import { supabase } from "../supabase";
import { useAuth } from "../contexts/Auth";
import { STATUSES } from "../api";
import { Badge, Empty, Win } from "../components/ui";

const COLUMN_COLORS = [
  "bg-sky-soft",
  "bg-butter",
  "bg-lav",
  "bg-meadow/50",
  "bg-bubble/50",
  "bg-[#F8D6B6]",
  "bg-[#C8E5EC]",
  "bg-[#E5D9C9]",
  "bg-[#D8E4D0]",
];

type Application = {
  id: string;
  user_id: string;
  company_name: string;
  position: string;
  applied_date: string | null;
  status: string;
};

type StatusHistory = {
  id: string;
  from_status: string | null;
  to_status: string;
  changed_at: string;
};

type HistoryItem = {
  id: string;
  from: string | null;
  to: string;
  changed_at: string;
};

export default function Tracker() {
  const { user } = useAuth();

  const [cols, setCols] = useState<Record<string, Application[]>>({});
  const [err, setErr] = useState("");
  const [over, setOver] = useState("");
  const [detail, setDetail] = useState<{
    app: Application;
    history: HistoryItem[];
  } | null>(null);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [movingId, setMovingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user?.id) {
      setCols({});
      setLoading(false);
      return;
    }

    setLoading(true);
    setErr("");

    try {
      const { data, error } = await supabase
        .from("applications")
        .select("id, user_id, company_name, position, applied_date, status")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const grouped: Record<string, Application[]> = {};

      STATUSES.forEach((status) => {
        grouped[status] = [];
      });

      (data || []).forEach((application) => {
        if (grouped[application.status]) {
          grouped[application.status].push(application as Application);
        }
      });

      setCols(grouped);
    } catch (error) {
      setErr(
        error instanceof Error
          ? error.message
          : "Gagal memuat application tracker.",
      );
    } finally {
      setLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    load();
  }, [load]);

  const move = async (id: string, to: string) => {
    let app: Application | undefined;
    let from = "";

    for (const [status, list] of Object.entries(cols)) {
      const found = list.find((item) => item.id === id);

      if (found) {
        app = found;
        from = status;
        break;
      }
    }

    if (!app || from === to || movingId === id || !user?.id) return;

    setErr("");
    setMovingId(id);

    const previousCols = cols;

    setCols((current) => ({
      ...current,
      [from]: (current[from] || []).filter((item) => item.id !== id),
      [to]: [{ ...app!, status: to }, ...(current[to] || [])],
    }));

    try {
      const { error: updateError } = await supabase
        .from("applications")
        .update({ status: to })
        .eq("id", id)
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      const { error: historyError } = await supabase
        .from("application_status_history")
        .insert({
          application_id: id,
          from_status: from,
          to_status: to,
        });

      if (historyError) {
        setErr(
          "Status berhasil diubah, tetapi riwayat perubahan gagal disimpan: " +
            historyError.message,
        );
      }

      await load();
    } catch (error) {
      setErr(
        error instanceof Error
          ? error.message
          : "Gagal mengubah status lamaran.",
      );

      setCols(previousCols);
      await load();
    } finally {
      setMovingId(null);
    }
  };

  const open = async (application: Application) => {
    setErr("");
    setHistoryLoading(true);
    setDetail({ app: application, history: [] });

    try {
      const { data, error } = await supabase
        .from("application_status_history")
        .select("id, from_status, to_status, changed_at")
        .eq("application_id", application.id)
        .order("changed_at", { ascending: true });

      if (error) throw error;

      const history: HistoryItem[] = (data || []).map(
        (item: StatusHistory) => ({
          id: item.id,
          from: item.from_status,
          to: item.to_status,
          changed_at: item.changed_at,
        }),
      );

      setDetail({
        app: application,
        history,
      });
    } catch (error) {
      setErr(
        error instanceof Error
          ? error.message
          : "Gagal memuat riwayat status.",
      );
      setDetail(null);
    } finally {
      setHistoryLoading(false);
    }
  };

  const totalApplications = Object.values(cols).reduce(
    (total, list) => total + list.length,
    0,
  );

  return (
    <div className="space-y-6 pb-8">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-[#E7DDF8] p-6 shadow-[5px_5px_0px_#49372E] md:p-8">
        <div className="pointer-events-none absolute -right-4 -top-8 rotate-12 text-8xl text-violet-800/10">
          ✳
        </div>

        <div className="pointer-events-none absolute bottom-[-55px] right-24 h-36 w-36 rounded-full bg-white/30" />

        <div className="relative z-10 flex flex-wrap items-end justify-between gap-5">
          <div>
            <span className="mb-3 inline-flex items-center gap-2 rounded-full border border-choc/15 bg-white/60 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em] text-choc">
              <GripVertical size={13} />
              Visual progress board
            </span>

            <h1 className="font-head text-3xl font-extrabold text-choc md:text-5xl">
              Application Tracker
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-relaxed text-choc/65">
              Pindahkan kartu sesuai perkembangan proses rekrutmen. Satu
              board untuk melihat semua perjalanan lamaranmu.
            </p>
          </div>

          <div className="rounded-2xl border-2 border-choc bg-white/70 px-5 py-3 text-center shadow-[3px_3px_0px_#49372E]">
            <p className="text-[10px] font-bold uppercase tracking-wider text-choc/55">
              Total applications
            </p>
            <p className="font-head text-3xl font-extrabold text-choc">
              {totalApplications}
            </p>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-choc/15 bg-white/70 p-3 text-xs text-choc/65">
        <span className="inline-flex items-center gap-2 font-bold text-choc">
          <Sparkles size={15} className="text-amber-600" />
          How it works
        </span>
        <span>Drag kartu ke kolom status lain.</span>
        <span className="hidden text-choc/30 sm:inline">•</span>
        <span>Atau gunakan menu status di setiap kartu.</span>
        <span className="hidden text-choc/30 sm:inline">•</span>
        <span>Klik posisi untuk melihat riwayat.</span>
      </div>

      {err && (
        <p
          role="alert"
          className="rounded-xl border border-rose-300 bg-bubble/40 p-3 text-sm text-rose-900"
        >
          {err}
        </p>
      )}

      {loading ? (
        <Win title="application_tracker.exe">
          <Empty text="Memuat application tracker…" />
        </Win>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-5">
          {STATUSES.map((status, index) => {
            const applications = cols[status] || [];
            const isOver = over === status;

            return (
              <section
                key={status}
                onDragOver={(e) => {
                  e.preventDefault();
                  setOver(status);
                }}
                onDragLeave={(e) => {
                  if (
                    !e.currentTarget.contains(e.relatedTarget as Node)
                  ) {
                    setOver("");
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData("text/plain");
                  setOver("");

                  if (id) move(id, status);
                }}
                className={`flex w-[270px] shrink-0 flex-col rounded-2xl border-2 p-3 transition ${
                  isOver
                    ? "border-sky bg-sky-soft/70 shadow-[4px_4px_0px_#49372E]"
                    : "border-choc/20 bg-white/60"
                }`}
              >
                <div
                  className={`mb-3 rounded-xl border border-choc/15 p-3 ${COLUMN_COLORS[index % COLUMN_COLORS.length]}`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm font-extrabold text-choc">
                      {status}
                    </h2>

                    <span className="grid h-7 min-w-7 place-items-center rounded-full border border-choc/15 bg-white/70 px-2 text-xs font-extrabold text-choc">
                      {applications.length}
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] text-choc/55">
                    {applications.length === 1
                      ? "1 application"
                      : `${applications.length} applications`}
                  </p>
                </div>

                <div className="min-h-[180px] flex-1 space-y-3">
                  {applications.length === 0 ? (
                    <div className="grid min-h-[130px] place-items-center rounded-xl border-2 border-dashed border-choc/15 bg-white/40 p-4 text-center">
                      <div>
                        <GripVertical
                          size={20}
                          className="mx-auto mb-2 text-choc/25"
                        />
                        <p className="text-xs font-semibold text-choc/40">
                          Drop applications here
                        </p>
                      </div>
                    </div>
                  ) : (
                    applications.map((application) => (
                      <article
                        key={application.id}
                        draggable={movingId !== application.id}
                        onDragStart={(e) => {
                          e.dataTransfer.setData(
                            "text/plain",
                            application.id,
                          );
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        className={`group rounded-2xl border-2 border-choc/20 bg-[#FFFDF7] p-3 shadow-[2px_2px_0px_rgba(73,55,46,0.12)] transition hover:-translate-y-0.5 hover:border-choc/50 hover:shadow-[3px_3px_0px_#49372E] ${
                          movingId === application.id
                            ? "pointer-events-none opacity-50"
                            : "cursor-grab active:cursor-grabbing"
                        }`}
                      >
                        <div className="mb-3 flex items-start justify-between gap-2">
                          <span className="grid h-8 w-8 place-items-center rounded-xl bg-sky-soft text-sky-800">
                            <BriefcaseBusiness size={15} />
                          </span>

                          <span className="text-choc/25 transition group-hover:text-choc/60">
                            <GripVertical size={17} />
                          </span>
                        </div>

                        <button
                          className="block w-full text-left"
                          onClick={() => open(application)}
                          draggable={false}
                        >
                          <p className="font-head text-sm font-extrabold text-choc">
                            {application.position}
                          </p>

                          <p className="mt-1 text-xs text-choc/60">
                            {application.company_name}
                          </p>
                        </button>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 text-[10px] text-choc/50">
                            <CalendarDays size={11} />
                            {application.applied_date || "No date"}
                          </span>

                          <button
                            type="button"
                            onClick={() => open(application)}
                            className="text-[10px] font-bold text-sky-700 hover:underline"
                          >
                            History ↗
                          </button>
                        </div>

                        <select
                          className="input mt-3 !py-2 text-xs"
                          value={application.status}
                          disabled={movingId === application.id}
                          onChange={(e) =>
                            move(application.id, e.target.value)
                          }
                          aria-label={`Ubah status ${application.position}`}
                        >
                          {STATUSES.map((item) => (
                            <option key={item}>{item}</option>
                          ))}
                        </select>
                      </article>
                    ))
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}

      {detail && (
        <div
          className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-cocoa/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="history-title"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDetail(null);
          }}
        >
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-[1.75rem] border-2 border-choc bg-[#FFFDF7] shadow-[7px_7px_0px_#49372E]">
            <div className="flex items-start justify-between gap-3 border-b-2 border-choc/10 bg-lav p-5">
              <div>
                <span className="mb-2 inline-flex items-center gap-1 rounded-full bg-white/60 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-choc">
                  <History size={12} />
                  Status timeline
                </span>

                <h2
                  id="history-title"
                  className="font-head text-xl font-extrabold text-choc"
                >
                  Application history
                </h2>

                <p className="mt-1 text-sm font-semibold text-choc/70">
                  {detail.app.position}
                </p>

                <p className="text-xs text-choc/55">
                  {detail.app.company_name}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setDetail(null)}
                className="rounded-xl border border-choc/20 bg-white/60 p-2 text-choc hover:bg-white"
                aria-label="Tutup riwayat"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-5">
              {historyLoading ? (
                <Empty text="Memuat riwayat status…" />
              ) : detail.history.length === 0 ? (
                <Empty text="Belum ada riwayat status." />
              ) : (
                <ol className="space-y-4">
                  {detail.history.map((item, index) => (
                    <li
                      key={item.id}
                      className="relative flex gap-3"
                    >
                      <div className="flex flex-col items-center">
                        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-choc/15 bg-sky-soft text-sky-800">
                          <History size={14} />
                        </span>

                        {index !== detail.history.length - 1 && (
                          <span className="my-1 min-h-6 w-0.5 flex-1 bg-choc/15" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pb-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge status={item.to} />

                          {item.from && (
                            <span className="text-[10px] text-choc/50">
                              dari {item.from}
                            </span>
                          )}
                        </div>

                        <p className="mt-1 text-xs text-choc/60">
                          {new Date(item.changed_at).toLocaleString(
                            "id-ID",
                            {
                              dateStyle: "medium",
                              timeStyle: "short",
                            },
                          )}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            <div className="border-t border-choc/10 p-4">
              <button
                className="btn-ghost w-full"
                onClick={() => setDetail(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
