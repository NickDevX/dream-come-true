import Faq from "@/components/home/faq";
import Hero from "@/components/home/hero";
import HowItWorks from "@/components/home/how-it-works";
import WaitingDreams from "@/components/home/waiting-dreams";

export default function Home() {
  return (
    <main className="text-pine">
      <Hero />
      <HowItWorks />
      <WaitingDreams />
      <Faq />
    </main>
  );
}
