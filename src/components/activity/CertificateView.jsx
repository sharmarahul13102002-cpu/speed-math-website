import { useEffect, useState } from "react";

// The certificate (1400 x 989, landscape). It is shown scaled to fit the screen
// and printed at full size (Print / Save as PDF). No signature for now.
const W = 1400;
const H = 989;

const longDate = (d) => {
  const x = new Date(d);
  const day = x.getDate();
  const suffix = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";
  return `${day}${suffix} ${x.toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`;
};

const star = "0,-12 4,-4 13,-4 6,2 9,11 0,6 -9,11 -6,2 -13,-4 -4,-4";

export function CertificateSheet({ cert }) {
  const streak = cert.kind === "streak";
  const days = streak ? parseInt(cert.title, 10) : 0;
  const course = cert.kind === "course";
  const big = streak ? ["STREAK", "CHAMPION"] : course ? ["FOUNDATION", "GRADUATE"] : ["MODULE", "MASTER"];
  return (
    <div
      id="cert-print"
      style={{ width: W, height: H, position: "relative", overflow: "hidden", background: "#f7f8fc", textAlign: "center", fontFamily: "Quicksand, sans-serif", fontWeight: 500, color: "#1B2540" }}
    >
      <svg width={W} height={H} style={{ position: "absolute", left: 0, top: 0 }}>
        <path d="M0 0 H230 C200 90 110 70 90 160 C70 260 -20 240 0 330Z" fill="#2A3FA8" />
        <path d="M0 0 H170 C140 70 70 60 50 130 C30 200 0 190 0 230Z" fill="#F26A21" opacity=".9" />
        <path d="M1400 0 H1150 C1180 80 1270 60 1300 150 C1330 230 1420 210 1400 300Z" fill="#F26A21" />
        <path d="M1400 0 H1230 C1250 60 1320 50 1340 110 C1360 170 1400 150 1400 190Z" fill="#2A3FA8" opacity=".35" />
        <path d="M0 989 V690 C60 700 120 760 160 830 C190 890 260 940 320 989Z" fill="#2A3FA8" />
        <path d="M0 989 V820 C40 830 80 880 110 989Z" fill="#F26A21" opacity=".9" />
        <path d="M1400 989 V760 C1330 790 1300 850 1270 989Z" fill="#F26A21" />
        <path d="M1400 989 V870 C1360 890 1340 930 1330 989Z" fill="#2A3FA8" />
        <g fill="#2A3FA8"><circle cx="40" cy="30" r="5" /><circle cx="70" cy="30" r="5" /><circle cx="40" cy="58" r="5" /><circle cx="70" cy="58" r="5" /></g>
        <g fill="#fff"><circle cx="1330" cy="30" r="5" /><circle cx="1360" cy="30" r="5" /><circle cx="1330" cy="58" r="5" /><circle cx="1360" cy="58" r="5" /></g>
        <polygon points={star} fill="#F26A21" transform="translate(398 80) scale(2.2)" />
        <polygon points={star} fill="#F26A21" transform="translate(300 130) scale(1.2)" />
        <polygon points={star} fill="#2A3FA8" transform="translate(1087 42) scale(2.6)" />
        <polygon points={star} fill="#2A3FA8" transform="translate(1110 120) scale(1.2)" />
        {/* stopwatch */}
        <g transform="translate(150 450)">
          <circle r="68" fill="#fff" stroke="#2A3FA8" strokeWidth="9" />
          <rect x="-12" y="-92" width="24" height="16" fill="#2A3FA8" />
          <path d="M0 0 V-42 M0 0 L30 20" stroke="#F26A21" strokeWidth="8" strokeLinecap="round" />
          <circle r="7" fill="#2A3FA8" />
          <path d="M0-58v8M58 0h-8M0 58v-8M-58 0h8" stroke="#2A3FA8" strokeWidth="4" />
        </g>
        {/* number tiles */}
        <g transform="translate(1180 760)" fontWeight="700" fontSize="44" textAnchor="middle" fill="#fff">
          <rect x="-10" y="-40" width="90" height="90" rx="14" fill="#F26A21" transform="rotate(-8)" />
          <text x="35" y="22" transform="rotate(-8)">×7</text>
          <rect x="70" y="-100" width="90" height="90" rx="14" fill="#2A3FA8" transform="rotate(6 115 -55)" />
          <text x="115" y="-38" transform="rotate(6 115 -55)">42</text>
          <rect x="95" y="20" width="90" height="90" rx="14" fill="#F5B820" transform="rotate(10 140 65)" />
          <text x="140" y="83" transform="rotate(10 140 65)" fill="#1B2540">÷</text>
        </g>
        <g transform="translate(1262 470)"><polygon points="20,-80 -35,15 0,15 -15,80 45,-20 8,-20" fill="#F5B820" stroke="#F26A21" strokeWidth="5" strokeLinejoin="round" /></g>
        <g transform="translate(1262 345) rotate(8) scale(.85)">
          <circle r="70" fill="#fff" stroke="#F26A21" strokeWidth="5" strokeDasharray="9 5" />
          <text y="-14" textAnchor="middle" fontSize="20" fontWeight="700" fill="#2A3FA8">THINK FAST.</text>
          <text y="10" textAnchor="middle" fontSize="20" fontWeight="700" fill="#F26A21">CALCULATE.</text>
          <text y="34" textAnchor="middle" fontSize="20" fontWeight="700" fill="#2A3FA8">WIN!</text>
        </g>
        <g transform="translate(700 148)">
          <path d="M-190 -34 H190 L205 0 L190 34 H-190 L-205 0Z" fill="#2A3FA8" />
          <path d="M-190 -34 L-215 -34 L-200 0 L-215 34 L-190 34" fill="#1d2c80" />
          <text y="12" textAnchor="middle" fontSize="38" fontWeight="700" fill="#fff" letterSpacing="2">SPEED MATH</text>
        </g>
        <g transform="translate(700 380)"><path d="M-235 -24 H235 L247 0 L235 24 H-235 L-247 0Z" fill="#fff" stroke="#2A3FA8" strokeWidth="3" /></g>
      </svg>

      <img src="/bhanzu-logo.png" alt="bhanzu" style={{ position: "absolute", left: 560, top: 12, width: 280 }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 215, fontSize: course ? 88 : 98, fontWeight: 700, color: "#2A3FA8", letterSpacing: 2, lineHeight: 1 }}>
        {big[0]} <span style={{ color: "#F26A21" }}>{big[1]}</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 358, fontSize: 24, fontWeight: 700, color: "#2A3FA8", letterSpacing: 3 }}>CERTIFICATE OF {streak ? "ACHIEVEMENT" : "COMPLETION"}</div>
      <div style={{ position: "absolute", left: 0, right: 0, top: 425, fontSize: 24 }}>This is to certify that</div>
      <div style={{ position: "absolute", left: 100, right: 100, top: 447, fontSize: 68, fontWeight: 700, color: "#111", lineHeight: 1.15 }}>{cert.name}</div>
      <div style={{ position: "absolute", left: 300, right: 300, top: 528, borderTop: "3px dashed #E5453A" }} />
      <div style={{ position: "absolute", left: 0, right: 0, top: 545, fontSize: 23, lineHeight: 1.65, color: "#222" }}>
        {streak ? (
          <>
            has kept a <b style={{ color: "#2A3FA8" }}>{days}-day learning streak</b> on Bhanzu Speed Math!<br />
            Earned on <b style={{ color: "#2A3FA8" }}>{longDate(cert.issuedAt)}</b><br />
            You showed up again and again, and that is how minds get <i style={{ fontStyle: "normal", color: "#F26A21", fontWeight: 700 }}>fast</i>.<br />
            Keep the streak alive!
          </>
        ) : course ? (
          <>
            has successfully completed the Bhanzu Speed Math <b style={{ color: "#2A3FA8" }}>Foundation course</b><br />
            (<b style={{ color: "#2A3FA8" }}>all 5 modules</b>, Levels 1–5) on <b style={{ color: "#2A3FA8" }}>{longDate(cert.issuedAt)}</b><br />
            Five modules, every class, every worksheet and <i style={{ fontStyle: "normal", color: "#F26A21", fontWeight: 700 }}>every activity</i>.<br />
            What a journey. Keep your mind fast and your answers sharp!
          </>
        ) : (
          <>
            has successfully completed <b style={{ color: "#2A3FA8" }}>{cert.title}</b> of Bhanzu Speed Math!<br />
            Completed on <b style={{ color: "#2A3FA8" }}>{longDate(cert.issuedAt)}</b><br />
            You attended <i style={{ fontStyle: "normal", color: "#F26A21", fontWeight: 700 }}>every class</i>, finished <i style={{ fontStyle: "normal", color: "#F26A21", fontWeight: 700 }}>every worksheet</i><br />
            and took on <i style={{ fontStyle: "normal", color: "#F26A21", fontWeight: 700 }}>every activity</i>. Keep your mind fast and your answers sharp!
          </>
        )}
      </div>
      <div style={{ position: "absolute", left: 340, width: 720, top: 716, height: 100, background: "#fdeee3", borderRadius: 16, display: "flex", justifyContent: "space-around", alignItems: "center", fontSize: 17, color: "#444", textAlign: "left" }}>
        {[["⚡", "#2A3FA8", "LEARN", "Smart tricks.", "Faster maths."], ["✎", "#F26A21", "PRACTICE", "Every day.", "Every worksheet."], ["★", "#E5453A", "MASTER", "Speed with", "accuracy."]].map(([ic, c, h, a, b]) => (
          <div key={h} style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <span style={{ width: 56, height: 56, borderRadius: "50%", background: c, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700 }}>{ic}</span>
            <span><b style={{ display: "block", fontSize: 20, color: c }}>{h}</b>{a}<br />{b}</span>
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", right: 170, top: 850, fontSize: 30, fontWeight: 700, color: "#2A3FA8", textAlign: "left", lineHeight: 1.25, fontStyle: "italic", transform: "rotate(-3deg)" }}>
        Fast minds<br /><span style={{ color: "#F26A21" }}>win big!</span>
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 14, fontSize: 15, color: "#777" }}>Certificate no. {cert.number}</div>
    </div>
  );
}

export default function CertificateModal({ cert, onClose }) {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const fit = () => setScale(Math.min(1, (window.innerWidth - 32) / W));
    fit();
    window.addEventListener("resize", fit);
    const esc = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => { window.removeEventListener("resize", fit); window.removeEventListener("keydown", esc); };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 overflow-auto p-4" onClick={onClose}>
      <style>{`@media print{body *{visibility:hidden}#cert-print,#cert-print *{visibility:visible}#cert-wrap{position:fixed!important;left:0;top:0;transform:none!important;width:${W}px;height:${H}px}.no-print{display:none!important}@page{size:${W}px ${H}px;margin:0}}`}</style>
      <div className="no-print flex gap-2 justify-center mb-3" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => window.print()} className="px-5 py-2.5 rounded-full bg-primary text-white font-bold">Download / Print (PDF)</button>
        <button onClick={onClose} className="px-5 py-2.5 rounded-full bg-white font-bold">Close</button>
      </div>
      <div style={{ width: W * scale, height: H * scale, margin: "0 auto" }} onClick={(e) => e.stopPropagation()}>
        <div id="cert-wrap" style={{ transform: `scale(${scale})`, transformOrigin: "top left", width: W, height: H }}>
          <CertificateSheet cert={cert} />
        </div>
      </div>
    </div>
  );
}
