import PageHero from "@/components/site/PageHero";
import GradeCurriculum from "@/components/site/GradeCurriculum";

export default function Curriculum() {
  return (
    <>
      <PageHero title="Curriculum by grade" text="Pick a grade to see its cohort, pace and modules. Your exact starting level comes from the level test." />
      <section className="py-12 max-w-[1060px] mx-auto px-5"><GradeCurriculum /></section>
    </>
  );
}