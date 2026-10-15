import PageHero from "@/components/site/PageHero";
import Btn from "@/components/site/Btn";
import { card } from "@/components/site/ModCard";
import { CHECK_LEVEL_URL } from "@/lib/siteData";

export default function CheckLevel() {
  return (
    <>
      <PageHero title="Check your level" text="Students take the level test on our test portal using their email and phone number. The portal checks the answers and assigns a level." />
      <section className="py-12 max-w-[1060px] mx-auto px-5">
        <div className="bg-accent text-white rounded-[28px] p-7 text-center">
          <h2 className="text-3xl font-bold mb-2">Find your child's level</h2>
          <p className="mb-5">Use the same email and phone when you enroll so we can match the result to your enrollment.</p>
          <div className={`${card} text-navy max-w-[420px] mx-auto`}>
            <h3 className="text-lg font-bold">Level test</h3>
            <p className="mb-4">Available for grades 1, 2, 3, 4, 5, 6 and 7 and above.</p>
            <Btn as="a" href={CHECK_LEVEL_URL} target="_blank" rel="noopener" variant="orange">Check your level</Btn>
          </div>
        </div>
      </section>
    </>
  );
}