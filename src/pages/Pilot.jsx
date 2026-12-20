import React, { useState } from "react";
import { API } from "@/lib/gameLead";

// Registration form (page /register-interest).
// A parent fills the child's name, their own mobile number and e-mail, and the child's grade.
// The response goes to the Bhanzu server and shows in the admin panel (Registrations tab).

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const GRADES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

const field =
  "w-full h-12 rounded-2xl border-2 border-[#dfe2ee] bg-white px-4 text-[15px] text-[#1b2140] outline-none transition focus:border-[#e5672b] placeholder:text-[#9aa0b8]";
const label = "block text-sm font-bold text-[#1b2140] mt-5 mb-1.5";
const errCls = "mt-1.5 text-xs font-semibold text-red-600";

export default function Pilot() {
  const [childName, setChildName] = useState("");
  const [mobile, setMobile] = useState("");
  const [email, setEmail] = useState("");
  const [grade, setGrade] = useState("");
  const [trap, setTrap] = useState(""); // hidden spam trap: real people never fill it
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [serverError, setServerError] = useState("");
  const [done, setDone] = useState(false);

  const validate = () => {
    const e = {};
    if (childName.trim().length < 2) e.childName = "Please enter your child's name";
    if (!/^[6-9]\d{9}$/.test(mobile)) e.mobile = "Please enter a valid 10-digit mobile number";
    if (!EMAIL_RE.test(email.trim())) e.email = "Please enter a valid e-mail address";
    if (!grade) e.grade = "Please choose your grade";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    if (sending || !validate()) return;
    setServerError("");
    setSending(true);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 70000); // the server can need up to a minute to wake up
    try {
      const res = await fetch(`${API}/api/pilot/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          childName: childName.trim(),
          parentMobile: mobile,
          parentEmail: email.trim().toLowerCase(),
          grade: Number(grade),
          website: trap,
        }),
        signal: ctrl.signal,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data?.message || "Could not save your details. Please try again.");
      setDone(true);
    } catch (err) {
      setServerError(err?.name === "AbortError" ? "This is taking too long. Please check your internet and try again." : err?.message || "Could not save your details. Please try again.");
    } finally {
      clearTimeout(timer);
      setSending(false);
    }
  };

  const another = () => {
    setChildName("");
    setGrade("");
    setErrors({});
    setServerError("");
    setDone(false);
    // the parent's mobile number and e-mail stay filled, so a second child is quick
  };

  return (
    <div className="min-h-screen bg-[#fffaf5] px-4 py-6 font-sans">
      <div className="mx-auto w-full max-w-xl">
        <div className="mb-4 flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#e5672b] text-lg font-extrabold text-white">B</span>
          <b className="text-lg text-[#1b2140]">Bhanzu Speed Math Program</b>
        </div>

        <div className="rounded-3xl border-t-8 border-[#e5672b] bg-white px-6 py-7 shadow-[0_4px_18px_rgba(0,0,0,0.08)] sm:px-8">
          {done ? (
            <div className="py-4 text-center">
              <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-full bg-green-100 text-2xl">✅</div>
              <h1 className="text-2xl font-extrabold text-[#1b2140]">Thank you!</h1>
              <p className="mx-auto mt-2 max-w-sm text-[15px] text-[#5b6180]">
                Your response is saved. Our team will email your child's test link soon. Please keep an eye on your inbox.
              </p>
              <button type="button" onClick={another} className="mt-6 rounded-full border-2 border-[#e5672b] px-6 py-2.5 text-sm font-bold text-[#e5672b] hover:bg-[#fff1e8]">
                Register another child
              </button>
            </div>
          ) : (
            <form onSubmit={submit} noValidate>
              <h1 className="text-[26px] font-extrabold leading-tight text-[#1b2140]">Register your child 🚀</h1>
              <p className="mt-1 text-sm text-[#5b6180]">Fill in the details below. We will send your child's test link to your email.</p>

              {/* hidden spam trap */}
              <div aria-hidden="true" style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }}>
                <label>
                  Website
                  <input type="text" tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                </label>
              </div>

              <label htmlFor="pilotChild" className={label}>Child's name</label>
              <input id="pilotChild" value={childName} onChange={(e) => setChildName(e.target.value)} maxLength={80} placeholder="Child's full name" autoComplete="off" className={field} />
              {errors.childName ? <p className={errCls}>{errors.childName}</p> : null}

              <label htmlFor="pilotMobile" className={label}>Parent's mobile number</label>
              <div className="flex gap-2">
                <div className="grid h-12 w-16 flex-none place-items-center rounded-2xl border-2 border-[#dfe2ee] bg-[#f5f1ec] text-[15px] font-bold text-[#1b2140]">+91</div>
                <input
                  id="pilotMobile"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  inputMode="numeric"
                  autoComplete="tel-national"
                  placeholder="10-digit mobile number"
                  className={field}
                />
              </div>
              {errors.mobile ? <p className={errCls}>{errors.mobile}</p> : null}

              <label htmlFor="pilotEmail" className={label}>Parent's email</label>
              <input id="pilotEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={150} placeholder="parent@example.com" autoComplete="email" className={field} />
              {errors.email ? <p className={errCls}>{errors.email}</p> : null}

              <label htmlFor="pilotGrade" className={label}>Grade</label>
              <select id="pilotGrade" value={grade} onChange={(e) => setGrade(e.target.value)} className={`${field} ${grade ? "" : "text-[#9aa0b8]"}`}>
                <option value="">Choose your grade</option>
                {GRADES.map((g) => (
                  <option key={g} value={g} className="text-[#1b2140]">Grade {g}</option>
                ))}
              </select>
              {errors.grade ? <p className={errCls}>{errors.grade}</p> : null}

              {serverError ? <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">{serverError}</p> : null}

              <button
                type="submit"
                disabled={sending}
                className="mt-6 flex h-[50px] w-full items-center justify-center rounded-full bg-[#e5672b] text-base font-extrabold text-white shadow-[0_4px_0_#b84a16] transition hover:bg-[#cf5a22] active:translate-y-[2px] active:shadow-[0_2px_0_#b84a16] disabled:opacity-60"
              >
                {sending ? "Saving…" : "Submit"}
              </button>
              {sending ? <p className="mt-2 text-center text-xs text-[#5b6180]">The first time can take up to a minute. Please wait.</p> : null}
              <p className="mt-3 text-center text-xs text-[#5b6180]">🔒 Your details are safe with Bhanzu.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}