import { useEffect, useRef, useState } from "react";
import Btn from "@/components/site/Btn";
import { validate } from "@/lib/gameLead";

const input = "w-full rounded-[14px] border-2 bg-white px-3.5 py-3 text-base font-medium text-foreground outline-none focus:border-primary";

function Field({ label, error, children }) {
  return (
    <div className="mb-3.5">
      <label className="block text-sm font-bold mb-1.5">{label}</label>
      {children}
      {error && <p className="text-[12.5px] mt-1 text-destructive">{error}</p>}
    </div>
  );
}

const choice = (on) =>
  `flex-1 rounded-[14px] border-2 px-3 py-3 text-base font-bold transition ${on ? "bg-primary border-primary text-white" : "bg-white border-border text-foreground hover:border-primary"}`;

// Opens in the middle of the screen when a game is opened. Asks the child's name,
// the parent's e-mail and whether the child is enrolled (then also the enrollment number).
export default function SignInSheet({ open, gameTitle, onSubmit, onBack }) {
  const [v, setV] = useState({ name: "", email: "", status: "", enrollmentNo: "" });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverErr, setServerErr] = useState("");
  const nameRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => nameRef.current?.focus(), 400);
    return () => clearTimeout(t);
  }, [open]);

  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));
  const pick = (status) => { setV((p) => ({ ...p, status })); setErr((p) => ({ ...p, status: "" })); setServerErr(""); };

  // the button stays pale until everything is filled
  const ready = Object.keys(validate(v)).length === 0;

  const submit = async (e) => {
    e.preventDefault();
    const er = validate(v);
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setServerErr("");
    try {
      await onSubmit({
        name: v.name.trim(),
        email: v.email.trim().toLowerCase(),
        enrolled: v.status === "enrolled",
        enrollmentNo: v.status === "enrolled" ? v.enrollmentNo.trim() : "",
      });
    } catch (x) {
      setServerErr(
        x.name === "AbortError"
          ? "This is taking longer than usual. Please try again in a few seconds."
          : x.message === "Failed to fetch"
          ? "Could not connect. Please check your internet and try again."
          : x.message || "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className={`fixed inset-0 z-[60] bg-[hsl(229_39%_18%/0.5)] transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
      <div
        className={`fixed inset-0 z-[70] flex items-center justify-center p-4 ${open ? "" : "pointer-events-none"}`}
        style={{ visibility: open ? "visible" : "hidden", transition: `visibility 0s linear ${open ? "0ms" : "400ms"}` }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in to play"
          aria-hidden={!open}
          className={`w-[min(460px,94vw)] max-h-[94dvh] overflow-y-auto rounded-[26px] bg-card px-6 pt-6 pb-5 shadow-[0_20px_60px_rgba(0,0,0,.35)] transition-all duration-500 ${open ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
        >
          {gameTitle && <span className="inline-block bg-secondary rounded-full px-3 py-1 text-[13px] font-bold mb-2.5">🎮 {gameTitle}</span>}
          <h2 className="text-2xl font-bold">Start playing!</h2>
          <p className="text-muted-foreground mt-1 mb-4">Tell us a little about yourself, then choose if your child is enrolled or not.</p>

          <form onSubmit={submit} noValidate>
            <Field label="Child's name" error={err.name}>
              <input ref={nameRef} className={`${input} ${err.name ? "border-destructive" : "border-border"}`} value={v.name} onChange={set("name")} placeholder="Child's full name" autoComplete="name" />
            </Field>
            <Field label="Parent's email" error={err.email}>
              <input className={`${input} ${err.email ? "border-destructive" : "border-border"}`} type="email" value={v.email} onChange={set("email")} placeholder="parent@example.com" autoComplete="email" />
            </Field>

            <Field label="Is your child enrolled at Bhanzu?" error={err.status}>
              <div className="flex gap-2.5">
                <button type="button" onClick={() => pick("enrolled")} className={choice(v.status === "enrolled")}>Enrolled</button>
                <button type="button" onClick={() => pick("visitor")} className={choice(v.status === "visitor")}>Not enrolled</button>
              </div>
            </Field>

            {v.status === "enrolled" && (
              <Field label="Enrollment number" error={err.enrollmentNo}>
                <input
                  className={`${input} ${err.enrollmentNo ? "border-destructive" : "border-border"}`}
                  value={v.enrollmentNo}
                  onChange={set("enrollmentNo")}
                  placeholder="Please fill the enrollment number"
                  autoComplete="off"
                  autoCapitalize="characters"
                />
              </Field>
            )}

            {serverErr && <p className="text-sm text-destructive text-center mb-2">{serverErr}</p>}

            <Btn variant="orange" type="submit" disabled={busy || !ready} className={`w-full mt-1.5 ${ready ? "" : "opacity-50"}`}>{busy ? "Please wait…" : "Let's play 🚀"}</Btn>
            <p className="text-[12.5px] text-muted-foreground text-center mt-3">🔒 Your details are safe with Bhanzu.</p>
            <button type="button" onClick={onBack} className="block mx-auto mt-2 text-sm font-bold text-primary">← Back to games</button>
          </form>
        </div>
      </div>
    </>
  );
}