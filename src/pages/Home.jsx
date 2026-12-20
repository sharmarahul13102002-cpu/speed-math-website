import { Link } from "react-router-dom";
import PageHero from "@/components/site/PageHero";
import Stages from "@/components/site/Stages";
import GradeCurriculum from "@/components/site/GradeCurriculum";
import Btn from "@/components/site/Btn";
import { CHECK_LEVEL_URL } from "@/lib/siteData";

const goToCurriculum = (e) => {
  e.preventDefault();
  document.getElementById("curriculum")?.scrollIntoView({ behavior: "smooth", block: "start" });
};

export default function Home() {
  return (
    <>
      <PageHero title="Speed Math" text="A structured mental math program from number sense to algebra and logarithms, built grade by grade. Take the level test, then join the right cohort.">
        <Btn as="a" href={CHECK_LEVEL_URL} target="_blank" rel="noopener">Take the level test</Btn>
        <Btn as={Link} to="/enroll" variant="white">Enroll now</Btn>
        <Btn as="a" href="#curriculum" onClick={goToCurriculum} variant="white" className="!bg-[#fff3e8]">📚 Curriculum</Btn>
      </PageHero>
      <section className="py-12 max-w-[1060px] mx-auto px-5">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">The learning journey</h2>
        <Stages />
      </section>
      {/* The Curriculum page now lives here (the old Curriculum tab was removed from the navbar) */}
      <section id="curriculum" className="pb-12 max-w-[1060px] mx-auto px-5 scroll-mt-6">
        <h2 className="text-3xl md:text-4xl font-bold mb-2">Curriculum by grade</h2>
        <p className="text-lg">Pick a grade to see its cohort, pace and modules. Your exact starting level comes from the level test.</p>
        <GradeCurriculum />
      </section>
    </>
  );
}