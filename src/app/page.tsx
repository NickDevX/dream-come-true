import Faq from "@/components/home/faq";
import Hero from "@/components/home/hero";
import HowItWorks from "@/components/home/how-it-works";
import WaitingDreams from "@/components/home/waiting-dreams";

export default function Home() {
  return (
    <main className="text-pine [&_section]:px-4 sm:[&_section]:px-8 xl:[&_section]:px-20">
      <Hero />
      <HowItWorks />
      <WaitingDreams />
      <Faq />
    </main>
  );
}
