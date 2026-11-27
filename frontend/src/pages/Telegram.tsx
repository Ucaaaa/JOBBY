
import { useCallback, useEffect, useState } from "react";
import {
  Send,
  Bell,
  BellRing,
  Link2,
  Unlink,
  Copy,
  Clock3,
  CalendarClock,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../supabase";
import { Win } from "../components/ui";

type Preferences = {
  reminder_days: number[];
  briefing_time: string;
  telegram_notifications: boolean;
};

const DEFAULT_SETTINGS: Preferences = {
  reminder_days: [3, 1, 0],
  briefing_time: "08:00",
  telegram_notifications: true,
};

export default function Telegram() {
  const [userId, setUserId] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [code, setCode] = useState("");
  const [s, setS] = useState<Preferences>(DEFAULT_SETTINGS);
  const [err, setErr] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setErr("");

    try {
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError) throw authError;

      if (!user) {
        throw new Error("Sesi login tidak ditemukan. Silakan login kembali.");
      }

      setUserId(user.id);

      const [accountResult, preferenceResult] = await Promise.all([
        supabase
          .from("telegram_accounts")
          .select("id")
          .eq("user_id", user.id)
          .maybeSingle(),

        supabase
          .from("user_preferences")
          .select(
            "reminder_days, briefing_time, telegram_notifications"
          )
          .eq("user_id", user.id)
          .maybeSingle(),
      ]);

      if (accountResult.error) throw accountResult.error;
      if (preferenceResult.error) throw preferenceResult.error;

      setConnected(Boolean(accountResult.data));

      if (preferenceResult.data) {
        const data = preferenceResult.data;

        const reminderDays =
          typeof data.reminder_days === "string"
            ? data.reminder_days
                .split(",")
                .filter(Boolean)
                .map(Number)
            : [];

        setS({
          reminder_days: reminderDays,
          briefing_time: data.briefing_time || "08:00",
          telegram_notifications: Boolean(
            data.telegram_notifications
          ),
        });
      } else {
        setS(DEFAULT_SETTINGS);
      }
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const save = async (patch: Partial<Preferences>) => {
    if (!userId) {
      setErr("Pengguna belum terautentikasi.");
      return;
    }

    const next = { ...s, ...patch };

    setS(next);
    setErr("");
    setSuccess("");
    setSaving(true);

    try {
      const { error } = await supabase
        .from("user_preferences")
        .upsert(
          {
            user_id: userId,
            reminder_days: [...next.reminder_days]
              .sort((a, b) => b - a)
              .join(","),
            briefing_time: next.briefing_time,
            telegram_notifications: next.telegram_notifications,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "user_id" }
        );

      if (error) throw error;

      setSuccess("Pengaturan berhasil disimpan.");
    } catch (e) {
      setErr((e as Error).message);
      await load();
    } finally {
      setSaving(false);
    }
  };

  const generateCode = async () => {
    setErr("");
    setSuccess("");
    setGenerating(true);
    setCode("");

    try {
      const { data, error } = await supabase.functions.invoke(
        "telegram-link-code",
        {
          method: "POST",
          body: {},
        }
      );

      if (error) throw error;

      if (!data?.code) {
        throw new Error(
          data?.error || "Server tidak mengembalikan kode pairing."
        );
      }

      setCode(data.code);
      setSuccess("Kode pairing berhasil dibuat.");
    } catch (e) {
      setErr(
        (e as Error).message ||
          "Gagal membuat kode pairing. Periksa konfigurasi Edge Function."
      );
    } finally {
      setGenerating(false);
    }
  };

  const disconnect = async () => {
    if (
      !window.confirm(
        "Putuskan koneksi akun Telegram dari JOBBY?"
      )
    ) {
      return;
    }

    if (!userId) return;

    setErr("");
    setSuccess("");

    try {
      const { error } = await supabase
        .from("telegram_accounts")
        .delete()
        .eq("user_id", userId);

      if (error) throw error;

      setConnected(false);
      setCode("");
      setSuccess("Akun Telegram berhasil diputuskan.");
    } catch (e) {
      setErr((e as Error).message);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setSuccess("Kode pairing berhasil disalin.");
    } catch {
      setErr(
        "Kode tidak dapat disalin otomatis. Silakan salin secara manual."
      );
    }
  };

  const toggleDay = (day: number, checked: boolean) => {
    const current = s.reminder_days || [];

    const next = checked
      ? [...current, day]
      : current.filter((item) => item !== day);

    save({
      reminder_days: [...new Set(next)].sort((a, b) => b - a),
    });
  };

  if (loading) {
    return (
      <div className="grid min-h-64 place-items-center">
        <div className="text-center">
          <RefreshCw
            className="mx-auto animate-spin text-choc"
            size={28}
          />
          <p className="mt-3 text-sm font-semibold text-choc/60">
            Loading Telegram settings...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-bubble/50 p-6 shadow-[5px_5px_0px_#49352c] sm:p-8">
        <div className="absolute -right-3 -top-5 rotate-12 text-[110px] opacity-15">
          ✈️
        </div>

        <div className="relative z-10 max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-choc bg-paper px-3 py-1 text-xs font-bold uppercase tracking-wider text-choc">
            <Send size={13} /> Smart integration
          </span>

          <h1 className="mt-4 font-head text-4xl font-extrabold text-choc sm:text-5xl">
            JOBBY <span className="text-coral">Bot.</span>
          </h1>

          <p className="mt-3 max-w-md text-sm leading-relaxed text-choc/75">
            Bawa asisten kariermu ke Telegram. Pantau lamaran,
            dapatkan reminder, dan kelola perjalanan karier
            langsung dari chat.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-xl border-2 border-choc bg-paper px-4 py-2 text-sm font-extrabold text-choc">
            {connected ? (
              <>
                <CheckCircle2 size={16} className="text-meadow" />
                Connected
              </>
            ) : (
              <>
                <Link2 size={16} />
                Not connected
              </>
            )}
          </div>
        </div>
      </section>

      {err && (
        <div
          role="alert"
          className="rounded-xl border-2 border-coral bg-coral/10 p-3 text-sm text-choc"
        >
          {err}
        </div>
      )}

      {success && (
        <div
          role="status"
          className="rounded-xl border border-meadow bg-meadow/20 p-3 text-sm text-choc"
        >
          {success}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <Win title="telegram_connection.exe">
          <div className="flex items-center gap-3">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-choc bg-bubble shadow-[3px_3px_0px_#49352c]">
              <Send size={26} className="text-choc" />
            </div>

            <div>
              <h2 className="font-head text-xl font-extrabold text-choc">
                Telegram account
              </h2>
              <p className="text-xs text-choc/55">
                Connect your account to JOBBY
              </p>
            </div>
          </div>

          {connected ? (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border-2 border-meadow bg-meadow/20 p-4">
                <div className="flex items-center gap-2 font-bold text-choc">
                  <CheckCircle2 size={18} />
                  Akun berhasil terhubung!
                </div>

                <p className="mt-1 text-xs leading-relaxed text-choc/65">
                  JOBBY Assistant siap membantu mengelola
                  aktivitas lamaran dan mengirimkan notifikasi.
                </p>
              </div>

              <button
                className="btn-ghost flex w-full items-center justify-center gap-2 text-coral"
                onClick={disconnect}
              >
                <Unlink size={15} />
                Putuskan koneksi
              </button>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-choc/15 bg-butter/40 p-4">
                <p className="text-sm font-bold text-choc">
                  Cara menghubungkan akun
                </p>

                <ol className="mt-3 space-y-3 text-xs leading-relaxed text-choc/75">
                  <li className="flex gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-choc bg-paper font-extrabold">
                      1
                    </span>
                    <span>
                      Buat kode pairing melalui tombol di bawah.
                    </span>
                  </li>

                  <li className="flex gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-choc bg-paper font-extrabold">
                      2
                    </span>
                    <span>
                      Buka Telegram dan cari bot JOBBY.
                    </span>
                  </li>

                  <li className="flex gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-choc bg-paper font-extrabold">
                      3
                    </span>
                    <span>
                      Kirim perintah{" "}
                      <code className="rounded bg-white px-1.5 py-0.5 font-bold text-coral">
                        /start KODE
                      </code>{" "}
                      ke bot.
                    </span>
                  </li>

                  <li className="flex gap-2">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-choc bg-paper font-extrabold">
                      4
                    </span>
                    <span>
                      Kembali ke JOBBY dan periksa status koneksi.
                    </span>
                  </li>
                </ol>
              </div>

              <button
                className="btn-primary flex w-full items-center justify-center gap-2"
                onClick={generateCode}
                disabled={generating}
              >
                <Link2 size={16} />
                {generating ? "Membuat kode..." : "Buat kode pairing"}
              </button>

              {code && (
                <div className="rounded-2xl border-2 border-choc bg-butter p-4 text-center">
                  <p className="text-[10px] font-extrabold uppercase tracking-widest text-choc/55">
                    Your pairing code
                  </p>

                  <p className="my-3 font-head text-4xl font-extrabold tracking-[0.2em] text-choc">
                    {code}
                  </p>

                  <button
                    className="btn-ghost mx-auto flex items-center gap-2 !px-3 !py-2 text-xs"
                    onClick={copyCode}
                  >
                    <Copy size={13} />
                    Salin kode
                  </button>

                  <p className="mt-3 text-[11px] text-choc/55">
                    Kode berlaku 10 menit dan hanya dapat
                    digunakan sekali.
                  </p>
                </div>
              )}

              {code && (
                <button
                  className="btn-ghost flex w-full items-center justify-center gap-2"
                  onClick={load}
                >
                  <RefreshCw size={14} />
                  Periksa status koneksi
                </button>
              )}
            </div>
          )}
        </Win>

        <Win title="assistant_features.exe">
          <h2 className="font-head text-xl font-extrabold text-choc">
            Your career companion
          </h2>

          <p className="mt-1 text-xs text-choc/55">
            Fitur yang bisa kamu akses melalui Telegram.
          </p>

          <div className="mt-5 space-y-3">
            {[
              {
                icon: <BellRing size={18} />,
                title: "Application reminders",
                desc: "Pengingat jadwal lamaran dan tahapan seleksi.",
                color: "bg-butter",
              },
              {
                icon: <CalendarClock size={18} />,
                title: "Daily briefing",
                desc: "Ringkasan agenda dan aktivitas karier.",
                color: "bg-bubble",
              },
              {
                icon: <ListIcon />,
                title: "Quick updates",
                desc: "Perbarui status lamaran dan catatan melalui chat.",
                color: "bg-meadow/40",
              },
              {
                icon: <ShieldCheck size={18} />,
                title: "Personal assistant",
                desc: "Akses informasi perjalanan lamaranmu.",
                color: "bg-lavender",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="flex items-center gap-3 rounded-xl border border-choc/15 bg-paper p-3"
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-choc/15 ${item.color}`}
                >
                  {item.icon}
                </div>

                <div>
                  <p className="text-sm font-extrabold text-choc">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-choc/55">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Win>
      </div>

      <Win title="notification_preferences.exe">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-choc bg-butter">
            <Bell size={22} className="text-choc" />
          </div>

          <div>
            <h2 className="font-head text-xl font-extrabold text-choc">
              Notification settings
            </h2>
            <p className="text-xs text-choc/55">
              Atur kapan JOBBY mengirimkan pengingat.
            </p>
          </div>
        </div>

        <div className="space-y-5">
          <label className="flex cursor-pointer items-center justify-between gap-4 rounded-xl border-2 border-choc/15 bg-paper p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-bubble">
                <BellRing size={18} />
              </div>

              <div>
                <p className="text-sm font-extrabold text-choc">
                  Notifications
                </p>
                <p className="text-xs text-choc/55">
                  Aktifkan notifikasi Telegram.
                </p>
              </div>
            </div>

            <input
              type="checkbox"
              className="h-5 w-5 accent-sky"
              checked={s.telegram_notifications}
              disabled={saving}
              onChange={(e) =>
                save({
                  telegram_notifications: e.target.checked,
                })
              }
            />
          </label>

          <div>
            <div className="mb-3 flex items-center gap-2">
              <CalendarClock size={17} className="text-choc" />
              <div>
                <p className="text-sm font-extrabold text-choc">
                  Reminder schedule
                </p>
                <p className="text-xs text-choc/55">
                  Pilih waktu pengingat sebelum jadwal.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[3, 1, 0].map((d) => {
                const active = s.reminder_days.includes(d);

                return (
                  <label
                    key={d}
                    className={`flex cursor-pointer flex-col items-center gap-2 rounded-xl border-2 p-4 text-center transition ${
                      active
                        ? "border-choc bg-butter shadow-[3px_3px_0px_#49352c]"
                        : "border-choc/15 bg-paper hover:bg-bubble/20"
                    }`}
                  >
                    <span className="font-head text-2xl font-extrabold text-choc">
                      H-{d}
                    </span>

                    <span className="text-[10px] font-bold text-choc/55">
                      {d === 0 ? "Hari H" : `${d} hari sebelumnya`}
                    </span>

                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-sky"
                      checked={active}
                      disabled={saving}
                      onChange={(e) => toggleDay(d, e.target.checked)}
                    />
                  </label>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl border-2 border-choc/15 bg-lavender/30 p-4">
            <label className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-paper">
                  <Clock3 size={19} />
                </div>

                <div>
                  <p className="text-sm font-extrabold text-choc">
                    Daily briefing
                  </p>
                  <p className="text-xs text-choc/55">
                    Waktu pengiriman ringkasan harian.
                  </p>
                </div>
              </div>

              <input
                type="time"
                className="input w-auto"
                value={s.briefing_time}
                disabled={saving}
                onChange={(e) => {
                  setS((prev) => ({
                    ...prev,
                    briefing_time: e.target.value,
                  }));
                }}
                onBlur={() => {
                  if (s.briefing_time) {
                    save({ briefing_time: s.briefing_time });
                  }
                }}
              />
            </label>
          </div>
        </div>

        <p className="mt-5 flex items-center gap-2 text-[11px] text-choc/50">
          <ShieldCheck size={13} />
          {saving
            ? "Menyimpan pengaturan..."
            : "Pengaturan disimpan otomatis setelah diubah."}
        </p>
      </Win>
    </div>
  );
}

function ListIcon() {
  return <Sparkles size={18} />;
}
