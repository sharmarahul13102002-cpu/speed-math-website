import { useEffect, useRef, useState } from "react";
import Btn from "@/components/site/Btn";
import { validate, cleanMobile } from "@/lib/gameLead";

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

// Slides down from the top (slowly). Name, email and mobile are all required.
export default function SignInSheet({ open, gameTitle, onSubmit, onBack }) {
  const [v, setV] = useState({ name: "", email: "", mobile: "" });
  const [err, setErr] = useState({});
  const [busy, setBusy] = useState(false);
  const [serverErr, setServerErr] = useState("");
  const nameRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => nameRef.current?.focus(), 1100);
    return () => clearTimeout(t);
  }, [open]);

  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const er = validate(v);
    setErr(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    setServerErr("");
    try {
      await onSubmit({ name: v.name.trim(), email: v.email.trim().toLowerCase(), mobile: cleanMobile(v.mobile) });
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
      <div className={`fixed inset-0 z-[60] bg-[hsl(229_39%_18%/0.5)] transition-opacity duration-1000 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Sign in to play"
        aria-hidden={!open}
        style={{ visibility: open ? "visible" : "hidden", transition: `transform 1100ms cubic-bezier(.22,.9,.3,1), visibility 0s linear ${open ? "0ms" : "1100ms"}` }}
        className={`fixed inset-x-0 top-0 z-[70] mx-auto w-[min(460px,94vw)] max-h-[100dvh] overflow-y-auto rounded-b-[28px] bg-card px-6 pt-7 pb-6 shadow-[0_20px_50px_rgba(0,0,0,.25)] ${open ? "translate-y-0" : "-translate-y-[110%]"}`}
      >
        {gameTitle && <span className="inline-block bg-secondary rounded-full px-3 py-1 text-[13px] font-bold mb-2.5">🎮 {gameTitle}</span>}
        <h2 className="text-2xl font-bold">Start playing for free!</h2>
        <p className="text-muted-foreground mt-1 mb-4">Tell us a little about yourself. You get 5 free plays in every game.</p>

        <form onSubmit={submit} noValidate>
          <Field label="Name" error={err.name}>
            <input ref={nameRef} className={`${input} ${err.name ? "border-destructive" : "border-border"}`} value={v.name} onChange={set("name")} placeholder="Your full name" autoComplete="name" />
          </Field>
          <Field label="Email" error={err.email}>
            <input className={`${input} ${err.email ? "border-destructive" : "border-border"}`} type="email" value={v.email} onChange={set("email")} placeholder="you@example.com" autoComplete="email" />
          </Field>
          <Field label="Mobile number" error={err.mobile}>
            <input className={`${input} ${err.mobile ? "border-destructive" : "border-border"}`} type="tel" inputMode="numeric" maxLength={16} value={v.mobile} onChange={set("mobile")} placeholder="10-digit mobile number" autoComplete="tel" />
          </Field>

          {serverErr && <p className="text-sm text-destructive text-center mb-2">{serverErr}</p>}

          <Btn variant="orange" type="submit" disabled={busy} className="w-full mt-1.5">{busy ? "Please wait…" : "Let's play 🚀"}</Btn>
          <p className="text-[12.5px] text-muted-foreground text-center mt-3">🔒 Your details are safe with Bhanzu.</p>
          <button type="button" onClick={onBack} className="block mx-auto mt-2 text-sm font-bold text-primary">← Back to games</button>
        </form>
      </div>
    </>
  );
}
