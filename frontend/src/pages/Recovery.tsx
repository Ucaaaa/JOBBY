
import { FormEvent, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, Mail, LockKeyhole,
  Eye, EyeOff, ShieldCheck, Sparkles
} from "lucide-react";
import { api } from "../api";
import { Win } from "../components/ui";

export default function Recovery({
  mode,
}: {
  mode: "forgot" | "reset";
}) {
  const [sp] = useSearchParams();
  const nav = useNavigate();

  const [v, setV] = useState("");
  const [msg, setMsg] = useState("");
  const [link, setLink] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isForgot = mode === "forgot";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    setLink("");
    setBusy(true);

    try {
      if (isForgot) {
        const d = await api("/auth/forgot-password", {
          method: "POST",
          body: { email: v },
        });

        setMsg(d.message);
        if (d.dev_reset_link) setLink(d.dev_reset_link);
      } else {
        const token = sp.get("token");

        if (!token) {
          throw new Error("Token reset tidak ditemukan. Silakan minta tautan reset password yang baru.");
        }

        await api("/auth/reset-password", {
          method: "POST",
          body: {
            token,
            new_password: v,
          },
        });

        nav("/login", {
          replace: true,
          state: { passwordReset: true },
        });
      }
    } catch (x) {
      setErr((x as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="sky-bg relative grid min-h-screen place-items-center overflow-hidden p-4">
      <div className="pointer-events-none absolute left-[10%] top-[15%] rotate-12 text-5xl opacity-35">
        ✳
      </div>
      <div className="pointer-events-none absolute bottom-[15%] right-[10%] -rotate-12 text-6xl opacity-35">
        ✦
      </div>

      <div className="relative z-10 w-full max-w-md">
        <Link
          to="/login"
          className="mb-6 inline-flex items-center gap-2 text-sm font-bold text-choc/60 transition hover:text-choc"
        >
          <ArrowLeft size={16} /> Kembali ke login
        </Link>

        <div className="mb-6 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 font-head text-3xl font-extrabold tracking-tight text-choc"
          >
            jobby<span className="text-coral">✦</span>
          </Link>
          <p className="mt-1 text-xs text-choc/50">
            Your Career Journey, Organized.
          </p>
        </div>

        <Win title={isForgot ? "lupa_password.exe" : "password_baru.exe"}>
          <div className="mb-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-choc bg-butter shadow-[4px_4px_0px_#49352c]">
              {isForgot ? (
                <Mail size={27} className="text-choc" />
              ) : (
                <LockKeyhole size={27} className="text-choc" />
              )}
            </div>

            <h1 className="mt-5 font-head text-2xl font-extrabold text-choc sm:text-3xl">
              {isForgot ? "Forgot your password?" : "Create a new password."}
            </h1>

            <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-choc/55">
              {isForgot
                ? "Jangan khawatir. Masukkan email akunmu untuk mendapatkan instruksi reset password."
                : "Buat password baru yang kuat untuk kembali mengakses akun JOBBY-mu."}
            </p>
          </div>

          <form onSubmit={submit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="flex items-center gap-2 text-xs font-bold text-choc">
                {isForgot ? <Mail size={14} /> : <LockKeyhole size={14} />}
                {isForgot ? "Email address" : "New password"}
              </span>

              <div className="relative">
                <input
                  className={`input w-full ${!isForgot ? "pr-12" : ""}`}
                  required
                  value={v}
                  onChange={(e) => setV(e.target.value)}
                  aria-label={isForgot ? "Email" : "Password baru"}
                  type={
                    isForgot
                      ? "email"
                      : showPassword
                        ? "text"
                        : "password"
                  }
                  minLength={isForgot ? undefined : 8}
                  autoComplete={isForgot ? "email" : "new-password"}
                  placeholder={
                    isForgot
                      ? "nama@email.com"
                      : "Minimal 8 karakter"
                  }
                />

                {!isForgot && (
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-choc/45 hover:text-choc"
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                )}
              </div>

              {!isForgot && (
                <span className="block text-[10px] text-choc/45">
                  Gunakan minimal 8 karakter.
                </span>
              )}
            </label>

            {err && (
              <div role="alert" className="rounded-xl border border-coral/30 bg-coral/10 p-3 text-xs leading-relaxed text-choc">
                {err}
              </div>
            )}

            {msg && (
              <div role="status" className="rounded-xl border border-meadow bg-meadow/20 p-3 text-xs leading-relaxed text-choc">
                <div className="flex items-center gap-2 font-extrabold">
                  <ShieldCheck size={16} /> Permintaan berhasil
                </div>
                <p className="mt-1">{msg}</p>
              </div>
            )}

            {link && (
              <div className="rounded-xl border-2 border-choc bg-butter/60 p-3">
                <p className="mb-2 text-[10px] font-extrabold uppercase tracking-wider text-choc/60">
                  Development mode
                </p>
                <p className="mb-3 text-xs leading-relaxed text-choc/65">
                  Layanan email belum dikonfigurasi. Gunakan tautan reset berikut untuk melanjutkan.
                </p>
                <a
                  className="flex items-center justify-center gap-2 rounded-xl border-2 border-choc bg-paper px-3 py-2 text-xs font-extrabold text-choc transition hover:bg-coral hover:text-white"
                  href={link.replace(/^https?:\/\/[^/]+/, "")}
                >
                  Buka link reset <ArrowRight size={14} />
                </a>
              </div>
            )}

            <button
              className="btn-primary flex w-full items-center justify-center gap-2 !py-3"
              disabled={busy}
            >
              {busy
                ? "Memproses..."
                : isForgot
                  ? "Kirim instruksi reset"
                  : "Simpan password baru"}
              {!busy && <ArrowRight size={16} />}
            </button>
          </form>
        </Win>

        <div className="mt-5 flex items-center justify-center gap-2 text-[10px] font-semibold text-choc/40">
          <Sparkles size={12} />
          Your career journey is worth protecting.
        </div>
      </div>
    </main>
  );
}
