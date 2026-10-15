import { Link } from "react-router-dom";
import PageHero from "@/components/site/PageHero";
import Stages from "@/components/site/Stages";
import Btn from "@/components/site/Btn";
import { CHECK_LEVEL_URL } from "@/lib/siteData";

export default function Home() {
  return (
    <>
      <PageHero title="Speed Math" text="A structured mental math program from number sense to algebra and logarithms, built grade by grade. Take the level test, then join the right cohort.">
        <Btn as="a" href={CHECK_LEVEL_URL} target="_blank" rel="noopener">Take the level test</Btn>
        <Btn as={Link} to="/enroll" variant="white">Enroll now</Btn>
      </PageHero>
      <section className="py-12 max-w-[1060px] mx-auto px-5">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">The learning journey</h2>
        <Stages />
        <p className="text-center mt-7"><Btn as={Link} to="/curriculum" variant="orange">See the grade-wise curriculum</Btn></p>
      </section>
    </>
  );
}