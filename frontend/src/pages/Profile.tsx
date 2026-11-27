
import { FormEvent, useState } from "react";
import {
  UserRound, Mail, LockKeyhole, Save, ShieldCheck,
  Sparkles, Eye, EyeOff, KeyRound
} from "lucide-react";
import { api } from "../api";
import { useAuth } from "../contexts/Auth";
import { Win } from "../components/ui";

export default function Profile() {
  const { user, setUser } = useAuth();

  const [p, setP] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  const [pw, setPw] = useState({
    old_password: "",
    new_password: "",
  });

  const [showOld, setShowOld] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    setSavingProfile(true);

    try {
      const d = await api("/auth/profile", {
        method: "PUT",
        body: p,
      });
      setUser(d.user);
      setMsg("Informasi profil berhasil diperbarui.");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setMsg("");
    setSavingPassword(true);

    try {
      await api("/auth/change-password", {
        method: "PUT",
        body: pw,
      });
      setPw({ old_password: "", new_password: "" });
      setMsg("Password berhasil diperbarui.");
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSavingPassword(false);
    }
  };

  const initial = (p.name || p.email || "U").charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-3xl space-y-7">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-bubble/40 p-6 shadow-[5px_5px_0px_#49352c] sm:p-8">
        <div className="absolute -right-3 -top-5 rotate-12 text-[110px] opacity-15">
          ✨
        </div>
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-choc bg-paper px-3 py-1 text-xs font-bold uppercase tracking-wider text-choc">
            <UserRound size={13} /> Account settings
          </span>
          <h1 className="mt-4 font-head text-4xl font-extrabold text-choc sm:text-5xl">
            My <span className="text-coral">Profile.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-choc/75">
            Kelola informasi akun dan keamananmu. Satu tempat untuk semua identitas digital JOBBY-mu.
          </p>
        </div>
      </section>

      {err && (
        <div role="alert" className="rounded-xl border-2 border-coral bg-coral/10 p-3 text-sm text-choc">
          {err}
        </div>
      )}

      {msg && (
        <div role="status" className="flex items-center gap-2 rounded-xl border-2 border-meadow bg-meadow/20 p-3 text-sm font-semibold text-choc">
          <ShieldCheck size={17} /> {msg}
        </div>
      )}

      <Win title="personal_information.exe">
        <div className="mb-6 flex flex-col items-center gap-4 rounded-2xl border-2 border-choc/10 bg-butter/40 p-5 sm:flex-row">
          <div className="flex h-20 w-20 items-center justify-center rounded-[1.5rem] border-2 border-choc bg-coral font-head text-3xl font-extrabold text-paper shadow-[3px_3px_0px_#49352c]">
            {initial}
          </div>
          <div className="text-center sm:text-left">
            <p className="font-head text-xl font-extrabold text-choc">
              {p.name || "Your name"}
            </p>
            <p className="mt-1 text-sm text-choc/60">{p.email || "Your email"}</p>
            <span className="mt-2 inline-flex items-center gap-1 rounded-full border border-choc/20 bg-paper px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-choc">
              <Sparkles size={11} /> JOBBY member
            </span>
          </div>
        </div>

        <form onSubmit={saveProfile} className="space-y-4">
          <div>
            <label className="mb-1.5 flex items-center gap-2 text-xs font-bold text-choc">
              <UserRound size={14} /> Nama lengkap
            </label>
            <input
              className="input w-full"
              required
              placeholder="Nama lengkap"
              value={p.name}
              onChange={(e) => setP({ ...p, name: e.target.value })}
            />
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-2 text-xs font-bold text-choc">
              <Mail size={14} /> Email address
            </label>
            <input
              className="input w-full"
              type="email"
              required
              placeholder="nama@email.com"
              value={p.email}
              onChange={(e) => setP({ ...p, email: e.target.value })}
            />
          </div>

          <div className="flex justify-end border-t border-choc/10 pt-4">
            <button className="btn-primary flex items-center gap-2" disabled={savingProfile}>
              <Save size={15} />
              {savingProfile ? "Menyimpan..." : "Simpan profil"}
            </button>
          </div>
        </form>
      </Win>

      <Win title="security_settings.exe">
        <div className="mb-5 flex items-center gap-3 rounded-2xl border-2 border-choc/10 bg-meadow/25 p-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border-2 border-choc bg-paper">
            <ShieldCheck size={22} className="text-choc" />
          </div>
          <div>
            <h2 className="font-head font-extrabold text-choc">Account security</h2>
            <p className="text-xs text-choc/60">Jaga akunmu tetap aman dengan password yang kuat.</p>
          </div>
        </div>

        <form onSubmit={changePassword} className="space-y-4">
          <div>
            <label className="mb-1.5 flex items-center gap-2 text-xs font-bold text-choc">
              <KeyRound size={14} /> Password saat ini
            </label>
            <div className="relative">
              <input
                className="input w-full pr-12"
                type={showOld ? "text" : "password"}
                required
                placeholder="Masukkan password lama"
                value={pw.old_password}
                onChange={(e) => setPw({ ...pw, old_password: e.target.value })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-choc/50 hover:text-choc"
                onClick={() => setShowOld(!showOld)}
                aria-label={showOld ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showOld ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 flex items-center gap-2 text-xs font-bold text-choc">
              <LockKeyhole size={14} /> Password baru
            </label>
            <div className="relative">
              <input
                className="input w-full pr-12"
                type={showNew ? "text" : "password"}
                required
                minLength={8}
                placeholder="Minimal 8 karakter"
                value={pw.new_password}
                onChange={(e) => setPw({ ...pw, new_password: e.target.value })}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-choc/50 hover:text-choc"
                onClick={() => setShowNew(!showNew)}
                aria-label={showNew ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showNew ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            <p className="mt-1.5 text-[11px] text-choc/50">
              Gunakan kombinasi karakter yang kuat dan tidak mudah ditebak.
            </p>
          </div>

          <div className="flex justify-end border-t border-choc/10 pt-4">
            <button className="btn-primary flex items-center gap-2" disabled={savingPassword}>
              <LockKeyhole size={15} />
              {savingPassword ? "Memperbarui..." : "Ubah password"}
            </button>
          </div>
        </form>
      </Win>
    </div>
  );
}
