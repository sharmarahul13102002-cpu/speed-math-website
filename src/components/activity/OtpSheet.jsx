import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Btn from "@/components/site/Btn";
import { friendlyError, sendCode, validateDetails, verifyCode } from "@/lib/studentApi";

const inputBase = "w-full rounded-[14px] border-2 bg-white px-3.5 py-3 text-foreground outline-none focus:border-primary";
const input = `${inputBase} text-base font-medium`;

function Field({ label, error, children }) {
  return (
    <div className="mb-3.5">
      <label className="block text-sm font-bold mb-1.5">{label}</label>
      {children}
      {error && <p className="text-[12.5px] mt-1 text-destructive">{error}</p>}
    </div>
  );
}

// Opens in the middle of the screen. Students AND parents sign in here.
// Step 1: child's name, enrollment number and e-mail.  Step 2: the 6-digit code that was e-mailed.
export default function OtpSheet({ open, onVerified, onBack }) {
  const nav = useNavigate();
  const [step, setStep] = useState("details");
  const [v, setV] = useState({ name: "", enrollmentNo: "", email: "" });
  const [code, setCode] = useState("");
  const [err, setErr] = useState({});
  const [serverErr, setServerErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const firstRef = useRef(null);
  const codeRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => (step === "details" ? firstRef : codeRef).current?.focus(), 1100);
    return () => clearTimeout(t);
  }, [open, step]);

  // "Send the code again" becomes available after a short wait
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const set = (k) => (e) => setV((p) => ({ ...p, [k]: e.target.value }));

  const requestCode = async () => {
    setBusy(true);
    setServerErr("");
    try {
      await sendCode(v.name.trim(), v.email.trim().toLowerCase(), v.enrollmentNo.trim());
      setStep("code");
      setCode("");
      setWait(30);
    } catch (x) {
      // These details are not an enrolled student: show the Enroll form straight away
      if (x.status === 404) { nav("/enroll"); return; }
      setServerErr(friendlyError(x));
    } finally {
      setBusy(false);
    }
  };

  const submitDetails = async (e) => {
    e.preventDefault();
    const er = validateDetails(v);
    setErr(er);
    if (Object.keys(er).length) return;
    await requestCode();
  };

  const submitCode = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) { setServerErr("Please enter the 6-digit code."); return; }
    setBusy(true);
    setServerErr("");
    try {
      const r = await verifyCode(v.email.trim().toLowerCase(), v.enrollmentNo.trim(), code);
      await onVerified(r);
    } catch (x) {
      setServerErr(friendlyError(x));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <div className={`fixed inset-0 z-[60] bg-[hsl(229_39%_18%/0.5)] transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0 pointer-events-none"}`} />
      {/* The box sits in the middle of the screen. If the screen is short, the box scrolls inside itself. */}
      <div className={`fixed inset-0 z-[70] flex items-center justify-center p-4 ${open ? "" : "pointer-events-none"}`}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Open Student Dashboard"
        aria-hidden={!open}
        style={{ visibility: open ? "visible" : "hidden", transition: `opacity 500ms ease, transform 500ms cubic-bezier(.22,.9,.3,1), visibility 0s linear ${open ? "0ms" : "500ms"}` }}
        className={`w-[min(460px,100%)] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[28px] bg-card px-6 py-7 shadow-[0_20px_50px_rgba(0,0,0,.25)] ${open ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
      >
        <span className="inline-block bg-secondary rounded-full px-3 py-1 text-[13px] font-bold mb-2.5">📊 Student Dashboard</span>

        {step === "details" ? (
          <>
            <h2 className="text-2xl font-bold">See everything you have done</h2>
            <p className="text-muted-foreground mt-1 mb-4">Sign in with the child's name, enrollment number and the parent's e-mail. We will e-mail a 6-digit code to the parent.</p>

            <form onSubmit={submitDetails} noValidate>
              <Field label="Child's name" error={err.name}>
                <input ref={firstRef} className={`${input} ${err.name ? "border-destructive" : "border-border"}`} value={v.name} onChange={set("name")} placeholder="Child's full name" autoComplete="off" />
              </Field>
              <Field label="Enrollment number" error={err.enrollmentNo}>
                <input className={`${input} ${err.enrollmentNo ? "border-destructive" : "border-border"}`} value={v.enrollmentNo} onChange={set("enrollmentNo")} placeholder="SM-271026-000001" autoComplete="off" />
              </Field>
              <Field label="Parent's email" error={err.email}>
                <input className={`${input} ${err.email ? "border-destructive" : "border-border"}`} type="email" value={v.email} onChange={set("email")} placeholder="parent@example.com" autoComplete="email" />
              </Field>

              {serverErr && <p className="text-sm text-destructive text-center mb-2">{serverErr}</p>}

              <Btn variant="orange" type="submit" disabled={busy} className="w-full mt-1.5">{busy ? "Sending the code…" : "Send me the code"}</Btn>
              <p className="text-[12.5px] text-muted-foreground text-center mt-3">🔒 Your details are safe with Bhanzu.</p>
              <button type="button" onClick={onBack} className="block mx-auto mt-2 text-sm font-bold text-primary">← Back to home</button>
            </form>
          </>
        ) : (
          <>
            <h2 className="text-2xl font-bold">Check your e-mail</h2>
            <p className="text-muted-foreground mt-1 mb-4">
              We sent a 6-digit code to <b className="text-foreground">{v.email.trim().toLowerCase()}</b>. It works for 10 minutes. Please also look in Spam.
            </p>

            <form onSubmit={submitCode} noValidate>
              <Field label="6-digit code">
                <input
                  ref={codeRef}
                  className={`${inputBase} text-center text-2xl tracking-[0.5em] font-bold border-border`}
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  placeholder="······"
                  maxLength={6}
                />
              </Field>

              {serverErr && <p className="text-sm text-destructive text-center mb-2">{serverErr}</p>}

              <Btn variant="orange" type="submit" disabled={busy} className="w-full mt-1.5">{busy ? "Checking…" : "Open my dashboard"}</Btn>

              <div className="flex items-center justify-between mt-4 text-sm font-bold">
                <button type="button" onClick={() => { setStep("details"); setServerErr(""); }} className="text-primary">← Change details</button>
                <button type="button" disabled={wait > 0 || busy} onClick={requestCode} className="text-primary disabled:text-muted-foreground">
                  {wait > 0 ? `Send again in ${wait}s` : "Send the code again"}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
      </div>
    </>
  );
}