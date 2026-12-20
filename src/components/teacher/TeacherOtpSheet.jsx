import { useEffect, useRef, useState } from "react";
import Btn from "@/components/site/Btn";
import { friendlyError, sendTeacherCode, validEmail, verifyTeacherCode } from "@/lib/teacherApi";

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

// Opens in the middle of the screen. Teachers (and approved admins) sign in here with their e-mail.
// Step 1: e-mail.  Step 2: the 6-digit code that was e-mailed.
// panel = "teacher" or "admin"
export default function TeacherOtpSheet({ open, panel, onVerified, onBack }) {
  const isAdmin = panel === "admin";
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [serverErr, setServerErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [wait, setWait] = useState(0);
  const emailRef = useRef(null);
  const codeRef = useRef(null);

  // a fresh start every time the box is opened (or the panel changes)
  useEffect(() => {
    if (!open) return;
    setStep("email");
    setCode("");
    setEmailErr("");
    setServerErr("");
    setWait(0);
  }, [open, panel]);

  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => (step === "email" ? emailRef : codeRef).current?.focus(), 600);
    return () => clearTimeout(t);
  }, [open, step]);

  // "Send the code again" becomes available after a short wait
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  const clean = email.trim().toLowerCase();

  const requestCode = async () => {
    setBusy(true);
    setServerErr("");
    try {
      await sendTeacherCode(clean, panel);
      setStep("code");
      setCode("");
      setWait(30);
    } catch (x) {
      setServerErr(friendlyError(x));
    } finally {
      setBusy(false);
    }
  };

  const submitEmail = async (e) => {
    e.preventDefault();
    if (!validEmail(clean)) {
      setEmailErr("Please enter a valid email");
      return;
    }
    setEmailErr("");
    await requestCode();
  };

  const submitCode = async (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(code)) {
      setServerErr("Please enter the 6-digit code.");
      return;
    }
    setBusy(true);
    setServerErr("");
    try {
      const r = await verifyTeacherCode(clean, panel, code);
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
      <div className={`fixed inset-0 z-[70] flex items-center justify-center p-4 ${open ? "" : "pointer-events-none"}`}>
        <div
          role="dialog"
          aria-modal="true"
          aria-label={isAdmin ? "Open Admin Panel" : "Open Teacher Panel"}
          aria-hidden={!open}
          style={{ visibility: open ? "visible" : "hidden", transition: `opacity 500ms ease, transform 500ms cubic-bezier(.22,.9,.3,1), visibility 0s linear ${open ? "0ms" : "500ms"}` }}
          className={`w-[min(460px,100%)] max-h-[calc(100dvh-2rem)] overflow-y-auto rounded-[28px] bg-card px-6 py-7 shadow-[0_20px_50px_rgba(0,0,0,.25)] ${open ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}
        >
          <span className="inline-block bg-secondary rounded-full px-3 py-1 text-[13px] font-bold mb-2.5">{isAdmin ? "🔐 Admin Panel" : "🧑‍🏫 Teacher Panel"}</span>

          {step === "email" ? (
            <>
              <h2 className="text-2xl font-bold">{isAdmin ? "Open the Admin Panel" : "Sign in to your Teacher Panel"}</h2>
              <p className="text-muted-foreground mt-1 mb-4">
                {isAdmin
                  ? "Enter your admin e-mail. We will e-mail you a 6-digit code. Only approved admin e-mails can enter."
                  : "Enter the e-mail your admin added for you. We will e-mail you a 6-digit code."}
              </p>

              <form onSubmit={submitEmail} noValidate>
                <Field label="Your email" error={emailErr}>
                  <input
                    ref={emailRef}
                    className={`${input} ${emailErr ? "border-destructive" : "border-border"}`}
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    autoComplete="email"
                  />
                </Field>

                {serverErr && <p className="text-sm text-destructive text-center mb-2">{serverErr}</p>}

                <Btn variant="orange" type="submit" disabled={busy} className="w-full mt-1.5">{busy ? "Sending the code…" : "Send me the code"}</Btn>
                <p className="text-[12.5px] text-muted-foreground text-center mt-3">🔒 Your details are safe with Bhanzu.</p>
                <button type="button" onClick={onBack} className="block mx-auto mt-2 text-sm font-bold text-primary">← Back</button>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-2xl font-bold">Check your e-mail</h2>
              <p className="text-muted-foreground mt-1 mb-4">
                We sent a 6-digit code to <b className="text-foreground">{clean}</b>. It works for 10 minutes. Please also look in Spam.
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

                <Btn variant="orange" type="submit" disabled={busy} className="w-full mt-1.5">{busy ? "Checking…" : isAdmin ? "Open Admin Panel" : "Open my Teacher Panel"}</Btn>

                <div className="flex items-center justify-between mt-4 text-sm font-bold">
                  <button type="button" onClick={() => { setStep("email"); setServerErr(""); }} className="text-primary">← Change e-mail</button>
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