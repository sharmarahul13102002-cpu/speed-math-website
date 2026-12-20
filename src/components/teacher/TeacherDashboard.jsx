import { useCallback, useEffect, useRef, useState } from "react";
import PageHero from "@/components/site/PageHero";
import Btn from "@/components/site/Btn";
import { card } from "@/components/site/ModCard";
import {
  addRemark,
  deleteFile,
  deleteRemark,
  downloadFile,
  fetchBatches,
  fetchFiles,
  fetchRemarks,
  friendlyError,
  uploadFile,
} from "@/lib/teacherApi";

const to12 = (t) => {
  const [h, m] = String(t || "00:00").split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
};
const dayDate = (d) => (d ? new Date(`${d}T00:00:00`).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "");
const stamp = (d) => new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const prettySize = (n) => (n >= 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(n / 1024))} KB`);

const field = "w-full rounded-[14px] border-2 border-border bg-white px-3.5 py-2.5 text-base text-foreground outline-none focus:border-primary";

const STATUS = {
  live: { label: "Live now", pill: "bg-brand-green text-white" },
  upcoming: { label: "Upcoming", pill: "bg-highlight text-navy" },
  ended: { label: "Ended", pill: "bg-secondary text-muted-foreground" },
};

// The class link shows only when the teacher can join (15 minutes before the class until it ends)
function JoinButton({ c }) {
  if (c.status === "ended") return null;
  if (c.joinable) {
    return (
      <a href={c.joinUrl} target="_blank" rel="noreferrer" className="inline-block rounded-full bg-primary px-6 py-3 font-bold text-white hover:opacity-90">
        🎥 Join class
      </a>
    );
  }
  return (
    <div className="text-right">
      <Btn variant="white" disabled className="border-2 border-border">🎥 Join class</Btn>
      <p className="text-[12px] text-muted-foreground mt-1">{c.hasLink ? "The link opens 15 minutes before the class" : "The class link has not been added yet"}</p>
    </div>
  );
}

function NextClassCard({ c, batchName }) {
  const st = STATUS[c.status];
  return (
    <div className={`${card} border-2 border-primary/30`}>
      <div className="flex flex-wrap items-center gap-2 mb-2">
        <h2 className="text-xl font-bold mr-auto">{c.status === "live" ? "🔴 Your class is on" : "⏰ Your next class"}</h2>
        <span className={`text-[12.5px] font-bold px-2.5 py-0.5 rounded-full ${st.pill}`}>{st.label}</span>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <div className="mr-auto">
          <p className="text-2xl font-bold text-navy">Class {c.classNo}{c.topic ? ` · ${c.topic}` : ""}</p>
          <p className="text-muted-foreground font-medium">
            {batchName} · {dayDate(c.date)} · {to12(c.startTime)} – {to12(c.endTime)}
          </p>
        </div>
        <JoinButton c={c} />
      </div>
    </div>
  );
}

function ClassRow({ c }) {
  const st = STATUS[c.status];
  return (
    <div className="grid grid-cols-[44px_1fr_auto] md:grid-cols-[56px_1fr_150px_auto] gap-x-3 gap-y-1 items-center px-4 py-3 border-t border-border first:border-t-0 text-sm">
      <span className="font-bold">#{c.classNo}</span>
      <span>
        <span className="font-bold">{c.topic || "—"}</span>
        <span className="block md:hidden text-muted-foreground text-[12.5px]">{dayDate(c.date)} · {to12(c.startTime)}</span>
      </span>
      <span className="hidden md:block text-muted-foreground">
        {dayDate(c.date)}
        <span className="block text-[12.5px]">{to12(c.startTime)} – {to12(c.endTime)}</span>
      </span>
      <span className="flex flex-wrap items-center justify-end gap-2">
        <span className={`text-[12px] font-bold px-2.5 py-0.5 rounded-full ${st.pill}`}>{st.label}</span>
        {c.status === "ended" && c.recordingUrl && (
          <a href={c.recordingUrl} target="_blank" rel="noreferrer" className="text-[12.5px] font-bold text-primary underline">Recording</a>
        )}
      </span>
      {c.status !== "ended" && (
        <div className="col-span-full flex justify-end pt-1">
          <JoinButton c={c} />
        </div>
      )}
    </div>
  );
}

function ClassesTab({ batch }) {
  const upcoming = batch.classes.filter((c) => c.status !== "ended");
  const past = batch.classes.filter((c) => c.status === "ended").reverse();
  return (
    <div className="space-y-5">
      {batch.next ? (
        <NextClassCard c={batch.next} batchName={batch.name} />
      ) : (
        <div className={`${card} text-center`}>
          <p className="text-muted-foreground">{batch.classes.length ? "No more classes are scheduled for this batch." : "No classes are added for this batch yet. The admin will add them."}</p>
        </div>
      )}

      {batch.classes.length > 0 && (
        <div className={card}>
          <h2 className="text-xl font-bold mb-3">📅 All classes of {batch.name}</h2>
          <div className="rounded-xl border-2 border-border overflow-hidden">
            {[...upcoming, ...past].map((c) => (
              <ClassRow key={c.id} c={c} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function RemarksTab({ token, batch, options, onExpired }) {
  const [list, setList] = useState(null);
  const [classId, setClassId] = useState("");
  const [picked, setPicked] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);

  const load = useCallback(async () => {
    try {
      const d = await fetchRemarks(token, batch.id);
      setList(d.remarks || []);
    } catch (x) {
      if (x.status === 401) onExpired();
      else setMsg({ type: "error", text: friendlyError(x) });
    }
  }, [token, batch.id, onExpired]);

  useEffect(() => {
    load();
  }, [load]);

  const toggle = (o) => setPicked((p) => (p.includes(o) ? p.filter((x) => x !== o) : [...p, o]));

  const save = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (!text.trim() && picked.length === 0) {
      setMsg({ type: "error", text: "Please write a remark or pick at least one option." });
      return;
    }
    setBusy(true);
    try {
      const d = await addRemark(token, batch.id, { classId, text: text.trim(), options: picked });
      setList((l) => [d.remark, ...(l || [])]);
      setText("");
      setPicked([]);
      setMsg({ type: "success", text: "Remark saved." });
    } catch (x) {
      if (x.status === 401) onExpired();
      else setMsg({ type: "error", text: friendlyError(x) });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (r) => {
    if (!window.confirm("Delete this remark?")) return;
    try {
      await deleteRemark(token, batch.id, r.id);
      setList((l) => (l || []).filter((x) => x.id !== r.id));
    } catch (x) {
      setMsg({ type: "error", text: friendlyError(x) });
    }
  };

  return (
    <div className="space-y-5">
      <form onSubmit={save} className={card}>
        <h2 className="text-xl font-bold mb-1">📝 Write a remark</h2>
        <p className="text-sm text-muted-foreground mb-4">Pick ready-made options, write your own words, or use both.</p>

        <label className="block text-sm font-bold mb-1.5">About</label>
        <select className={`${field} mb-4`} value={classId} onChange={(e) => setClassId(e.target.value)}>
          <option value="">Whole batch</option>
          {batch.classes.map((c) => (
            <option key={c.id} value={c.id}>
              Class {c.classNo}{c.topic ? ` · ${c.topic}` : ""} ({dayDate(c.date)})
            </option>
          ))}
        </select>

        <label className="block text-sm font-bold mb-1.5">Ready-made options</label>
        <div className="flex flex-wrap gap-2 mb-4">
          {options.map((o) => {
            const on = picked.includes(o);
            return (
              <button
                key={o}
                type="button"
                onClick={() => toggle(o)}
                className={`rounded-full border-2 px-3.5 py-1.5 text-sm font-bold ${on ? "bg-primary text-white border-primary" : "bg-white text-foreground border-border hover:border-primary"}`}
              >
                {on ? "✓ " : ""}{o}
              </button>
            );
          })}
        </div>

        <label className="block text-sm font-bold mb-1.5">Your own words</label>
        <textarea className={`${field} min-h-[110px]`} value={text} onChange={(e) => setText(e.target.value)} placeholder="Write anything about the batch or the class…" maxLength={1500} />

        {msg && <p className={`text-sm mt-3 ${msg.type === "error" ? "text-destructive" : "text-brand-green font-bold"}`}>{msg.text}</p>}
        <div className="mt-4">
          <Btn variant="orange" type="submit" disabled={busy}>{busy ? "Saving…" : "Save remark"}</Btn>
        </div>
      </form>

      <div className={card}>
        <h2 className="text-xl font-bold mb-3">Your remarks for {batch.name}</h2>
        {list === null ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : list.length === 0 ? (
          <p className="text-muted-foreground">You have not written any remark yet.</p>
        ) : (
          <div className="space-y-3">
            {list.map((r) => (
              <div key={r.id} className="rounded-xl bg-secondary/60 p-3.5">
                <div className="flex items-center gap-2 text-[12.5px] text-muted-foreground mb-1.5">
                  <span className="mr-auto font-bold">{r.classNo ? `Class ${r.classNo}` : "Whole batch"} · {stamp(r.createdAt)}</span>
                  <button type="button" onClick={() => remove(r)} className="font-bold text-destructive underline">Delete</button>
                </div>
                {r.options.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-1.5">
                    {r.options.map((o) => (
                      <span key={o} className="text-[12.5px] font-bold px-2.5 py-0.5 rounded-full bg-highlight text-navy">{o}</span>
                    ))}
                  </div>
                )}
                {r.text && <p className="text-sm">{r.text}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function FilesTab({ token, batch, onExpired }) {
  const [list, setList] = useState(null);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState(null);
  const inputRef = useRef(null);

  const load = useCallback(async () => {
    try {
      const d = await fetchFiles(token, batch.id);
      setList(d.files || []);
    } catch (x) {
      if (x.status === 401) onExpired();
      else setMsg({ type: "error", text: friendlyError(x) });
    }
  }, [token, batch.id, onExpired]);

  useEffect(() => {
    load();
  }, [load]);

  const pick = async (e) => {
    const file = e.target.files?.[0];
    if (inputRef.current) inputRef.current.value = "";
    if (!file) return;
    setMsg(null);
    setBusy(true);
    try {
      const d = await uploadFile(token, batch.id, file);
      setList((l) => [d.file, ...(l || [])]);
      setMsg({ type: "success", text: `${file.name} uploaded.` });
    } catch (x) {
      if (x.status === 401) onExpired();
      else setMsg({ type: "error", text: friendlyError(x) });
    } finally {
      setBusy(false);
    }
  };

  const download = async (f) => {
    setMsg(null);
    try {
      await downloadFile(token, batch.id, f.id, f.name);
    } catch (x) {
      setMsg({ type: "error", text: friendlyError(x) });
    }
  };

  const remove = async (f) => {
    if (!window.confirm(`Delete ${f.name}?`)) return;
    try {
      await deleteFile(token, batch.id, f.id);
      setList((l) => (l || []).filter((x) => x.id !== f.id));
    } catch (x) {
      setMsg({ type: "error", text: friendlyError(x) });
    }
  };

  return (
    <div className="space-y-5">
      <div className={card}>
        <h2 className="text-xl font-bold mb-1">📂 Lesson content</h2>
        <p className="text-sm text-muted-foreground mb-4">Upload Word, PDF, Excel, CSV, PowerPoint, text or picture files for this batch (up to 10 MB each).</p>
        <input ref={inputRef} type="file" className="hidden" onChange={pick} />
        <Btn variant="orange" onClick={() => inputRef.current?.click()} disabled={busy}>{busy ? "Uploading…" : "⬆️ Upload a file"}</Btn>
        {msg && <p className={`text-sm mt-3 ${msg.type === "error" ? "text-destructive" : "text-brand-green font-bold"}`}>{msg.text}</p>}
      </div>

      <div className={card}>
        <h2 className="text-xl font-bold mb-3">Files of {batch.name}</h2>
        {list === null ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : list.length === 0 ? (
          <p className="text-muted-foreground">No files uploaded yet.</p>
        ) : (
          <div className="rounded-xl border-2 border-border overflow-hidden">
            {list.map((f) => (
              <div key={f.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 px-4 py-3 border-t border-border first:border-t-0 text-sm">
                <div className="mr-auto min-w-0">
                  <p className="font-bold truncate">📄 {f.name}</p>
                  <p className="text-[12.5px] text-muted-foreground">{prettySize(f.size)} · {stamp(f.createdAt)}{f.mine ? " · uploaded by you" : ""}</p>
                </div>
                <button type="button" onClick={() => download(f)} className="font-bold text-primary underline">Download</button>
                {f.mine && (
                  <button type="button" onClick={() => remove(f)} className="font-bold text-destructive underline">Delete</button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

const TABS = [
  { id: "classes", label: "🎥 Classes" },
  { id: "remarks", label: "📝 Remarks" },
  { id: "files", label: "📂 Lesson content" },
];

export default function TeacherDashboard({ teacher, onSignOut, onExpired }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [batchId, setBatchId] = useState("");
  const [tab, setTab] = useState("classes");

  const load = useCallback(
    async (silent) => {
      if (!silent) setLoading(true);
      try {
        const d = await fetchBatches(teacher.token);
        setData(d);
        setError("");
      } catch (x) {
        if (x.status === 401) onExpired();
        else if (!silent) setError(friendlyError(x));
      } finally {
        setLoading(false);
      }
    },
    [teacher.token, onExpired]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Keep the page fresh: the Join button and class state change as the time passes
  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") load(true);
    }, 30000);
    return () => clearInterval(t);
  }, [load]);

  const batches = data?.batches || [];
  useEffect(() => {
    if (batches.length && !batches.some((b) => b.id === batchId)) setBatchId(batches[0].id);
  }, [batches, batchId]);

  const batch = batches.find((b) => b.id === batchId) || null;
  const first = (data?.name || teacher.name || "").trim().split(/\s+/)[0] || "there";

  return (
    <>
      <PageHero title={`Hi ${first}, welcome to your Teacher Panel`} text="Your batches, class links, remarks and lesson content in one place.">
        <Btn variant="white" onClick={onSignOut}>Sign out</Btn>
      </PageHero>

      <section className="py-10 max-w-[1060px] mx-auto px-5">
        {loading && !data && <p className="text-center text-muted-foreground">Loading your batches…</p>}

        {error && (
          <div className="text-center">
            <p className="text-destructive mb-3">{error}</p>
            <Btn variant="orange" onClick={() => load()}>Try again</Btn>
          </div>
        )}

        {data && batches.length === 0 && (
          <div className={`${card} max-w-[560px] mx-auto text-center py-10`}>
            <div className="text-5xl mb-3">🧑‍🏫</div>
            <h2 className="text-2xl font-bold mb-2">No batch is added for you yet</h2>
            <p className="text-muted-foreground">The admin will add your batches soon. They will show up here with their class links.</p>
          </div>
        )}

        {batch && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-bold mr-1">My batches:</span>
              {batches.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBatchId(b.id)}
                  className={`rounded-full px-4 py-2 text-sm font-bold ${b.id === batchId ? "bg-primary text-white" : "bg-secondary text-muted-foreground hover:text-foreground"}`}
                >
                  {b.name} · Grade {b.classGroup}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              {TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`rounded-xl px-4 py-2.5 text-sm font-bold border-2 ${tab === t.id ? "border-primary bg-primary/10 text-primary" : "border-border bg-white text-muted-foreground hover:text-foreground"}`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {tab === "classes" && <ClassesTab key={batch.id} batch={batch} />}
            {tab === "remarks" && <RemarksTab key={batch.id} token={teacher.token} batch={batch} options={data.remarkOptions || []} onExpired={onExpired} />}
            {tab === "files" && <FilesTab key={batch.id} token={teacher.token} batch={batch} onExpired={onExpired} />}
          </div>
        )}
      </section>
    </>
  );
}