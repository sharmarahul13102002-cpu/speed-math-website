import { useCallback, useState } from "react";
import PageHero from "@/components/site/PageHero";
import { card } from "@/components/site/ModCard";
import Btn from "@/components/site/Btn";
import TeacherOtpSheet from "@/components/teacher/TeacherOtpSheet";
import TeacherDashboard from "@/components/teacher/TeacherDashboard";
import { loadTeacher, saveTeacher, signOutTeacher } from "@/lib/teacherApi";

// Teacher Panel page. Teachers arrive here from the Admin site's first page ("Teacher Panel").
// They sign in with their e-mail + a 6-digit code, then see their own dashboard.
export default function TeacherPanel() {
  const [teacher, setTeacher] = useState(() => loadTeacher());
  const [sheet, setSheet] = useState(true); // the sign-in box opens straight away
  const [note, setNote] = useState("");

  const onVerified = async (r) => {
    const t = { token: r.token, name: r.name, email: r.email };
    saveTeacher(t);
    setTeacher(t);
    setSheet(false);
  };

  const signOut = () => {
    const token = teacher?.token;
    saveTeacher(null);
    setTeacher(null);
    setSheet(false);
    if (token) signOutTeacher(token);
  };

  // the saved sign-in is no longer valid (30 days over, or the admin switched the teacher off)
  const expired = useCallback(() => {
    saveTeacher(null);
    setTeacher(null);
    setNote("Please sign in again.");
    setSheet(true);
  }, []);

  if (teacher) return <TeacherDashboard teacher={teacher} onSignOut={signOut} onExpired={expired} />;

  return (
    <>
      <PageHero title="Teacher Panel" text="Sign in with your e-mail to see your batches and classes." />
      <section className="py-12 max-w-[560px] mx-auto px-5">
        {note && <p className="text-center font-bold text-navy mb-6">{note}</p>}
        <div className={`${card} text-center`}>
          <div className="text-5xl mb-3">🧑‍🏫</div>
          <h2 className="text-2xl font-bold mb-2">Teacher Panel</h2>
          <p className="text-muted-foreground mb-5">Join your classes, write remarks and upload lesson content.</p>
          <Btn variant="orange" onClick={() => setSheet(true)}>Sign in with e-mail</Btn>
        </div>
      </section>

      <TeacherOtpSheet open={sheet} panel="teacher" onVerified={onVerified} onBack={() => setSheet(false)} />
    </>
  );
}
