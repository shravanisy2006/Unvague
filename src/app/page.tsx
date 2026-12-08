// Front page: hero, then the working tool straight away, then how it works,
// the proof and the story for anyone who wants more.

import { UnvagueWorkspace } from "@/components/UnvagueWorkspace";
import { StorySection } from "@/components/landing/Story";
import { Hero, HowItWorks, LandingNav, ProofSection, SiteFooter, TryItIntro } from "@/components/landing/Landing";

export default function Home() {
  return (
    <div className="bg-white">
      <LandingNav />
      <main>
        <Hero />
        <section id="try" aria-label="Try Unvague" className="scroll-mt-16 border-t border-black/10 bg-[#f6f6f4]">
          <TryItIntro />
          <UnvagueWorkspace />
        </section>
        <HowItWorks />
        <ProofSection />
        <StorySection />
      </main>
      <SiteFooter />
    </div>
  );
}
