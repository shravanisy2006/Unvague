// Front page: one-line pitch with a one-click WhatsApp demo, then the working tool
// straight away, the walkthrough video (once recorded), how it works and the proof.

import { StorySection } from "@/components/landing/Story";
import { UnvagueWorkspace } from "@/components/UnvagueWorkspace";
import { BriefAnatomy } from "@/components/landing/BriefAnatomy";
import { CapabilitiesSection, GapSection, ProblemSection } from "@/components/landing/Editorial";
import { DemoVideo, Hero, HowItWorks, LandingNav, ProofSection, SiteFooter, TryItIntro } from "@/components/landing/Landing";

export default function Home() {
  return (
    <div className="bg-white">
      <LandingNav />
      <main>
        <Hero />
        <section id="example" aria-label="Example" className="scroll-mt-16 border-t border-black/10 bg-[#f6f6f4]">
          <TryItIntro />
          <UnvagueWorkspace mode="example" />
        </section>
        <DemoVideo />
        <ProblemSection />
        <GapSection />
        <StorySection />
        <CapabilitiesSection />
        <BriefAnatomy />
        <HowItWorks />
        <ProofSection />
      </main>
      <SiteFooter />
    </div>
  );
}
