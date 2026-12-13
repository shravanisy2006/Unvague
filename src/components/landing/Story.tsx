// The story: one freelancer, one café message, two endings, told left to right as a
// track of chapter cards. All people and messages are fictional.

import { Cast, SceneAnswer, SceneHeard, SceneKickoff, SceneLens, SceneMessage, SceneTrouble } from "./Characters";
import { PauseWhenHidden } from "./PauseWhenHidden";
import { Reveal } from "./Reveal";
import { StoryTrack } from "./StoryTrack";

const INK = "text-[#0b0b0c]";

function Bubble({ from, children, time }: { from: "client" | "me"; children: React.ReactNode; time?: string }) {
  const client = from === "client";
  return (
    <div className={`flex ${client ? "justify-start" : "justify-end"}`}>
      <div
        className={`max-w-[90%] rounded-xl px-2.5 py-1.5 text-[12.5px] leading-snug ${
          client ? "rounded-bl-sm bg-[#f1f1ef] text-[#0b0b0c]" : "rounded-br-sm bg-[#0b0b0c] text-white"
        }`}
      >
        {children}
        {time ? (
          <span className={`ml-2 align-bottom font-mono text-[10px] ${client ? "text-black/50" : "text-white/45"}`}>{time}</span>
        ) : null}
      </div>
    </div>
  );
}

function Chapter({
  stamp,
  title,
  children,
  tone = "default",
  scene,
}: {
  scene?: React.ReactNode;
  stamp: string;
  title: React.ReactNode;
  children: React.ReactNode;
  tone?: "default" | "bad" | "good";
}) {
  const dot =
    tone === "bad" ? "bg-[#e5484d]" : tone === "good" ? "bg-[#ffe14d] ring-2 ring-[#0b0b0c]" : "bg-[#0b0b0c]";
  const card =
    tone === "bad" ? "border-[#e5484d]/30 bg-[#fff7f7]" : tone === "good" ? "border-black/15 bg-white" : "border-black/10 bg-white";
  return (
    <li
      style={{ width: "min(78vw, 18.5rem)" }}
      className={`flex shrink-0 grow-0 snap-start flex-col rounded-xl border p-4 ${card}`}
    >
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${dot}`} />
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-black/70">{stamp}</p>
      </div>
      <h3 className={`mt-2 font-display text-lg font-bold leading-[1.15] tracking-[-0.02em] ${INK}`}>{title}</h3>
      {scene ? <div className="mt-3 [&_svg]:h-24 [&_svg]:w-auto">{scene}</div> : null}
      <div className="mt-3 text-[13px] leading-snug">{children}</div>
    </li>
  );
}

const GUESSES = ["5 pages", "done in 2 weeks", "dark theme", "online booking", "I'll write the text"];

const QUESTIONS = [
  "You wrote “ASAP”. Which date should it be live by (for example 15 January)?",
  "Which pages do you need: Home, Menu, About, Contact, Gallery? List them.",
  "Do you need online ordering, table booking, or just the menu?",
  "What counts as done: live on your domain, and how many rounds of changes?",
];

export function StorySection() {
  return (
    <section id="story" className="scroll-mt-16 border-t border-black/10 bg-white">
      <PauseWhenHidden className="mx-auto max-w-6xl px-5 py-16 sm:px-8">
        <Reveal>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-black/70">A story you have lived</p>
          <h2 className={`mt-5 max-w-4xl font-display text-3xl font-bold leading-[1.05] tracking-[-0.03em] sm:text-4xl ${INK}`}>
            One message. Two ways it can go.
          </h2>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-black/70">
            Meera is a freelance web designer. Kabir runs a small café. This is the first message he sends her.
          </p>
          <div className="mt-6 [&_svg]:h-24 [&_svg]:w-auto">
            <Cast />
          </div>
        </Reveal>

        <StoryTrack count={6}>

          <Chapter scene={<SceneMessage />} stamp="Monday · 9:14 pm" title="The message arrives.">
            <Reveal delay={150} className="space-y-1.5">
              <Bubble from="client" time="9:14">
                Hi! Need a modern website for my café. Keep it simple, just a few pages. Can you do it ASAP? Will send photos
                later.
              </Bubble>
              <Bubble from="me" time="9:20">
                Sure, on it! 👍
              </Bubble>
            </Reveal>
          </Chapter>

          <Chapter scene={<SceneHeard />} stamp="Monday · 9:21 pm" title={<>What Meera <span className="blur-breathe inline-block">heard.</span></>}>
            <Reveal delay={150}>
              <ul className="flex flex-wrap gap-1.5">
                {GUESSES.map((g) => (
                  <li key={g} className="rounded-full border border-dashed border-black/25 px-2 py-0.5 font-mono text-[11px] text-black/70">
                    {g}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[13px] text-black/70">
                It feels like a plan. <b className="text-[#0b0b0c]">Kabir never said any of it.</b>
              </p>
            </Reveal>
          </Chapter>

          <Chapter scene={<SceneTrouble />} stamp="Three weeks later" title="The plan meets the client." tone="bad">
            <Reveal delay={150} className="space-y-1.5">
              <Bubble from="client" time="11:02">Where is the menu page? 😕</Bubble>
              <Bubble from="client" time="11:03">And I said ASAP. I meant before Christmas.</Bubble>
              <Bubble from="client" time="11:05">Can we add online ordering? Should be small.</Bubble>
              <Bubble from="client" time="11:05">Also, too dark. I said modern.</Bubble>
            </Reveal>
            <Reveal delay={350}>
              <p className="mt-3 font-mono text-[11px] text-[#e5484d]">
                +3 pages · +1 feature · 2 redesigns · deadline missed · unpaid
              </p>
            </Reveal>
          </Chapter>

          <Chapter scene={<SceneLens />} stamp="Rewind · Monday · 9:15 pm" title={<>Same message. <span className="bg-[#ffe14d] px-1">Through Unvague.</span></>} tone="good">
            <Reveal delay={100}>
              <p className="text-[13px] leading-6 text-black/70">
                Hi! Need a <mark className="bg-[#ffe14d] px-0.5 text-[#0b0b0c]">modern</mark> website for my café. Keep it{" "}
                <mark className="bg-[#ffe14d] px-0.5 text-[#0b0b0c]">simple</mark>, just{" "}
                <mark className="bg-[#ffe14d] px-0.5 text-[#0b0b0c]">a few pages</mark>. Can you do it{" "}
                <mark className="bg-[#ffe14d] px-0.5 text-[#0b0b0c]">ASAP</mark>? Will send photos later.
              </p>
            </Reveal>
            <Reveal delay={300}>
              <div className="mt-3 flex items-center justify-between border-y border-black/10 py-3">
                <span className="font-mono text-xs uppercase tracking-[0.14em] text-black/70">Kickoff gate</span>
                <span className="font-mono text-sm font-semibold text-[#e5484d]">Not ready · 2 blockers</span>
              </div>
            </Reveal>
            <Reveal delay={450}>
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.14em] text-black/70">Meera sends 4 questions</p>
              <ol className="mt-3 space-y-2">
                {QUESTIONS.map((q, i) => (
                  <li key={q} className="flex gap-3 text-[12.5px] leading-snug text-[#0b0b0c]">
                    <span className="font-mono text-xs text-black/70">{i + 1}.</span>
                    {q}
                  </li>
                ))}
              </ol>
            </Reveal>
          </Chapter>

          <Chapter scene={<SceneAnswer />} stamp="Tuesday · 8:40 am" title="Kabir answers. In his own words." tone="good">
            <Reveal delay={150} className="space-y-1.5">
              <Bubble from="client" time="8:40">
                Live by 15 January. Pages: Home, Menu, About and Contact. No online ordering for now. I&apos;ll send the menu
                text.
              </Bubble>
            </Reveal>
            <Reveal delay={350}>
              <div className="mt-3 flex items-end justify-between">
                <div>
                  <p className="font-mono text-xs uppercase tracking-[0.14em] text-black/70">Brief readiness</p>
                  <p className={`font-display text-4xl font-extrabold tracking-[-0.04em] ${INK}`}>
                    <span className="text-black/25 line-through decoration-2">23</span> 72
                  </p>
                </div>
                <span className="mb-2 rounded-full bg-[#0b0b0c] px-3 py-1 font-mono text-xs font-semibold text-[#ffe14d]">+49 pts</span>
              </div>
            </Reveal>
          </Chapter>

          <Chapter scene={<SceneKickoff />} stamp="Tuesday · 9:00 am" title="Work starts. Nobody guessed." tone="good">
            <Reveal delay={150}>
              <ul className="space-y-1.5 font-mono text-[11px]">
                <li className="flex justify-between border-b border-black/10 pb-2"><span className="text-black/70">Deadline</span><span>15 January</span></li>
                <li className="flex justify-between border-b border-black/10 pb-2"><span className="text-black/70">Pages</span><span>Home, Menu, About, Contact</span></li>
                <li className="flex justify-between border-b border-black/10 pb-2"><span className="text-black/70">Ordering</span><span>Not now</span></li>
                <li className="flex justify-between border-b border-black/10 pb-2"><span className="text-black/70">Style</span><span className="text-[#e5484d]">To be confirmed</span></li>
              </ul>
              <p className="mt-3 text-[13px] text-black/70">
                Even the one thing still vague is written down as vague. Meera downloads the kickoff PDF, and Kabir signs off on
                exactly what he said.
              </p>
              <a
                href="#example"
                className="mt-4 inline-block rounded-full bg-[#0b0b0c] px-4 py-2 text-xs font-semibold text-white transition-transform hover:-translate-y-0.5"
              >
                Live this ending &rarr;
              </a>
            </Reveal>
          </Chapter>
        </StoryTrack>
      </PauseWhenHidden>
    </section>
  );
}
