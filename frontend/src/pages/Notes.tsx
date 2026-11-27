
import { FormEvent, ChangeEvent, useCallback, useEffect, useState } from "react";
import {
  Pencil, Trash2, X, Plus, Search, NotebookPen,
  CheckCircle2, ListChecks, Sparkles, StickyNote
} from "lucide-react";
import { api } from "../api";
import { Empty, Win } from "../components/ui";

const CATS = [
  "Interview Preparation",
  "Interview Questions",
  "Interview Answers",
  "Assessment Preparation",
  "Company Research",
  "General Notes",
];

const COLORS = [
  "bg-butter/65",
  "bg-bubble/35",
  "bg-meadow/30",
  "bg-lavender/40",
  "bg-paper",
  "bg-coral/15",
];

function NoteCard({
  n,
  onChange,
  onEdit,
  index,
}: {
  n: any;
  onChange: () => void;
  onEdit: () => void;
  index: number;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const items = n.items || [];
  const progress = n.progress || { done: 0, total: 0 };
  const pct = progress.total
    ? Math.round((progress.done / progress.total) * 100)
    : 0;

  const add = async (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || busy) return;

    setBusy(true);
    try {
      await api("/checklists", {
        method: "POST",
        body: { text: text.trim(), note_id: n.id },
      });
      setText("");
      onChange();
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (item: any) => {
    try {
      await api(`/checklists/${item.id}`, {
        method: "PUT",
        body: { done: !item.done },
      });
      onChange();
    } catch (e) {
      window.alert((e as Error).message);
    }
  };

  const removeItem = async (item: any) => {
    try {
      await api(`/checklists/${item.id}`, { method: "DELETE" });
      onChange();
    } catch (e) {
      window.alert((e as Error).message);
    }
  };

  const deleteNote = async () => {
    if (!window.confirm(`Hapus catatan "${n.title}" beserta checklist-nya?`)) return;

    try {
      await api(`/notes/${n.id}`, { method: "DELETE" });
      onChange();
    } catch (e) {
      window.alert((e as Error).message);
    }
  };

  return (
    <article
      className={`relative flex flex-col overflow-hidden rounded-2xl border-2 border-choc p-5 shadow-[4px_4px_0px_#49352c] transition-all duration-200 hover:-translate-y-1 hover:shadow-[6px_6px_0px_#49352c] ${COLORS[index % COLORS.length]}`}
    >
      <div className="absolute -right-3 -top-3 rotate-12 text-5xl opacity-15">
        ✳
      </div>

      <div className="relative flex items-start justify-between gap-2">
        <span className="rounded-lg border border-choc/20 bg-white/60 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-choc">
          {n.category}
        </span>
        <span className="text-lg">📌</span>
      </div>

      <h2 className="relative mt-4 break-words font-head text-xl font-extrabold text-choc">
        {n.title}
      </h2>

      {n.application_id && (
        <p className="mt-1 text-xs font-semibold text-choc/55">
          Linked to application #{n.application_id}
        </p>
      )}

      {n.content && (
        <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-choc/75">
          {n.content}
        </p>
      )}

      <div className="mt-5 rounded-xl border border-choc/15 bg-white/50 p-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-xs font-extrabold text-choc">
            <ListChecks size={14} /> Checklist
          </span>
          <span className="text-xs font-bold tabular-nums text-choc/60">
            {progress.done}/{progress.total}
          </span>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full border border-choc/20 bg-white"
          aria-label={`Progres ${pct}%`}
        >
          <div
            className="h-full rounded-full bg-meadow transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        <p className="mt-1.5 text-right text-[10px] font-bold text-choc/50">
          {pct}% completed
        </p>

        {items.length > 0 ? (
          <ul className="mt-3 space-y-2">
            {items.map((item: any) => (
              <li key={item.id} className="flex items-start gap-2">
                <input
                  type="checkbox"
                  className="mt-0.5 h-4 w-4 shrink-0 accent-sky"
                  checked={item.done}
                  onChange={() => toggle(item)}
                  id={`check-${item.id}`}
                />
                <label
                  htmlFor={`check-${item.id}`}
                  className={`flex-1 cursor-pointer text-xs leading-relaxed text-choc ${
                    item.done ? "line-through opacity-45" : ""
                  }`}
                >
                  {item.text}
                </label>
                <button
                  type="button"
                  aria-label="Hapus checklist"
                  className="text-choc/35 transition hover:text-coral"
                  onClick={() => removeItem(item)}
                >
                  <X size={14} />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-xs italic text-choc/45">
            Belum ada checklist. Tambahkan tugas kecil di bawah.
          </p>
        )}

        <form onSubmit={add} className="mt-3 flex gap-2">
          <input
            className="input min-w-0 flex-1 !bg-white/80 !py-2 text-xs"
            placeholder="Tambah checklist..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Item checklist baru"
          />
          <button
            className="rounded-xl border-2 border-choc bg-butter px-3 text-choc transition hover:bg-coral disabled:opacity-50"
            disabled={!text.trim() || busy}
            aria-label="Tambah checklist"
          >
            <Plus size={16} />
          </button>
        </form>
      </div>

      <div className="mt-auto flex justify-end gap-2 border-t border-choc/15 pt-4">
        <button
          className="btn-ghost flex items-center gap-1.5 !px-3 !py-2 text-xs"
          onClick={onEdit}
        >
          <Pencil size={13} /> Edit
        </button>
        <button
          className="btn-ghost flex items-center gap-1.5 !px-3 !py-2 text-xs text-coral"
          onClick={deleteNote}
        >
          <Trash2 size={13} /> Hapus
        </button>
      </div>
    </article>
  );
}

export default function Notes() {
  const [notes, setNotes] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState("");
  const [form, setForm] = useState<any | null>(null);
  const [err, setErr] = useState("");
  const [apps, setApps] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api("/applications")
      .then((d) => setApps(d.applications))
      .catch(() => {});
  }, []);

  const load = useCallback(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (cat) params.set("category", cat);

    api("/notes?" + params.toString())
      .then((d) => setNotes(d.notes))
      .catch((e) => setErr(e.message));
  }, [search, cat]);

  useEffect(() => {
    const timer = setTimeout(load, 250);
    return () => clearTimeout(timer);
  }, [load]);

  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("new")) {
      setForm({
        title: "",
        content: "",
        category: "Interview Preparation",
        application_id: "",
      });
    }
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setErr("");
    setSaving(true);

    try {
      await api(form.id ? `/notes/${form.id}` : "/notes", {
        method: form.id ? "PUT" : "POST",
        body: {
          title: form.title,
          content: form.content,
          category: form.category,
          application_id: form.application_id
            ? Number(form.application_id)
            : null,
        },
      });
      setForm(null);
      load();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const field = (key: string) => ({
    value: form?.[key] ?? "",
    onChange: (
      e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => setForm({ ...form, [key]: e.target.value }),
  });

  return (
    <div className="space-y-7">
      <section className="relative overflow-hidden rounded-[2rem] border-2 border-choc bg-lavender p-6 shadow-[5px_5px_0px_#49352c] sm:p-8">
        <div className="absolute -right-3 -top-5 rotate-12 text-[110px] opacity-15">
          📝
        </div>
        <div className="relative z-10">
          <span className="inline-flex items-center gap-2 rounded-full border border-choc bg-paper px-3 py-1 text-xs font-bold uppercase tracking-wider text-choc">
            <NotebookPen size={13} /> Your second brain
          </span>
          <h1 className="mt-4 font-head text-4xl font-extrabold text-choc sm:text-5xl">
            Little <span className="text-coral">Notes.</span>
          </h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-choc/75">
            Tempat menyimpan ide, persiapan interview, hasil riset, dan semua hal yang tidak boleh terlupakan.
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <span className="rounded-xl border-2 border-choc bg-paper px-4 py-2 text-sm font-extrabold text-choc">
              {notes.length} notes saved
            </span>
            <span className="rounded-xl border-2 border-choc bg-butter px-4 py-2 text-sm font-extrabold text-choc">
              {notes.reduce((sum, n) => sum + (n.progress?.done || 0), 0)} tasks completed
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-choc/45" size={17} />
          <input
            className="input w-full pl-11"
            placeholder="Cari catatan..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Cari catatan"
          />
        </div>
        <select
          className="input sm:w-56"
          value={cat}
          onChange={(e) => setCat(e.target.value)}
          aria-label="Filter kategori"
        >
          <option value="">Semua kategori</option>
          {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button
          className="btn-primary flex items-center justify-center gap-2"
          onClick={() => {
            setErr("");
            setForm({
              title: "",
              content: "",
              category: "Interview Preparation",
              application_id: "",
            });
          }}
        >
          <Plus size={17} /> Buat catatan
        </button>
      </div>

      {err && !form && (
        <p role="alert" className="rounded-xl border-2 border-coral bg-coral/10 p-3 text-sm text-choc">
          {err}
        </p>
      )}

      {notes.length === 0 ? (
        <Win title="notes_archive.exe">
          <Empty text={search || cat ? "Tidak ada catatan yang cocok." : "Belum ada catatan. Buat catatan pertamamu untuk mulai mengorganisasi persiapan karier!"} />
        </Win>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {notes.map((n, index) => (
            <NoteCard
              key={n.id}
              n={n}
              index={index}
              onChange={load}
              onEdit={() => {
                setErr("");
                setForm({ ...n });
              }}
            />
          ))}
        </div>
      )}

      {form && (
        <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-choc/50 p-4 backdrop-blur-sm" role="dialog" aria-modal="true">
          <form onSubmit={save} className="my-auto w-full max-w-xl">
            <Win title={form.id ? "edit_note.exe" : "new_note.exe"}>
              <div className="mb-5 flex items-start justify-between">
                <div>
                  <h2 className="font-head text-2xl font-extrabold text-choc">
                    {form.id ? "Edit your note" : "Create a note"}
                  </h2>
                  <p className="mt-1 text-xs text-choc/60">Tulis hal penting agar semuanya tetap terorganisasi.</p>
                </div>
                <button type="button" onClick={() => setForm(null)} className="rounded-lg p-2 hover:bg-coral/20" aria-label="Tutup">
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-3">
                <label className="block space-y-1 text-xs font-bold text-choc">
                  Judul *
                  <input className="input w-full" placeholder="Contoh: Persiapan interview Data Analyst" required {...field("title")} />
                </label>
                <label className="block space-y-1 text-xs font-bold text-choc">
                  Kategori
                  <select className="input w-full" {...field("category")}>
                    {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label className="block space-y-1 text-xs font-bold text-choc">
                  Lamaran terkait
                  <select className="input w-full" {...field("application_id")}>
                    <option value="">Tidak terkait lamaran</option>
                    {apps.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.position} @ {a.company_name}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block space-y-1 text-xs font-bold text-choc">
                  Isi catatan
                  <textarea className="input w-full" rows={6} placeholder="Tulis ide, jawaban interview, atau hasil riset di sini..." {...field("content")} />
                </label>
              </div>

              {err && <p role="alert" className="mt-3 rounded-xl bg-coral/15 p-3 text-sm text-choc">{err}</p>}

              <div className="mt-5 flex justify-end gap-2">
                <button type="button" className="btn-ghost" onClick={() => { setForm(null); setErr(""); }}>
                  Batal
                </button>
                <button className="btn-primary" disabled={saving}>
                  {saving ? "Menyimpan..." : "Simpan catatan"}
                </button>
              </div>
            </Win>
          </form>
        </div>
      )}
    </div>
  );
}
