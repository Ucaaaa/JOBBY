
import { FormEvent, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  Sparkles,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";
import { useAuth } from "../contexts/Auth";
import { Win } from "../components/ui";

export default function AuthPage({
  mode,
}: {
  mode: "login" | "register";
}) {
  const { user, login, register } = useAuth();
  const nav = useNavigate();

  const [f, setF] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const reg = mode === "register";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);

    try {
      if (reg) {
        const result = await register(
          f.name.trim(),
          f.email.trim(),
          f.password
        );

        if (result.needsEmailConfirmation) {
          setSuccess(
            "Akun berhasil dibuat! Silakan cek email untuk verifikasi sebelum login."
          );
          setF({
            name: "",
            email: f.email,
            password: "",
          });
          return;
        }
      } else {
        await login(f.email.trim(), f.password);
      }

      nav("/");
    } catch (err) {
      setError(
        (err as Error).message || "Terjadi kesalahan. Silakan coba lagi."
      );
    } finally {
      setBusy(false);
    }
  };

  const update =
    (key: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setF({ ...f, [key]: e.target.value });
    };

  return (
    <main className="sky-bg relative grid min-h-screen place-items-center overflow-hidden p-4 sm:p-8">
      <div className="pointer-events-none absolute left-[8%] top-[12%] rotate-12 text-5xl opacity-40">
        ✳
      </div>

      <div className="pointer-events-none absolute bottom-[12%] right-[8%] -rotate-12 text-6xl opacity-40">
        ✦
      </div>

      <div className="pointer-events-none absolute right-[15%] top-[18%] h-20 w-20 rounded-full border-2 border-choc/10" />

      <div className="pointer-events-none absolute bottom-[20%] left-[12%] h-12 w-12 rounded-full border-2 border-choc/10" />

      <div className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-[2rem] border-2 border-choc bg-paper shadow-[7px_7px_0px_#49352c] lg:grid-cols-2">
        <section className="relative flex min-h-[240px] flex-col justify-between overflow-hidden bg-bubble p-7 sm:p-10 lg:min-h-[620px]">
          <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full border-[35px] border-white/20" />

          <div className="absolute -bottom-20 -left-10 h-64 w-64 rounded-full border-[35px] border-white/20" />

          <div className="relative z-10">
            <Link to="/login" className="inline-flex items-center gap-2">
              <span className="grid h-10 w-10 place-items-center rounded-xl border-2 border-choc bg-butter font-head text-xl font-extrabold text-choc shadow-[3px_3px_0px_#49352c]">
                j
              </span>

              <span className="font-head text-2xl font-extrabold tracking-tight text-choc">
                jobby<span className="text-coral">✦</span>
              </span>
            </Link>

            <div className="mt-10 max-w-sm lg:mt-20">
              <span className="inline-flex items-center gap-2 rounded-full border border-choc/20 bg-paper/70 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-widest text-choc">
                <Sparkles size={12} />
                Your career companion
              </span>

              <h1 className="mt-5 font-head text-4xl font-extrabold leading-[1.1] text-choc sm:text-5xl">
                Your next chapter starts{" "}
                <span className="text-coral">here.</span>
              </h1>

              <p className="mt-4 max-w-xs text-sm leading-relaxed text-choc/70">
                Organize applications, prepare for interviews, and keep every
                little career milestone in one place.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 hidden lg:block">
            <div className="relative mx-auto max-w-xs rotate-[-3deg] rounded-2xl border-2 border-choc bg-paper p-5 shadow-[5px_5px_0px_#49352c]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-choc">
                  MY CAREER JOURNEY
                </span>
                <span className="text-xl">🌱</span>
              </div>

              <div className="mt-5 space-y-3">
                {[
                  ["Application sent", "bg-bubble"],
                  ["Interview scheduled", "bg-butter"],
                  ["Preparing for success", "bg-meadow/50"],
                ].map(([label, color], i) => (
                  <div key={label} className="flex items-center gap-3">
                    <div
                      className={`grid h-8 w-8 place-items-center rounded-lg border border-choc ${color}`}
                    >
                      <span className="text-xs font-extrabold text-choc">
                        {i + 1}
                      </span>
                    </div>

                    <span className="text-xs font-bold text-choc">
                      {label}
                    </span>

                    <span className="ml-auto text-xs text-meadow">✦</span>
                  </div>
                ))}
              </div>

              <div className="mt-5 h-2 overflow-hidden rounded-full border border-choc bg-white">
                <div className="h-full w-2/3 rounded-full bg-meadow" />
              </div>

              <p className="mt-2 text-right text-[10px] font-bold text-choc/50">
                ONE STEP AT A TIME
              </p>

              <span className="absolute -right-5 -top-5 rotate-12 rounded-lg border-2 border-choc bg-coral px-3 py-2 text-xs font-extrabold text-white shadow-[2px_2px_0px_#49352c]">
                YOU GOT THIS!
              </span>
            </div>
          </div>

          <p className="relative z-10 mt-8 text-[10px] font-bold uppercase tracking-widest text-choc/45">
            Your Career Journey, Organized.
          </p>
        </section>

        <section className="flex items-center justify-center p-6 sm:p-10 lg:p-12">
          <div className="w-full max-w-sm">
            <div className="mb-7">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border-2 border-choc bg-butter shadow-[3px_3px_0px_#49352c]">
                {reg ? (
                  <UserRound size={23} className="text-choc" />
                ) : (
                  <BriefcaseBusiness size={23} className="text-choc" />
                )}
              </div>

              <p className="text-xs font-extrabold uppercase tracking-widest text-coral">
                {reg ? "Create your account" : "Welcome back"}
              </p>

              <h2 className="mt-2 font-head text-3xl font-extrabold text-choc sm:text-4xl">
                {reg ? "Let's get started." : "Good to see you."}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-choc/55">
                {reg
                  ? "Buat akun dan mulai rapikan perjalanan kariermu."
                  : "Masuk kembali dan lanjutkan perjalanan kariermu."}
              </p>
            </div>

            <Win title={reg ? "buat_akun.exe" : "masuk.exe"}>
              <form onSubmit={submit} className="space-y-4">
                {reg && (
                  <label className="block space-y-1.5">
                    <span className="flex items-center gap-2 text-xs font-bold text-choc">
                      <UserRound size={14} />
                      Nama lengkap
                    </span>

                    <input
                      className="input w-full"
                      placeholder="Masukkan nama"
                      required
                      autoComplete="name"
                      value={f.name}
                      onChange={update("name")}
                    />
                  </label>
                )}

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-2 text-xs font-bold text-choc">
                    <Mail size={14} />
                    Email address
                  </span>

                  <input
                    className="input w-full"
                    type="email"
                    placeholder="nama@email.com"
                    required
                    autoComplete="email"
                    value={f.email}
                    onChange={update("email")}
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="flex items-center gap-2 text-xs font-bold text-choc">
                    <LockKeyhole size={14} />
                    Password
                  </span>

                  <div className="relative">
                    <input
                      className="input w-full pr-12"
                      type={showPassword ? "text" : "password"}
                      placeholder={
                        reg ? "Minimal 8 karakter" : "Masukkan password"
                      }
                      required
                      minLength={reg ? 8 : undefined}
                      autoComplete={
                        reg ? "new-password" : "current-password"
                      }
                      value={f.password}
                      onChange={update("password")}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-choc/45 transition hover:text-choc"
                      aria-label={
                        showPassword
                          ? "Sembunyikan password"
                          : "Tampilkan password"
                      }
                    >
                      {showPassword ? (
                        <EyeOff size={17} />
                      ) : (
                        <Eye size={17} />
                      )}
                    </button>
                  </div>
                </label>

                {!reg && (
                  <div className="flex justify-end">
                    <Link
                      className="text-xs font-bold text-coral underline decoration-dotted underline-offset-4 hover:text-choc"
                      to="/forgot-password"
                    >
                      Lupa password?
                    </Link>
                  </div>
                )}

                {error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-coral/30 bg-coral/10 px-3 py-2.5 text-xs leading-relaxed text-choc"
                  >
                    {error}
                  </p>
                )}

                {success && (
                  <p
                    role="status"
                    className="rounded-xl border border-meadow/40 bg-meadow/10 px-3 py-2.5 text-xs leading-relaxed text-choc"
                  >
                    {success}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn-primary flex w-full items-center justify-center gap-2 !py-3"
                  disabled={busy}
                >
                  {busy
                    ? "Memproses..."
                    : reg
                      ? "Buat akun"
                      : "Masuk ke JOBBY"}

                  {!busy && <ArrowRight size={16} />}
                </button>
              </form>

              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-choc/10" />

                <span className="text-[10px] font-bold uppercase tracking-wider text-choc/35">
                  OR
                </span>

                <div className="h-px flex-1 bg-choc/10" />
              </div>

              <p className="text-center text-sm text-choc/65">
                {reg ? "Sudah punya akun?" : "Belum punya akun?"}{" "}
                <Link
                  className="font-extrabold text-coral underline decoration-dotted underline-offset-4 hover:text-choc"
                  to={reg ? "/login" : "/register"}
                >
                  {reg ? "Masuk" : "Daftar sekarang"}
                </Link>
              </p>
            </Win>

            <p className="mt-5 text-center text-[10px] text-choc/40">
              Made for your next career milestone ✦
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
